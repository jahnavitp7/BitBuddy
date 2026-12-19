import asyncio
from contextvars import ContextVar

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from .lc3.assembler import AssemblyError, assemble
from .lc3.cpu import CPU
from .platform import router, user

app = FastAPI(title="BitBuddy LC-3 API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
from . import exam_ai

app.include_router(router)
_sessions = {}
_current = ContextVar("cpu")


class CPUProxy:
    def __getattr__(self, name):
        return getattr(_current.get()["cpu"], name)

    def __setattr__(self, name, value):
        setattr(_current.get()["cpu"], name, value)


cpu = CPUProxy()


@app.middleware("http")
async def isolate(request: Request, call_next):
    if request.url.path.startswith("/api/") and not request.url.path.startswith(
        "/api/platform/"
    ):
        try:
            uid = user(request)["id"]
        except HTTPException as e:
            return JSONResponse({"detail": e.detail}, status_code=e.status_code)
        ctx = _current.set(_sessions.setdefault(uid, {"cpu": CPU(), "pause": False}))
        try:
            return await call_next(request)
        finally:
            _current.reset(ctx)
    return await call_next(request)


class Source(BaseModel):
    source: str


class Input(BaseModel):
    text: str


class RunOptions(BaseModel):
    breakpoints: list[int] = Field(default_factory=list)
    max_steps: int = Field(default=5000, ge=1, le=10000)


class RegisterEdit(BaseModel):
    index: int
    value: int


class MemoryEdit(BaseModel):
    address: int
    value: int


@app.get("/api/state")
def state():
    return cpu.state()


@app.post("/api/assemble")
def load(body: Source):
    try:
        result = assemble(body.source)
        cpu.load(result["memory"], result["origin"])
        return {
            "state": cpu.state(),
            "listing": result["listing"],
            "symbols": result["symbols"],
        }
    except (AssemblyError, ValueError) as e:
        raise HTTPException(400, str(e))


@app.get("/api/memory")
def memory(address: str):
    try:
        if address.lower().startswith("x"):
            center = int(address[1:], 16)
        elif address.lower().startswith("0x"):
            center = int(address, 16)
        else:
            center = int(address, 10)
        if not 0 <= center <= 0xFFFF:
            raise ValueError("Address must be between 0 and 65535")
        return {"memory": cpu.state(around=center)["memory"]}
    except ValueError as e:
        raise HTTPException(400, str(e))


@app.post("/api/step")
def step():
    try:
        return {"trace": cpu.step(), "state": cpu.state()}
    except ValueError as e:
        raise HTTPException(400, str(e))


@app.post("/api/run")
async def run(options: RunOptions):
    _current.get()["pause"] = False
    traces = []
    reason = "limit"
    for index in range(options.max_steps):
        if index % 50 == 0:
            await asyncio.sleep(0.001)
        if _current.get()["pause"]:
            reason = "paused"
            break
        if cpu.halted:
            reason = "halted"
            break
        if cpu.pc in options.breakpoints:
            reason = "breakpoint"
            break
        try:
            traces.append(cpu.step())
        except ValueError as e:
            if "Waiting for keyboard input" in str(e):
                reason = "input"
                break
            raise HTTPException(400, str(e))
        if cpu.halted:
            reason = "halted"
            break
    return {
        "traces": traces[-30:],
        "executed": len(traces),
        "reason": reason,
        "state": cpu.state(),
    }


@app.post("/api/pause")
def pause():
    _current.get()["pause"] = True
    return {"paused": True}


@app.post("/api/next")
def next_instruction():
    # Step over JSR/JSRR by executing until the return address is reached.
    instruction = cpu.memory[cpu.pc]
    if instruction >> 12 != 4:
        return step()
    return_pc = (cpu.pc + 1) & 0xFFFF
    first = step()["trace"]
    last = first
    for _ in range(4999):
        if cpu.halted or cpu.pc == return_pc:
            break
        try:
            last = cpu.step()
        except ValueError as e:
            raise HTTPException(400, str(e))
    return {"trace": last, "state": cpu.state()}


@app.post("/api/register")
def edit_register(body: RegisterEdit):
    if not 0 <= body.index < 8:
        raise HTTPException(400, "Register index must be 0–7")
    if not -32768 <= body.value <= 65535:
        raise HTTPException(400, "Value must fit in 16 bits")
    cpu.registers[body.index] = body.value & 0xFFFF
    return {"state": cpu.state()}


@app.post("/api/write-memory")
def edit_memory(body: MemoryEdit):
    if not 0 <= body.address <= 65535:
        raise HTTPException(400, "Address must fit in 16 bits")
    if not -32768 <= body.value <= 65535:
        raise HTTPException(400, "Value must fit in 16 bits")
    cpu.memory[body.address] = body.value & 0xFFFF
    return {"state": cpu.state()}


@app.post("/api/reset")
def reset():
    cpu.reset()
    return cpu.state()


@app.post("/api/input")
def input_text(body: Input):
    cpu.input_buffer += body.text
    return {"queued": len(cpu.input_buffer)}

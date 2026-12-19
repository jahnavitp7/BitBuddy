"""Local demonstration platform. Only fictional enrollment records are seeded."""

import csv
import datetime
import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import subprocess
import tempfile
import urllib.request
from pathlib import Path

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel

router = APIRouter(prefix="/api/platform")
DB = Path(
    os.environ.get(
        "BITBUDDY_DB", str(Path(__file__).resolve().parents[1] / "bitbuddy.sqlite3")
    )
)


def db():
    c = sqlite3.connect(DB)
    c.row_factory = sqlite3.Row
    c.execute("PRAGMA foreign_keys=ON")
    return c


def init():
    with db() as c:
        c.executescript("""CREATE TABLE IF NOT EXISTS roster(uin TEXT PRIMARY KEY, netid TEXT UNIQUE, name TEXT, role TEXT);
        CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, uin TEXT UNIQUE REFERENCES roster(uin), netid TEXT UNIQUE, name TEXT, role TEXT, password TEXT, created TEXT);
        CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER REFERENCES users(id), expires TEXT);
        CREATE TABLE IF NOT EXISTS records(user_id INTEGER REFERENCES users(id), kind TEXT, key TEXT, value TEXT, updated TEXT, PRIMARY KEY(user_id,kind,key));""")
        if "must_change" not in {r[1] for r in c.execute("PRAGMA table_info(users)")}:
            c.execute(
                "ALTER TABLE users ADD COLUMN must_change INTEGER NOT NULL DEFAULT 1"
            )
        c.execute(
            "INSERT OR IGNORE INTO roster VALUES(?,?,?,?)",
            ("900000005", "instructor", "Demo Instructor", "admin"),
        )


ROSTER_CSV = Path(__file__).resolve().parents[1] / "permitted_students.csv"


def allowed(uin):
    with ROSTER_CSV.open(newline="", encoding="utf-8-sig") as f:
        return uin in {r["uin"].strip() for r in csv.DictReader(f)}


def now():
    return datetime.datetime.now(datetime.timezone.utc).isoformat()


def digest(p, s):
    return hashlib.pbkdf2_hmac("sha256", p.encode(), bytes.fromhex(s), 310000).hex()


def strong(p):
    return (
        12 <= len(p) <= 128
        and all(
            re.search(x, p) for x in [r"[A-Z]", r"[a-z]", r"[0-9]", r"[^A-Za-z0-9\s]"]
        )
        and not any(
            x in p.lower() for x in ["password", "12345678", "qwerty", "bitbuddy"]
        )
    )


def password(p):
    s = secrets.token_hex(16)
    return s + ":" + digest(p, s)


def tokenhash(t):
    return hashlib.sha256(t.encode()).hexdigest()


def user(req, allow_change=False):
    t = req.cookies.get("bb_session", "")
    with db() as c:
        r = c.execute(
            "SELECT users.id,netid,name,role,created,users.uin,users.must_change FROM sessions JOIN users ON users.id=sessions.user_id WHERE token=? AND expires>?",
            (tokenhash(t), now()),
        ).fetchone()
    if not r or (r["role"] == "student" and not allowed(r["uin"])):
        raise HTTPException(401, "Please log in")
    if r["must_change"] and not allow_change:
        raise HTTPException(403, "Password update required")
    return {k: v for k, v in dict(r).items() if k != "uin"}


def session(res, uid, remember=False):
    t = secrets.token_urlsafe(32)
    with db() as c:
        c.execute(
            "INSERT INTO sessions VALUES(?,?,?)",
            (
                tokenhash(t),
                uid,
                (
                    datetime.datetime.now(datetime.timezone.utc)
                    + datetime.timedelta(days=1)
                ).isoformat(),
            ),
        )
    res.set_cookie(
        "bb_session",
        t,
        httponly=True,
        samesite="strict",
        secure=os.environ.get("BITBUDDY_HTTPS") == "1",
        max_age=86400 if remember else None,
    )


class Auth(BaseModel):
    netid: str
    password: str
    uin: str = ""
    role: str = ""
    remember: bool = False


class Verify(BaseModel):
    netid: str
    uin: str


@router.post("/verify")
def verify(a: Verify):
    if not re.fullmatch(r"[a-z0-9]{2,32}", a.netid.lower().strip()) or not allowed(
        a.uin
    ):
        raise HTTPException(403, "Enrollment could not be verified")
    return {"ok": True}


@router.post("/register")
def register(a: Auth, res: Response):
    if not strong(a.password):
        raise HTTPException(
            400,
            "Use 12–128 characters with uppercase, lowercase, number and symbol; avoid common passwords",
        )
    with db() as c:
        verify(Verify(netid=a.netid, uin=a.uin))
        n = a.netid.lower().strip()
        try:
            c.execute(
                "INSERT OR IGNORE INTO roster VALUES(?,?,?,?)", (a.uin, n, n, "student")
            )
            r = c.execute(
                "SELECT * FROM roster WHERE uin=? AND netid=? AND role=?",
                (a.uin, n, "student"),
            ).fetchone()
            if not r:
                raise HTTPException(409, "Enrollment already assigned")
            uid = c.execute(
                "INSERT INTO users(uin,netid,name,role,password,created,must_change) VALUES(?,?,?,?,?,?,0)",
                (a.uin, n, n, "student", password(a.password), now()),
            ).lastrowid
        except sqlite3.IntegrityError:
            raise HTTPException(409, "Account already exists")
    session(res, uid)
    return {"ok": True}


@router.post("/login")
def login(a: Auth, res: Response):
    with db() as c:
        r = c.execute(
            "SELECT * FROM users WHERE netid=?", (a.netid.lower().strip(),)
        ).fetchone()
    if (
        not r
        or (r["role"] == "student" and not allowed(r["uin"]))
        or len(a.password) > 128
        or (a.role and a.role != r["role"])
    ):
        raise HTTPException(401, "Invalid credentials")
    s, h = r["password"].split(":")
    if not hmac.compare_digest(h, digest(a.password, s)):
        raise HTTPException(401, "Invalid credentials")
    with db() as c:
        c.execute(
            "UPDATE users SET must_change=? WHERE id=?",
            (int(not strong(a.password)), r["id"]),
        )
    session(res, r["id"], a.remember)
    return {"ok": True}


@router.post("/logout")
def logout(req: Request, res: Response):
    with db() as c:
        c.execute(
            "DELETE FROM sessions WHERE token=?",
            (tokenhash(req.cookies.get("bb_session", "")),),
        )
    res.delete_cookie("bb_session")
    return {"ok": True}


@router.get("/me")
def me(req: Request):
    return user(req, True)


class ChangePassword(BaseModel):
    current: str
    password: str


@router.post("/password")
def change_password(a: ChangePassword, req: Request, res: Response):
    u = user(req, True)
    if not strong(a.password):
        raise HTTPException(400, "Choose a stronger password")
    with db() as c:
        r = c.execute("SELECT password FROM users WHERE id=?", (u["id"],)).fetchone()
        salt, h = r[0].split(":")
        if len(a.current) > 128 or not hmac.compare_digest(h, digest(a.current, salt)):
            raise HTTPException(401, "Incorrect current password")
        c.execute(
            "UPDATE users SET password=?,must_change=0 WHERE id=?",
            (password(a.password), u["id"]),
        )
        c.execute("DELETE FROM sessions WHERE user_id=?", (u["id"],))
    session(res, u["id"])
    return {"ok": True}


@router.get("/records")
def records(req: Request):
    u = user(req)
    with db() as c:
        rows = c.execute(
            "SELECT kind,key,value,updated FROM records WHERE user_id=?", (u["id"],)
        ).fetchall()
    return [{**dict(r), "value": json.loads(r["value"])} for r in rows]


class Record(BaseModel):
    kind: str
    key: str
    value: object


@router.post("/records")
def save(r: Record, req: Request):
    u = user(req)
    v = json.dumps(r.value)
    if (
        r.kind
        not in [
            "profile",
            "progress",
            "program",
            "exam",
            "chat",
            "buddy",
            "swipe",
            "activity",
        ]
        or len(v) > 200000
        or len(r.key) > 200
    ):
        raise HTTPException(400, "Invalid record")
    with db() as c:
        c.execute(
            "INSERT OR REPLACE INTO records VALUES(?,?,?,?,?)",
            (u["id"], r.kind, r.key, v, now()),
        )
    return {"ok": True}


@router.get("/peers")
def peers(req: Request):
    u = user(req)
    with db() as c:
        rows = c.execute(
            "SELECT users.id,users.name,users.netid,records.value FROM users JOIN records ON users.id=records.user_id WHERE kind='buddy' AND key='preferences' AND users.id!=? AND role='student'",
            (u["id"],),
        ).fetchall()
        result = []
        for r in rows:
            incoming = c.execute(
                "SELECT value FROM records WHERE user_id=? AND kind='swipe' AND key=?",
                (r["id"], str(u["id"])),
            ).fetchone()
            outgoing = c.execute(
                "SELECT value FROM records WHERE user_id=? AND kind='swipe' AND key=?",
                (u["id"], str(r["id"])),
            ).fetchone()
            mutual = bool(
                incoming
                and outgoing
                and json.loads(incoming[0]) == "yes"
                and json.loads(outgoing[0]) == "yes"
            )
            result.append(
                {
                    "id": r["id"],
                    "name": r["name"],
                    "preferences": json.loads(r["value"]),
                    "incoming": bool(incoming and json.loads(incoming[0]) == "yes"),
                    "outgoing": json.loads(outgoing[0]) if outgoing else None,
                    "mutual": mutual,
                    "contact": r["netid"] + "@illinois.edu"
                    if mutual
                    and not r["netid"].startswith("bbdemo")
                    and json.loads(r["value"]).get("shareEmail") is True
                    else None,
                }
            )
    return result


@router.get("/admin")
def admin(req: Request):
    if user(req)["role"] != "admin":
        raise HTTPException(403, "Instructor only")
    with db() as c:
        return [dict(r) for r in c.execute("SELECT netid,name,role,created FROM users")]


class Chat(BaseModel):
    topic: str
    message: str


@router.post("/chat")
def chat(a: Chat, req: Request):
    user(req)
    payload = {
        "model": os.environ.get("BITBUDDY_MODEL", "mistral"),
        "stream": False,
        "options": {"num_ctx": 2048, "num_predict": 100, "temperature": 0.3},
        "messages": [
            {
                "role": "system",
                "content": "You are an ECE 220 tutor. Give concise, actionable hints in under 70 words. Ask guiding questions. Never provide complete graded assignment solutions. Topic: "
                + a.topic,
            },
            {"role": "user", "content": a.message[:12000]},
        ],
    }
    try:
        with urllib.request.urlopen(
            urllib.request.Request(
                "http://127.0.0.1:11434/api/chat",
                data=json.dumps(payload).encode(),
                headers={"Content-Type": "application/json"},
            ),
            timeout=300,
        ) as r:
            return {"answer": json.load(r)["message"]["content"], "mode": "Ollama"}
    except Exception:
        return {
            "answer": "Start Ollama and install Mistral to enable AI responses. Meanwhile, identify the inputs, expected output, and the first operation that differs from your expectation. Try tracing a small example by hand.",
            "mode": "Offline study hint (not AI)",
        }


@router.post("/extract/{kind}")
async def extract(kind: str, req: Request):
    if kind == "pdf":
        user(req)
    elif kind != "card":
        raise HTTPException(400, "Unknown extraction type")
    data = await req.body()
    if len(data) > 50_000_000:
        raise HTTPException(413, "File too large")
    with tempfile.TemporaryDirectory() as d:
        p = Path(d) / ("input.pdf" if kind == "pdf" else "input.jpg")
        p.write_bytes(data)
        try:
            result = subprocess.run(
                ["pdftotext", str(p), "-"]
                if kind == "pdf"
                else ["tesseract", str(p), "stdout"],
                capture_output=True,
                text=True,
                timeout=20,
                check=True,
            ).stdout
        except FileNotFoundError:
            raise HTTPException(503, "OCR tool missing. Install Tesseract/Poppler.")
        except subprocess.SubprocessError:
            raise HTTPException(
                422, "Extraction failed. Hold the card steady and try again."
            )
    if kind == "card":
        import re

        match = re.search(r"\b\d{9}\b", result)
        return {"uin": match.group() if match else "", "text": result[:2000]}
    return {"text": result[:30000]}


init()

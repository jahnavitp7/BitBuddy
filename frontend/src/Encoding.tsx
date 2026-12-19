import { useState } from "react";
import { disasm } from "./simulatorUtils";
const sx = (v: number, b: number) => (v & (1 << (b - 1)) ? v - (1 << b) : v);
export default function Encoding() {
  const [word, setWord] = useState(0x1023),
    [mode, setMode] = useState("Hex"),
    [draft, setDraft] = useState("1023"),
    [err, setError] = useState("");
  const bits = word.toString(2).padStart(16, "0"),
    op = word >>> 12;
  const fmt = (v: number, m: string) =>
    m === "Hex"
      ? v.toString(16).toUpperCase().padStart(4, "0")
      : m === "Binary"
        ? v.toString(2).padStart(16, "0")
        : m === "Signed"
          ? String(sx(v, 16))
          : m === "Assembly"
            ? disasm(v, 0x3000)
            : String(v);
  function update(v: number) {
    setWord(v);
    setDraft(fmt(v, mode));
    setError("");
  }
  function change(s: string) {
    setDraft(s);
    try {
      let v: number;
      if (mode === "Assembly") {
        setError("Press Encode assembly to convert.");
        return;
      }
      if (mode === "Hex") {
        if (!/^(?:x|0x)?[0-9a-f]{1,4}$/i.test(s)) throw Error();
        v = parseInt(s.replace(/^(?:0x|x)/i, ""), 16);
      } else if (mode === "Binary") {
        const t = s.replace(/\s/g, "").replace(/^0b/i, "");
        if (!/^[01]{1,16}$/.test(t)) throw Error();
        v = parseInt(t, 2);
      } else {
        if (!/^-?\d+$/.test(s)) throw Error();
        v = Number(s);
        if (mode === "Signed" ? v < -32768 || v > 32767 : v < 0 || v > 65535)
          throw Error();
      }
      setWord(v & 65535);
      setError("");
    } catch {
      setError("Enter a valid 16-bit value.");
    }
  }
  function assemble() {
    try {
      const [mn, ...args] = draft
        .trim()
        .toUpperCase()
        .replace(/,/g, " ")
        .split(/\s+/);
      const reg = (s: string) => {
        if (!/^R[0-7]$/.test(s)) throw Error("Expected register");
        return +s[1];
      };
      const num = (s: string, b: number, signed = true) => {
        if (!s || !/^(?:#?-?\d+|X[0-9A-F]+|B[01]+)$/.test(s))
          throw Error("Expected numeric operand");
        let v =
          s[0] === "X"
            ? parseInt(s.slice(1), 16)
            : s[0] === "B"
              ? parseInt(s.slice(1), 2)
              : Number(s.replace("#", ""));
        if (
          v < (signed ? -(1 << (b - 1)) : 0) ||
          v >= (signed ? 1 << (b - 1) : 1 << b)
        )
          throw Error("Operand out of range");
        return v & ((1 << b) - 1);
      };
      const [a, b, c] = args;
      let v: number;
      const ops: Record<string, number> = {
        LD: 2,
        ST: 3,
        LDI: 10,
        STI: 11,
        LEA: 14,
        LDR: 6,
        STR: 7,
      };
      const traps: Record<string, number> = {
        GETC: 32,
        OUT: 33,
        PUTS: 34,
        IN: 35,
        PUTSP: 36,
        HALT: 37,
      };
      let count = 0;
      if (mn === "ADD" || mn === "AND") {
        count = 3;
        v =
          ((mn === "ADD" ? 1 : 5) << 12) |
          (reg(a) << 9) |
          (reg(b) << 6) |
          (/^R/.test(c) ? reg(c) : 32 | num(c, 5));
      } else if (mn === "NOT") {
        count = 2;
        v = 0x903f | (reg(a) << 9) | (reg(b) << 6);
      } else if (mn in ops) {
        count = mn === "LDR" || mn === "STR" ? 3 : 2;
        v =
          (ops[mn] << 12) |
          (reg(a) << 9) |
          (count === 3 ? (reg(b) << 6) | num(c, 6) : num(b, 9));
      } else if (/^BR[NZP]*$/.test(mn)) {
        count = 1;
        v =
          ((mn === "BR"
            ? 7
            : (mn.includes("N") ? 4 : 0) |
              (mn.includes("Z") ? 2 : 0) |
              (mn.includes("P") ? 1 : 0)) <<
            9) |
          num(a, 9);
      } else if (mn === "JSR") {
        count = 1;
        v = 0x4800 | num(a, 11);
      } else if (mn === "JSRR" || mn === "JMP") {
        count = 1;
        v = (mn === "JSRR" ? 0x4000 : 0xc000) | (reg(a) << 6);
      } else if (mn === "RET") v = 0xc1c0;
      else if (mn === "RTI") v = 0x8000;
      else if (mn === "NOP") v = 0;
      else if (mn === "TRAP") {
        count = 1;
        v = 0xf000 | num(a, 8, false);
      } else if (mn in traps) v = 0xf000 | traps[mn];
      else throw Error("Unknown instruction");
      if (args.length !== count) throw Error("Wrong operand count");
      setWord(v);
      setError("");
    } catch (e) {
      setError(String(e));
    }
  }
  const fields: [string, number, number, boolean?][] = [["Opcode", 15, 12]];
  const add = (...f: typeof fields) => fields.push(...f);
  if (op === 1 || op === 5) {
    add(["DR", 11, 9], ["SR1", 8, 6], ["Mode", 5, 5]);
    if (word & 32) add(["imm5", 4, 0, true]);
    else add(["Reserved", 4, 3], ["SR2", 2, 0]);
  } else if (op === 0) add(["NZP mask", 11, 9], ["PCoffset9", 8, 0, true]);
  else if ([2, 3, 10, 11, 14].includes(op))
    add([[3, 11].includes(op) ? "SR" : "DR", 11, 9], ["PCoffset9", 8, 0, true]);
  else if (op === 6 || op === 7)
    add(
      [op === 6 ? "DR" : "SR", 11, 9],
      ["BaseR", 8, 6],
      ["offset6", 5, 0, true],
    );
  else if (op === 4) {
    add(["Mode", 11, 11]);
    if (word & 2048) add(["PCoffset11", 10, 0, true]);
    else add(["Reserved", 10, 9], ["BaseR", 8, 6], ["Reserved", 5, 0]);
  } else if (op === 9) add(["DR", 11, 9], ["SR", 8, 6], ["Fixed ones", 5, 0]);
  else if (op === 12)
    add(["Reserved", 11, 9], ["BaseR", 8, 6], ["Reserved", 5, 0]);
  else if (op === 15) add(["Reserved", 11, 8], ["Trap vector", 7, 0]);
  else add([op === 13 ? "Reserved opcode payload" : "Reserved", 11, 0]);
  return (
    <div className="lc-encoding">
      <label>
        Input format{" "}
        <select
          value={mode}
          onChange={(e) => {
            setMode(e.target.value);
            setDraft(fmt(word, e.target.value));
            setError("");
          }}
        >
          {["Hex", "Binary", "Signed", "Unsigned", "Assembly"].map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
      <input
        aria-label="Instruction value"
        value={draft}
        onChange={(e) => change(e.target.value)}
      />
      {mode === "Assembly" && (
        <button onClick={assemble}>Encode assembly</button>
      )}
      {err && <p role="status">{err}</p>}
      <div className="lc-values">
        {["Hex", "Binary", "Signed", "Unsigned"].map((m) => (
          <div key={m}>
            <small>{m}</small>
            <code>{fmt(word, m)}</code>
          </div>
        ))}
      </div>
      <p>Click a bit to toggle it.</p>
      <div className="lc-fields">
        {fields.map(([name, hi, lo, signed], j) => (
          <div key={j} style={{ flex: hi - lo + 1 }}>
            <div className="lc-bits">
              {Array.from({ length: hi - lo + 1 }, (_, i) => hi - i).map(
                (b) => (
                  <button
                    key={b}
                    className={j === 0 ? "active" : ""}
                    aria-label={"Toggle bit " + b}
                    onClick={() => update(word ^ (1 << b))}
                  >
                    {bits[15 - b]}
                  </button>
                ),
              )}
            </div>
            <small>{name}</small>
            <code>
              {signed
                ? sx((word >> lo) & ((1 << (hi - lo + 1)) - 1), hi - lo + 1)
                : (word >> lo) & ((1 << (hi - lo + 1)) - 1)}
            </code>
          </div>
        ))}
      </div>
      <h3>
        {op === 8
          ? "RTI"
          : op === 13
            ? "Reserved opcode"
            : disasm(word, 0x3000)}
      </h3>
      <p>
        Assembly input uses numeric PC-relative offsets (no labels). Decoded
        targets assume instruction address x3000. Signed fields use two’s
        complement and are sign-extended during execution.
      </p>
    </div>
  );
}

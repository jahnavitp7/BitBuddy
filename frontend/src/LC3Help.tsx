import { useState, useRef } from "react";
import SimulatorWorkspace from "./SimulatorWorkspace";
import InstructionReference, { instructions } from "./InstructionReference";
import Encoding from "./Encoding";
import "./lc3help.css";
const nodes: [number, number, number, string, string?][] = [
  [18, 500, 40, "MAR ← PC", "PC ← PC + 1"],
  [33, 500, 110, "MDR ← M[MAR]"],
  [35, 500, 180, "IR ← MDR"],
  [32, 500, 250, "Decode IR[15:12]", "BEN ← selected CC tests"],
  [1, 75, 330, "DR ← SR1 + OP2", "set CC"],
  [5, 75, 400, "DR ← SR1 & OP2", "set CC"],
  [9, 75, 470, "DR ← NOT(SR)", "set CC"],
  [15, 75, 540, "MAR ← ZEXT(IR[7:0])"],
  [28, 75, 610, "MDR ← M[MAR]", "R7 ← PC"],
  [30, 75, 680, "PC ← MDR"],
  [14, 75, 750, "DR ← PC + off9", "set CC"],
  [2, 240, 750, "MAR ← PC + off9"],
  [6, 360, 680, "MAR ← Base + off6"],
  [10, 360, 540, "MAR ← PC + off9"],
  [24, 360, 610, "MDR ← M[MAR]"],
  [26, 360, 750, "MAR ← MDR"],
  [25, 280, 830, "MDR ← M[MAR]"],
  [27, 280, 900, "DR ← MDR", "set CC"],
  [11, 520, 540, "MAR ← PC + off9"],
  [29, 520, 610, "MDR ← M[MAR]"],
  [31, 520, 750, "MAR ← MDR"],
  [7, 650, 680, "MAR ← Base + off6"],
  [3, 770, 750, "MAR ← PC + off9"],
  [23, 650, 830, "MDR ← SR"],
  [16, 650, 900, "M[MAR] ← MDR"],
  [0, 920, 330, "Test BEN"],
  [22, 920, 400, "PC ← PC + off9"],
  [12, 920, 470, "PC ← BaseR"],
  [4, 920, 540, "R7 ← PC", "Test IR[11]"],
  [21, 840, 620, "PC ← PC + off11"],
  [20, 1000, 620, "PC ← BaseR"],
  [8, 240, 330, "RTI → Fig C.7"],
  [13, 760, 330, "Reserved opcode"],
  [49, 700, 110, "Interrupt → Fig C.7"],
];
const paths: Record<number, number[]> = {
  0: [0, 22],
  1: [1],
  2: [2, 25, 27],
  3: [3, 23, 16],
  4: [4, 21],
  5: [5],
  6: [6, 25, 27],
  7: [7, 23, 16],
  8: [8],
  9: [9],
  10: [10, 24, 26, 25, 27],
  11: [11, 29, 31, 23, 16],
  12: [12],
  13: [13],
  14: [14],
  15: [15, 28, 30],
};
const edges: [number, number, string?][] = [
  [18, 33, "INT=0"],
  [18, 49, "INT=1"],
  [33, 35, "R=1"],
  [35, 32],
  ...Object.keys(paths).map(
    (k) =>
      [32, Number(k), Number(k).toString(2).padStart(4, "0")] as [
        number,
        number,
        string,
      ],
  ),
  [0, 22, "BEN=1"],
  [0, 18, "BEN=0"],
  [4, 21, "IR[11]=1"],
  [4, 20, "IR[11]=0"],
  [15, 28],
  [28, 30],
  [2, 25],
  [6, 25],
  [10, 24],
  [24, 26],
  [26, 25],
  [25, 27],
  [11, 29],
  [29, 31],
  [31, 23],
  [7, 23],
  [3, 23],
  [23, 16],
  ...[1, 5, 9, 30, 14, 27, 16, 22, 12, 21, 20].map(
    (n) => [n, 18] as [number, number],
  ),
];
const descriptions: Record<number, string> = {
  18: "Copy PC to MAR and increment PC. Check for an interrupt.",
  33: "Read the instruction word from memory; wait until ready.",
  35: "Transfer the fetched word into the instruction register.",
  32: "Decode the opcode and compute BEN as the OR of the selected condition-code tests.",
  0: "Test the branch enable latch. If false, fetch the next instruction.",
  4: "Save the return address in R7; choose PC-relative or register target.",
  25: "Read the operand from memory into MDR, waiting for ready.",
  16: "Write MDR to memory at MAR, waiting for ready.",
  28: "Read the trap vector target and save the return address in R7.",
  8: "RTI continues in the separate interrupt state diagram.",
  13: "Opcode 1101 is reserved; see the exception handling diagram.",
  49: "Interrupt handling continues in the separate state diagram.",
};
const directives = [
  [".ORIG", "Set assembly origin"],
  [".END", "End assembly source"],
  [".FILL", "Allocate one initialized word"],
  [".BLKW", "Reserve a block of words"],
  [".STRINGZ", "Store characters followed by a zero word"],
];
function Extra({ query = "" }: { query?: string }) {
  return (
    <>
      <InstructionReference query={query} extraOnly />
      <h3>Assembler directives</h3>
      <div className="isa-list">
        {directives
          .filter((a) =>
            a.join(" ").toLowerCase().includes(query.toLowerCase()),
          )
          .map((a) => (
            <article className="isa-item" key={a[0]}>
              <strong>{a[0]}</strong>
              <p>{a[1]}</p>
            </article>
          ))}
      </div>
    </>
  );
}
function FSM({ word }: { word: number }) {
  const [zoom, setZoom] = useState(100),
    [sel, setSelectedState] = useState(18),
    [highlight, setHighlight] = useState(true),
    [open, setOpen] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
  } | null>(null);
  const op = (word >>> 12) & 15;
  const route = [
    18,
    33,
    35,
    32,
    ...(op === 4 ? [4, word & 2048 ? 21 : 20] : paths[op]),
  ];
  const node = nodes.find((n) => n[0] === sel)!;
  const inst = instructions.find((a) => parseInt(a[1], 2) === sel);
  return (
    <section className="bb-panel debugger">
      <h2>LC-3 state machine</h2>
      <p>
        Instruction-level path (branch outcome and memory wait cycles are not
        simulated here).
      </p>
      <div className="lc-tools">
        <label>
          <input
            type="checkbox"
            checked={highlight}
            onChange={(e) => setHighlight(e.target.checked)}
          />{" "}
          Highlight last instruction path
        </label>
        <button onClick={() => setZoom(Math.max(50, zoom - 25))}>−</button>
        {zoom}%
        <button onClick={() => setZoom(Math.min(250, zoom + 25))}>+</button>
        <button
          onClick={() => {
            setZoom(100);
            viewport.current?.scrollTo(0, 0);
          }}
        >
          Fit view
        </button>
      </div>
      <div
        className="lc-viewport"
        ref={viewport}
        onPointerDown={(e) => {
          if ((e.target as Element).closest("[data-node]")) return;
          drag.current = {
            x: e.clientX,
            y: e.clientY,
            left: e.currentTarget.scrollLeft,
            top: e.currentTarget.scrollTop,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (d) {
            e.currentTarget.scrollLeft = d.left + d.x - e.clientX;
            e.currentTarget.scrollTop = d.top + d.y - e.clientY;
          }
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <svg
          viewBox="0 0 1100 960"
          style={{ width: zoom + "%", minWidth: zoom + "%" }}
        >
          <defs>
            <marker
              id="lc-arrow"
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3"
              orient="auto"
            >
              <path d="M0 0L6 3L0 6Z" fill="currentColor" />
            </marker>
          </defs>
          {edges.map(([a, b, label], i) => {
            const x = nodes.find((n) => n[0] === a)!,
              y = nodes.find((n) => n[0] === b)!;
            const back = b === 18;
            const active = highlight && route.includes(a) && route.includes(b);
            const d = back
              ? `M${x[1]},${x[2] + 23} V${x[2] + 32} H1080 V8 H500 V17`
              : `M${x[1]},${x[2] + 23} L${y[1]},${y[2] - 23}`;
            return (
              <g key={i}>
                <path
                  d={d}
                  fill="none"
                  stroke="currentColor"
                  opacity={active ? 1 : back ? 0.12 : 0.38}
                  strokeWidth={active ? 2.5 : 1}
                  markerEnd="url(#lc-arrow)"
                />
                {label && (
                  <text
                    x={(x[1] + y[1]) / 2}
                    y={(x[2] + y[2]) / 2 - 4}
                    fontSize="9"
                    fill="currentColor"
                  >
                    {label}
                  </text>
                )}
              </g>
            );
          })}
          {[33, 24, 25, 28, 29, 16].map((id) => {
            const n = nodes.find((n) => n[0] === id)!;
            return (
              <g key={id}>
                <path
                  d={`M${n[1] - 65},${n[2]} c-35,-35 -35,35 0,0`}
                  fill="none"
                  stroke="currentColor"
                  markerEnd="url(#lc-arrow)"
                />
                <text
                  x={n[1] - 100}
                  y={n[2] + 22}
                  fontSize="10"
                  fill="currentColor"
                >
                  R=0
                </text>
              </g>
            );
          })}
          {nodes.map((n) => (
            <g
              key={n[0]}
              data-node={n[0]}
              role="button"
              tabIndex={0}
              aria-label={`State ${n[0]} ${n[3]}`}
              onClick={() => {
                setSelectedState(n[0]);
                setOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedState(n[0]);
                  setOpen(true);
                }
              }}
              className={
                "lc-node " + (highlight && route.includes(n[0]) ? "active" : "")
              }
            >
              <title>{`State ${n[0]}: ${descriptions[n[0]] || n.slice(3).join("; ")}`}</title>
              <rect
                x={n[1] - 65}
                y={n[2] - 23}
                width="130"
                height="46"
                rx="9"
              />
              <text x={n[1] + 60} y={n[2] - 27} textAnchor="end" fontSize="11">
                {n[0]}
              </text>
              <text
                x={n[1]}
                y={n[2] - (n[4] ? 3 : -4)}
                textAnchor="middle"
                fontSize="10"
              >
                {n[3]}
              </text>
              {n[4] && (
                <text x={n[1]} y={n[2] + 12} textAnchor="middle" fontSize="10">
                  {n[4]}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
      {open && (
        <aside className="lc-detail">
          <button onClick={() => setOpen(false)} aria-label="Close details">
            ×
          </button>
          <h2>State {sel}</h2>
          <p>
            <code>{node.slice(3).join("; ")}</code>
          </p>
          <p>
            {descriptions[sel] ||
              "Perform the register transfer shown in this state before following the outgoing transition."}
          </p>
          {inst && (
            <>
              <h3>
                {inst[0]} · {inst[1]}
              </h3>
              <p>{inst[2]}</p>
              <code>{inst[3]}</code>
            </>
          )}
          <p>
            Instruction descriptions are provisional ISA summaries, not verified
            against Appendix A.
          </p>
        </aside>
      )}
      <Extra />
    </section>
  );
}
export function LC3Help({
  version,
  source,
  word,
  onTrace,
  programs,
  onLoad,
  onSave,
}: {
  version: number;
  source?: string;
  word: number;
  onTrace: (w: number) => void;
  programs: { name: string; source: string }[];
  onLoad: (s: string) => void;
  onSave: (s: string) => void;
}) {
  const [tab, setTab] = useState("Simulator"),
    [ref, setReference] = useState("Instructions"),
    [query, setQuery] = useState("");
  return (
    <div className="lc-help">
      <h1>LC-3 Help</h1>
      <nav className="lc-tabs">
        {["Simulator", "FSM", "References"].map((t) => (
          <button
            key={t}
            className={tab === t ? "active" : ""}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </nav>
      <div hidden={tab !== "Simulator"}>
        <SimulatorWorkspace
          key={version}
          initialSource={source}
          onTrace={onTrace}
          onSave={onSave}
          toolbar={
            <select
              aria-label="Saved programs"
              value=""
              onChange={(e) => {
                const p = programs.find((p) => p.name === e.target.value);
                if (p) onLoad(p.source);
              }}
            >
              <option value="">Saved programs</option>
              {programs.map((p) => (
                <option key={p.name}>{p.name}</option>
              ))}
            </select>
          }
        />
      </div>
      {tab === "FSM" && <FSM word={word} />}
      {tab === "References" && (
        <section className="bb-panel debugger">
          <nav className="lc-tabs">
            {["Instructions", "ASCII", "Encoding"].map((t) => (
              <button
                key={t}
                className={ref === t ? "active" : ""}
                onClick={() => setReference(t)}
              >
                {t}
              </button>
            ))}
          </nav>
          {ref === "Instructions" ? (
            <>
              <input
                placeholder="Search instructions"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <InstructionReference query={query} />
              <h3>Assembler directives</h3>
              {directives.map((a) => (
                <p key={a[0]}>
                  <code>{a[0]}</code> — {a[1]}
                </p>
              ))}
            </>
          ) : ref === "ASCII" ? (
            <div className="lc-ascii">
              {Array.from({ length: 128 }, (_, i) => (
                <div key={i}>
                  <code>{i.toString(16).padStart(2, "0").toUpperCase()}</code> ·{" "}
                  {i} ·{" "}
                  {i < 32
                    ? [
                        "NUL",
                        "SOH",
                        "STX",
                        "ETX",
                        "EOT",
                        "ENQ",
                        "ACK",
                        "BEL",
                        "BS",
                        "TAB",
                        "LF",
                        "VT",
                        "FF",
                        "CR",
                        "SO",
                        "SI",
                        "DLE",
                        "DC1",
                        "DC2",
                        "DC3",
                        "DC4",
                        "NAK",
                        "SYN",
                        "ETB",
                        "CAN",
                        "EM",
                        "SUB",
                        "ESC",
                        "FS",
                        "GS",
                        "RS",
                        "US",
                      ][i]
                    : i === 127
                      ? "DEL"
                      : i === 32
                        ? "SPACE"
                        : String.fromCharCode(i)}
                </div>
              ))}
            </div>
          ) : (
            <Encoding />
          )}
        </section>
      )}
    </div>
  );
}

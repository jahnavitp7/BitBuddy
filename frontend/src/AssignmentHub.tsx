import { useState } from "react";
import { Entry, Save } from "./platformApi";
import "./assignmentHub.css";
const data = [
  [
    "Histogram",
    "ASCII · LC-3 memory",
    "Why are there 27 bins?",
    "One for nonletters and 26 for case-insensitive letters.",
    "A lowercase letter must map to the same bin as its uppercase counterpart.",
    "What happens if the printing loop modifies a histogram bin?",
    "The original count is corrupted.",
  ],
  [
    "Stack calculator",
    "Stacks · subroutines",
    "Which operand is popped first for subtraction?",
    "The right operand.",
    "Trace stack depth after every token; save R7 across nested calls.",
    "What does a final stack depth of two mean?",
    "The expression is invalid.",
  ],
  [
    "Pascal’s triangle",
    "Loops · integer arithmetic",
    "Why avoid factorials?",
    "Intermediate factorials can overflow.",
    "Multiply before dividing; use unsigned long.",
    "What is the first coefficient of every row?",
    "1.",
  ],
  [
    "Debugging with GDB",
    "Breakpoints · semiprimes",
    "Which command steps over a function call?",
    "next",
    "Compile with -g -O0 and inspect variables at a breakpoint.",
    "Which command enters a called function?",
    "step",
  ],
  [
    "Codebreaker",
    "Input validation · matching",
    "Why count perfect matches first?",
    "To avoid counting the same occurrence twice.",
    "Track used occurrences separately; reject malformed guesses.",
    "What does a fixed random seed provide?",
    "A repeatable pseudo-random sequence.",
  ],
  [
    "Game of Life",
    "Arrays · neighbors",
    "Why use a separate next-generation board?",
    "Every cell must read the same original generation.",
    "Check boundaries and exclude the center cell.",
    "What happens to a dead cell with three live neighbors?",
    "It becomes alive.",
  ],
  [
    "Sudoku solver",
    "Recursion · constraints",
    "What must happen after a failed recursive choice?",
    "Restore the cell to zero.",
    "Check row, column and 3×3 zone before trying a candidate.",
    "When is the successful base case reached?",
    "When no unfilled cells remain on a valid board.",
  ],
  [
    "2048",
    "Dynamic arrays · merging",
    "Can a newly merged tile merge again in one move?",
    "No.",
    "Traverse in the movement direction; track merges.",
    "What does an unchanged board imply?",
    "The move is invalid.",
  ],
  [
    "Maze",
    "DFS · allocation",
    "Why mark a cell before exploring neighbors?",
    "To avoid revisiting it.",
    "Preserve S and E; reject walls and out-of-bounds positions.",
    "What should happen to a failed path cell?",
    "Mark it as visited but not on the solution path.",
  ],
  [
    "Sparse matrix",
    "Linked lists · file I/O",
    "What happens when an existing entry becomes zero?",
    "Delete its node and decrement nz.",
    "Maintain row-major order and free removed nodes.",
    "What value does a missing tuple represent?",
    "Zero.",
  ],
  [
    "C++ shapes",
    "Inheritance · templates",
    "Why use virtual getArea()?",
    "To dispatch to the derived class through a base pointer.",
    "Use the correct constructor and traverse the list with iterators.",
    "What is the volume of a circle?",
    "Zero.",
  ],
  [
    "Anagrams",
    "BST · templates",
    "What key groups cat and act together?",
    "The sorted letters: act.",
    "Keep BST keys ordered and avoid duplicate words in a group.",
    "Which traversal visits BST keys in sorted order?",
    "Inorder.",
  ],
];
const examples = [
  ["aB!a", "Count letters and nonletters"],
  ["8 3 - 2 * =", "Trace postfix tokens"],
  ["5", "Choose a row (0–12)"],
  ["22", "Inspect factors of a number"],
  ["8 1 8 4", "Guess against 8 4 8 8"],
  ["010111000", "3×3 board: 0 dead, 1 alive"],
  ["530070000", "First Sudoku row (0 empty)"],
  ["2 2 4 4", "Slide one row left"],
  ["S..#...E", "Trace a path in a small maze"],
  ["0 3 0 5 0 2", "Dense array, three columns"],
  ["2", "Sphere radius"],
  ["cat dog act god bat", "Group words by sorted letters"],
];
function trace(n: number, s: string): string[] {
  const a = s.trim().split(/\s+/).map(Number);
  switch (n) {
    case 1: {
      const b = Array(27).fill(0);
      return [...s].slice(0, 80).map((c) => {
        const i = /^[a-z]$/i.test(c) ? c.toUpperCase().charCodeAt(0) - 64 : 0;
        return `${JSON.stringify(c)} → ${i ? String.fromCharCode(64 + i) : "@"} : ${(++b[i]).toString(16).toUpperCase().padStart(4, "0")}`;
      });
    }
    case 2: {
      let st: number[] = [];
      return s
        .trim()
        .split(/\s+/)
        .map((t) => {
          if (/^\d$/.test(t)) st.push(+t);
          else if (t === "=")
            return st.length === 1
              ? `Result: x${(st[0] & 65535).toString(16).padStart(4, "0")}`
              : "Invalid final depth";
          else if (["+", "-", "*"].includes(t) && st.length >= 2) {
            const b = st.pop()!,
              a = st.pop()!;
            st.push(t === "+" ? a + b : t === "-" ? a - b : a * b);
          } else return "Invalid token or underflow";
          return `${t} → [${st.join(", ")}]`;
        });
    }
    case 3: {
      let v = 1;
      return Array.from(
        { length: Math.max(0, Math.min(12, Math.floor(+s) || 0)) + 1 },
        (_, k) => {
          if (k)
            v =
              (v * (Math.min(12, Math.max(0, Math.floor(+s) || 0)) + 1 - k)) /
              k;
          return `Coefficient ${k}: ${v}`;
        },
      );
    }
    case 4: {
      const v = Math.min(10000, Math.max(2, Math.floor(+s) || 2));
      return Array.from(
        { length: Math.floor(Math.sqrt(v)) - 1 },
        (_, i) => i + 2,
      ).map(
        (i) =>
          `Inspect divisor ${i}: remainder ${v % i}${v % i === 0 ? " · factor pair " + i + " × " + v / i : ""}`,
      );
    }
    case 5: {
      if (
        a.length !== 4 ||
        a.some((x) => !Number.isInteger(x) || x < 1 || x > 8)
      )
        return ["Enter four integers from 1 to 8."];
      const target = [8, 4, 8, 8],
        left: number[] = [],
        right: number[] = [];
      let p = 0,
        m = 0;
      a.forEach((x, i) => {
        if (x === target[i]) p++;
        else {
          left.push(x);
          right.push(target[i]);
        }
      });
      left.forEach((x) => {
        const i = right.indexOf(x);
        if (i >= 0) {
          m++;
          right.splice(i, 1);
        }
      });
      return [`Perfect matches: ${p}`, `Misplaced matches: ${m}`];
    }
    case 6: {
      if (!/^[01]{9}$/.test(s)) return ["Enter nine binary digits."];
      return [...s].map((x, i) => {
        let c = 0;
        for (let j = 0; j < 9; j++)
          if (
            j !== i &&
            Math.abs((j % 3) - (i % 3)) <= 1 &&
            Math.abs(Math.floor(j / 3) - Math.floor(i / 3)) <= 1
          )
            c += +s[j];
        return `Cell ${i}: ${c} neighbors → ${c === 3 || (x === "1" && c === 2) ? 1 : 0}`;
      });
    }
    case 7:
      return Array.from({ length: 9 }, (_, i) => i + 1).map(
        (v) =>
          `${v}: ${s.includes(String(v)) ? "already in row" : "passes row check; check column and zone next"}`,
      );
    case 8: {
      const b = a.filter((x) => x > 0 && Number.isFinite(x)).slice(0, 4),
        c = [];
      for (let i = 0; i < b.length; i++) {
        if (b[i] === b[i + 1]) {
          c.push(b[i] * 2);
          i++;
        } else c.push(b[i]);
      }
      return [
        `Compact: ${b.join(" ")}`,
        `Merge once: ${c.join(" ")}`,
        `Final: ${[...c, ...Array(4 - c.length).fill(-1)].join(" ")}`,
      ];
    }
    case 9:
      return [
        "Start at S",
        "Explore adjacent open cells only",
        "Mark visited cells before recursion",
        "On failure backtrack; on E return success",
      ];
    case 10:
      return a
        .flatMap((v, i) =>
          v && Number.isFinite(v)
            ? [`(${Math.floor(i / 3)}, ${i % 3}, ${v})`]
            : [],
        )
        .concat("NULL");
    case 11: {
      const r = Math.max(0, +s || 0);
      return [
        `Shape* → Sphere(${r})`,
        `Virtual area: ${(4 * Math.PI * r * r).toFixed(4)}`,
        `Virtual volume: ${((4 / 3) * Math.PI * r * r * r).toFixed(4)}`,
      ];
    }
    default: {
      const m = new Map<string, Set<string>>();
      s.trim()
        .split(/\s+/)
        .filter(Boolean)
        .forEach((w) => {
          const k = [...w].sort().join("");
          if (!m.has(k)) m.set(k, new Set());
          m.get(k)!.add(w);
        });
      return [...m.keys()]
        .sort()
        .map((k) => `${k} → ${[...m.get(k)!].join(", ")}`);
    }
  }
}
export function AssignmentHub({
  entries,
  save,
  back,
}: {
  entries: Entry[];
  save: Save;
  back: () => void;
}) {
  const [n, setAssignmentIndex] = useState(0),
    [mode, setMode] = useState("Explore"),
    [s, setInput] = useState(""),
    [step, setStep] = useState(0),
    [show, setShow] = useState(false),
    [answer, setAnswer] = useState(""),
    [msg, setMessage] = useState("");
  const done = (i: number) =>
    entries.find((e) => e.kind === "progress" && e.key === "mp-" + i)?.value
      ?.done;
  function open(i: number) {
    setAssignmentIndex(i);
    setInput(examples[i - 1][0]);
    setStep(0);
    setMode("Explore");
    setShow(false);
    setAnswer("");
    setMessage("");
  }
  if (!n)
    return (
      <section className="ah">
        <button onClick={back}>← Learning Hub</button>
        <h1>Assignment Help Hub</h1>
        <p>Explore, reason and debug before writing your own solution.</p>
        <div className="ah-grid">
          {data.map((d, i) => (
            <button key={i} onClick={() => open(i + 1)}>
              <small>
                MP {String(i + 1).padStart(2, "0")}{" "}
                {done(i + 1) ? " · Reviewed" : ""}
              </small>
              <strong>{d[0]}</strong>
              <span>{d[1]}</span>
            </button>
          ))}
        </div>
      </section>
    );
  const d = data[n - 1],
    lines = trace(n, s);
  return (
    <section className="ah">
      <button onClick={() => setAssignmentIndex(0)}>← All assignments</button>
      <h1>
        MP {n} · {d[0]}
      </h1>
      <p>{d[1]}</p>
      <a
        href={
          "https://courses.grainger.illinois.edu/ece220/fa2026/secure/mps/mp" +
          String(n).padStart(2, "0") +
          "/"
        }
        target="_blank"
        rel="noreferrer"
      >
        Official assignment ↗
      </a>
      <div className="ah-tabs">
        {[
          "Explore",
          "Guided walkthrough",
          "Debugging challenge",
          "Readiness check",
        ].map((t) => (
          <button
            className={mode === t ? "active" : ""}
            key={t}
            onClick={() => {
              setMode(t);
              setShow(false);
              setAnswer("");
              setMessage("");
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="ah-panel">
        {mode === "Explore" ? (
          <>
            <h2>Concept explorer</h2>
            <label>
              {examples[n - 1][1]}
              <input
                value={s}
                onChange={(e) => {
                  setInput(e.target.value.slice(0, 100));
                  setStep(0);
                }}
              />
            </label>
            <div className="ah-trace">
              {lines.slice(0, step).map((l, i) => (
                <div key={i}>{l}</div>
              ))}
              {!step && <p>Press Next step to begin.</p>}
            </div>
            <button onClick={() => setStep(0)}>Reset</button>
            <button disabled={!step} onClick={() => setStep(step - 1)}>
              Previous
            </button>
            <button
              disabled={step >= lines.length}
              onClick={() => setStep(step + 1)}
            >
              Next step
            </button>
            <p>
              {step} / {lines.length} steps
            </p>
          </>
        ) : (
          <>
            <h2>{mode}</h2>
            <p>
              {mode === "Guided walkthrough"
                ? d[2]
                : mode === "Debugging challenge"
                  ? `Explain how ignoring this rule could cause a bug: ${d[4]}`
                  : d[5]}
            </p>
            <textarea
              rows={4}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Write your reasoning first"
            />
            <button disabled={!answer.trim()} onClick={() => setShow(true)}>
              Reveal explanation
            </button>
            {show && (
              <>
                <p>
                  {mode === "Guided walkthrough"
                    ? d[3]
                    : mode === "Debugging challenge"
                      ? d[4]
                      : d[6]}
                </p>
                <button
                  onClick={async () => {
                    try {
                      await save("progress", "mp-" + n, { done: true });
                      setMessage("Review saved.");
                    } catch (e) {
                      setMessage(String(e));
                    }
                  }}
                >
                  Mark reviewed
                </button>
                <p role="status">{msg}</p>
              </>
            )}
          </>
        )}
      </div>
      <p className="ah-note">
        Original concept exercises, not official test cases or complete
        assignment solutions.
      </p>
    </section>
  );
}

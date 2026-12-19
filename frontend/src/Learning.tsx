import { AssignmentHub } from "./AssignmentHub";
import { useState } from "react";
import { Entry, Save } from "./platformApi";
import "./learningHub.css";
import decks from "./lectureDecks";
const groups = [
  ["LC-3 & Assembly", 1, 4],
  ["C Programming", 5, 11],
  ["Recursion & File I/O", 12, 14],
  ["Data Structures", 15, 19],
  ["C++ & Trees", 20, 24],
  ["Interrupts & Exceptions", 25, 25],
  ["Exam Review", 26, 27],
] as const;
export function Learning({
  entries,
  save,
  launch,
}: {
  entries: Entry[];
  save: Save;
  launch: (s: string) => void;
}) {
  const [assign, setAssignmentOpen] = useState(false);
  const [target] = useState(() => {
    try {
      const t = JSON.parse(
        sessionStorage.getItem("bb-learning-target") || "null",
      );
      sessionStorage.removeItem("bb-learning-target");
      return t;
    } catch {
      return null;
    }
  });
  const [lec, setLecture] = useState<number>(target?.n || 0),
    [tab, setTab] = useState<string>(target?.mode || "Flashcards"),
    [idx, setIndex] = useState(0),
    [flip, setFlip] = useState(false),
    [filter, setFilter] = useState("All cards"),
    [editing, setEditing] = useState<string | null>(null),
    [q, setQuestion] = useState(""),
    [a, setCardAnswer] = useState(""),
    [answer, setAnswer] = useState(""),
    [feedback, setFeedback] = useState(""),
    [quiz, setQuiz] = useState(0),
    [format, setFormat] = useState("Multiple choice");
  const record = (n: number) =>
    entries.find((x) => x.kind === "progress" && x.key === "lecture-" + n)
      ?.value || {};
  const personal = (n: number) => record(n).personal || [];
  const ratings = (n: number) => record(n).ratings || {};
  const known = (n: number) =>
    decks[n - 1].cards.filter((_, j) => ratings(n)["c" + j] === true).length;
  const total = decks.reduce((s, d) => s + d.cards.length, 0);
  const count = decks.reduce((s, d) => s + known(d.id), 0);
  const profile = entries.find((x) => x.kind === "profile")?.value || {};
  const priority = (n: number) => {
    const r = ratings(n);
    const comfort = profile.comfort || {};
    const map = [
      2, 3, 4, 4, 5, 5, 6, 6, 7, 8, 7, 9, 9, 10, 11, 11, 12, 12, 12, 13, 14, 15,
      16, 16, 17,
    ];
    return (
      Object.values(r).filter((x) => x === false).length * 4 +
      (5 - Number(comfort[map[n - 1]] ?? 3)) +
      (1 - known(n) / decks[n - 1].cards.length)
    );
  };
  function open(n: number) {
    setLecture(n);
    setIndex(0);
    setFlip(false);
    setFilter("All cards");
    setTab("Flashcards");
    setQuiz(0);
    setFeedback("");
    setEditing(null);
  }
  async function update(p: any) {
    try {
      const next = { ...record(lec), ...p };
      await save("progress", "lecture-" + lec, next);
      if (p.ratings || p.quiz)
        await save("progress", "history-" + Date.now() + "-" + lec, {
          lecture: lec,
          ratings: next.ratings || {},
          quiz: next.quiz || {},
        });
    } catch (e) {
      setFeedback(String(e));
    }
  }
  if (assign)
    return (
      <AssignmentHub
        entries={entries}
        save={save}
        back={() => setAssignmentOpen(false)}
      />
    );
  if (!lec)
    return (
      <section className="lh">
        <h1>Learning Hub</h1>
        <button className="lh-primary" onClick={() => setAssignmentOpen(true)}>
          Assignment Help Hub · 12 MPs →
        </button>
        <div className="lh-stats">
          <div>
            27<small>Lectures</small>
          </div>
          <div>
            {count} / {total}
            <small>Lecture cards known</small>
          </div>
          <div>
            {Math.round((count / total) * 100)}%<small>Review progress</small>
          </div>
        </div>
        <div className="lh-recommend">
          <h2>
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              style={{ verticalAlign: "middle" }}
            >
              <ellipse cx="12" cy="14" rx="6" ry="7" />
              <path d="M9 7V4l-2-2m8 5V4l2-2M12 7v14M6 10H3m3 4H2m4 4H3m15-8h3m-3 4h4m-4 4h3" />
            </svg>{" "}
            Recommended review
          </h2>
          <p>
            {[...decks]
              .sort((a, b) => priority(b.id) - priority(a.id))
              .slice(0, 3)
              .map((d) => d.title)
              .join(" · ")}
          </p>
          <button
            className="lh-primary"
            onClick={() => {
              open(
                [...decks].sort((a, b) => priority(b.id) - priority(a.id))[0]
                  .id,
              );
              setFilter("Adaptive review");
            }}
          >
            Start review
          </button>
        </div>
        {groups.map(([name, start, end]) => (
          <details className="lh-panel" key={name} open={start === 1}>
            <summary>
              {name} · Lectures {start}–{end}
            </summary>
            <div className="lh-grid">
              {decks.slice(start - 1, end).map((d) => (
                <button key={d.id} onClick={() => open(d.id)}>
                  <small>Lecture {d.id}</small>
                  <strong>{d.title}</strong>
                  <progress value={known(d.id)} max={d.cards.length} />
                  <small>
                    {known(d.id)} / {d.cards.length} known
                  </small>
                </button>
              ))}
            </div>
          </details>
        ))}
      </section>
    );
  const d = decks[lec - 1],
    r = ratings(lec),
    mine = personal(lec) as { id: string; q: string; a: string }[],
    base = d.cards.map((c, j) => ({ ...c, id: "c" + j, own: false })),
    all = [...base, ...mine.map((c) => ({ ...c, own: true }))];
  let cards = all.filter((c) =>
    filter === "My cards"
      ? c.own
      : filter === "Lecture cards"
        ? !c.own
        : filter === "Needs practice"
          ? r[c.id] === false
          : true,
  );
  if (filter === "Adaptive review")
    cards = cards
      .slice()
      .sort(
        (a, b) =>
          Number(r[a.id] === true) - Number(r[b.id] === true) ||
          Number(r[b.id] === false) - Number(r[a.id] === false),
      );
  const c = cards[idx % Math.max(cards.length, 1)];
  const qc = d.cards[quiz % d.cards.length];
  const options = [
    qc.a,
    ...d.cards
      .filter((x) => x.a !== qc.a)
      .slice(0, 3)
      .map((x) => x.a),
  ].sort();
  function move(n: number) {
    setIndex((idx + n + cards.length) % Math.max(cards.length, 1));
    setFlip(false);
  }
  return (
    <section className="lh">
      <button onClick={() => setLecture(0)}>← All lectures</button>
      <h1>
        Lecture {lec} · {d.title}
      </h1>
      <div className="lh-tabs">
        {["Flashcards", "Quiz", "Practice", "Lecture notes"].map((t) => (
          <button
            className={tab === t ? "lh-primary" : ""}
            key={t}
            onClick={() => {
              setTab(t);
              setFeedback("");
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="lh-panel">
        {tab === "Flashcards" ? (
          <>
            <div className="lh-toolbar">
              <div>
                <strong>
                  {known(lec)} / {base.length} lecture cards known
                </strong>
                <small>
                  {mine.filter((x) => r[x.id] === true).length} / {mine.length}{" "}
                  personal cards known
                </small>
              </div>
              <button
                onClick={() => {
                  setEditing("new");
                  setQuestion("");
                  setCardAnswer("");
                }}
              >
                + Add card
              </button>
            </div>
            <progress value={known(lec)} max={base.length} />
            <select
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setIndex(0);
                setFlip(false);
              }}
            >
              {[
                "All cards",
                "Lecture cards",
                "My cards",
                "Needs practice",
                "Adaptive review",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            {editing !== null && (
              <div className="lh-form">
                <label>
                  Question
                  <textarea
                    value={q}
                    onChange={(e) => setQuestion(e.target.value)}
                  />
                </label>
                <label>
                  Answer
                  <textarea
                    value={a}
                    onChange={(e) => setCardAnswer(e.target.value)}
                  />
                </label>
                <button onClick={() => setEditing(null)}>Cancel</button>
                <button
                  disabled={!q.trim() || !a.trim()}
                  onClick={async () => {
                    await update({
                      personal: [
                        ...mine.filter((x) => x.id !== editing),
                        {
                          id: editing === "new" ? "p" + Date.now() : editing,
                          q: q.trim(),
                          a: a.trim(),
                        },
                      ],
                    });
                    setEditing(null);
                  }}
                >
                  Save card
                </button>
              </div>
            )}
            {c ? (
              <>
                <button className="lh-card" onClick={() => setFlip(!flip)}>
                  <small>
                    {c.own ? "PERSONAL" : "LECTURE"} ·{" "}
                    {flip ? "ANSWER" : "QUESTION"} · {(idx % cards.length) + 1}/
                    {cards.length}
                  </small>
                  <strong>{flip ? c.a : c.q}</strong>
                  <small>Click to flip</small>
                </button>
                <div className="lh-tabs">
                  {[false, true].map((k) => (
                    <button
                      disabled={!flip}
                      key={String(k)}
                      className={k ? "lh-primary" : ""}
                      onClick={async () => {
                        await update({ ratings: { ...r, [c.id]: k } });
                        move(1);
                      }}
                    >
                      {k ? "Known" : "Needs practice"}
                    </button>
                  ))}
                </div>
                <div className="lh-toolbar">
                  <button onClick={() => move(-1)}>← Previous</button>
                  <button
                    onClick={() => {
                      setIndex(Math.floor(Math.random() * cards.length));
                      setFlip(false);
                    }}
                  >
                    Shuffle
                  </button>
                  <button onClick={() => move(1)}>Next →</button>
                </div>
                {c.own && (
                  <>
                    <button
                      onClick={() => {
                        setEditing(c.id);
                        setQuestion(c.q);
                        setCardAnswer(c.a);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={async () => {
                        await update({
                          personal: mine.filter((x) => x.id !== c.id),
                        });
                        setIndex(0);
                        setFlip(false);
                      }}
                    >
                      Delete
                    </button>
                  </>
                )}
              </>
            ) : (
              <p>No cards in this filter.</p>
            )}
          </>
        ) : tab === "Quiz" ? (
          <>
            <h2>Knowledge check</h2>
            <select
              value={format}
              onChange={(e) => {
                setFormat(e.target.value);
                setAnswer("");
                setFeedback("");
              }}
            >
              <option>Multiple choice</option>
              <option>Short answer</option>
              <option>Code tracing / reasoning</option>
            </select>
            <p>
              {format === "Code tracing / reasoning"
                ? "Explain how this concept affects program execution: " +
                  qc.q.replace("Explain: ", "")
                : qc.q}
            </p>
            {format === "Multiple choice" ? (
              options.map((x) => (
                <label key={x} className="lh-option">
                  <input
                    type="radio"
                    checked={answer === x}
                    onChange={() => setAnswer(x)}
                  />
                  {x}
                </label>
              ))
            ) : (
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
              />
            )}
            <button
              disabled={!answer.trim()}
              onClick={async () => {
                const ok = answer.trim().toLowerCase() === qc.a.toLowerCase();
                setFeedback(
                  (ok ? "Correct. " : "Compare your answer: ") + qc.a,
                );
                await update({
                  quiz: { ...(record(lec).quiz || {}), [quiz]: ok },
                });
              }}
            >
              Check answer
            </button>
            <button
              onClick={() => {
                setQuiz((quiz + 1) % d.cards.length);
                setAnswer("");
                setFeedback("");
              }}
            >
              Next question
            </button>
          </>
        ) : tab === "Practice" ? (
          <>
            <h2>Programming practice</h2>
            <p>
              {d.title}: write a small example demonstrating{" "}
              {d.cards[0].q.replace("Explain: ", "")}. Predict the result, then
              trace each operation.
            </p>
            {lec <= 4 || lec === 19 || lec === 25 ? (
              <button
                onClick={() =>
                  launch(
                    lec === 1
                      ? ".ORIG x3000\nWAIT LDI R0,KBSR\nBRzp WAIT\nLDI R0,KBDR\nOUT\nHALT\nKBSR .FILL xFE00\nKBDR .FILL xFE02\n.END"
                      : ".ORIG x3000\n; Write your exercise here\nHALT\n.END",
                  )
                }
              >
                Open LC-3 simulator
              </button>
            ) : (
              <textarea
                rows={10}
                placeholder="Write your C/C++ solution here (not executed)"
              />
            )}
            <p>Use the lecture notes to verify your reasoning.</p>
          </>
        ) : (
          <>
            <a
              href={"/lectures/" + lec + ".pdf"}
              target="_blank"
              rel="noreferrer"
            >
              Open PDF in new tab
            </a>
            <iframe
              title={d.title}
              src={"/lectures/" + lec + ".pdf"}
              className="lh-pdf"
            />
          </>
        )}
        {feedback && <p role="status">{feedback}</p>}
      </div>
    </section>
  );
}

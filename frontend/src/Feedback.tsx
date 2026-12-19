import { ExamImport } from "./ExamImport";
import { useState } from "react";
import { topics } from "./content";
import { Entry, Save, extract, api } from "./platformApi";
import decks from "./lectureDecks";
import { BugLogo } from "./DashboardIcons";
import "./feedback.css";
const groups = [
  ["LC-3 & Assembly", 1, 4],
  ["C Programming", 5, 11],
  ["Recursion & File I/O", 12, 14],
  ["Data Structures", 15, 19],
  ["C++ & Trees", 20, 24],
  ["Interrupts & Exceptions", 25, 25],
  ["Exam Review", 26, 27],
] as const;
const map = [
  2, 3, 4, 4, 5, 5, 6, 6, 7, 8, 7, 9, 9, 10, 11, 11, 12, 12, 12, 13, 14, 15, 16,
  16, 17,
];
const avg = (a: number[]) =>
  a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length) : null;
const pct = (a: unknown[]) =>
  avg(a.filter((x) => typeof x === "boolean").map((x) => (x ? 100 : 0)));
function metrics(r: any) {
  const f = pct(
      Object.entries(r.ratings || {})
        .filter(([k]) => /^c\d+$/.test(k))
        .map(([, v]) => v),
    ),
    q = pct(Object.values(r.quiz || {}));
  return {
    f,
    q,
    m: f === null ? q : q === null ? f : Math.round(0.3 * f + 0.7 * q),
  };
}
const fmt = (n: number | null) => (n === null ? "Not practiced" : n + "%");
export function Feedback({
  entries,
  save,
  open,
}: {
  entries: Entry[];
  save: Save;
  open: (n: number, mode: string) => void;
}) {
  const [tab, setTab] = useState("Overview"),
    [budget, setBudget] = useState(30),
    [period, setPeriod] = useState(7),
    [exam, setExam] = useState("Midterm 1"),
    [topic, setTopic] = useState("1"),
    [score, setScore] = useState(""),
    [pdf, setPdf] = useState(""),
    [err, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [manual, setManual] = useState(false);
  const rec = (n: number) =>
    entries.find((e) => e.kind === "progress" && e.key === "lecture-" + n)
      ?.value || {};
  const profile = entries.find((e) => e.kind === "profile")?.value || {};
  const lectures = decks.map((d) => {
    const r = rec(d.id),
      c = profile.comfort?.[map[d.id - 1]];
    return {
      ...d,
      ...metrics(r),
      confidence: typeof c === "number" ? c * 20 : null,
      known: d.cards.filter((_, i) => r.ratings?.["c" + i] === true).length,
      personal: (r.personal || []) as { id: string }[],
      r,
    };
  });
  const mastery = avg(lectures.flatMap((l) => (l.m === null ? [] : [l.m])));
  const group = groups.map(([name, a, b]) => {
    const ls = lectures.slice(a - 1, b);
    return {
      name,
      ls,
      m: avg(ls.flatMap((l) => (l.m === null ? [] : [l.m]))),
      c: avg(ls.flatMap((l) => (l.confidence === null ? [] : [l.confidence]))),
    };
  });
  const practiced = group
    .filter((g) => g.m !== null)
    .sort((a, b) => b.m! - a.m!);
  const quiz = lectures.flatMap((l) => Object.values(l.r.quiz || {}));
  const personal = lectures.flatMap((l) =>
    l.personal.map((p) => l.r.ratings?.[p.id]),
  );
  const exams = entries.filter((e) => e.kind === "exam");
  const priority = (l: (typeof lectures)[number]) => {
    const scores = exams
      .filter((e) => e.value?.lecture === l.id)
      .map((e) => Number(e.value.score))
      .filter(Number.isFinite);
    return (
      (l.m ?? l.confidence ?? 50) * 0.8 +
      (avg(scores) ?? l.m ?? l.confidence ?? 50) * 0.2
    );
  };
  const plan = [...lectures]
    .sort((a, b) => priority(a) - priority(b))
    .slice(0, budget / 5);
  const done =
    entries.find(
      (e) =>
        e.kind === "progress" &&
        e.key === "plan-" + new Date().toISOString().slice(0, 10),
    )?.value || {};
  const history = entries
    .filter((e) => e.kind === "progress" && e.key.startsWith("history-"))
    .sort((a, b) => a.updated.localeCompare(b.updated));
  const state: Record<number, number> = {};
  const points = history.flatMap((e) => {
    const m = metrics(e.value).m;
    if (m === null) return [];
    state[e.value.lecture] = m;
    const date = new Date(e.updated);
    return date.getTime() >= Date.now() - period * 86400000
      ? [{ date, m: avg(Object.values(state))! }]
      : [];
  });
  const point = (i: number, v: number) =>
    `${160 + (Math.sin((i * Math.PI) / 3) * 85 * v) / 100},${125 - (Math.cos((i * Math.PI) / 3) * 85 * v) / 100}`;
  const bar = (v: number | null) => (
    <div className="fb-bar">
      <i
        style={{
          width: (v ?? 0) + "%",
          background:
            v !== null && v < 50
              ? "#bd8771"
              : v !== null && v < 75
                ? "#b5a473"
                : undefined,
        }}
      />
    </div>
  );
  return (
    <section className="fb">
      <header>
        <div>
          <h1>Learning insights</h1>
          <p>Small steps. Stronger understanding.</p>
        </div>
        <BugLogo />
      </header>
      <nav>
        {["Overview", "Performance", "Exams"].map((t) => (
          <button
            key={t}
            className={tab === t ? "active" : ""}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </nav>
      {err && <p role="alert">{err}</p>}
      {tab === "Overview" ? (
        <>
          <div className="fb-grid">
            {[
              ["Course mastery", fmt(mastery), "Across practiced lectures"],
              [
                "Quiz accuracy",
                fmt(pct(quiz)),
                quiz.length + " distinct questions",
              ],
              [
                "Course flashcards",
                lectures.reduce((s, l) => s + l.known, 0) +
                  " / " +
                  decks.reduce((s, d) => s + d.cards.length, 0),
                "Cards known",
              ],
              [
                "Assignments explored",
                entries.filter(
                  (e) =>
                    e.kind === "progress" &&
                    /^mp-\d+$/.test(e.key) &&
                    e.value.done,
                ).length + " / 12",
                "MPs marked complete",
              ],
            ].map(([n, v, d]) => (
              <article key={n}>
                <small>{n}</small>
                <strong>{v}</strong>
                <small>{d}</small>
              </article>
            ))}
          </div>
          <article>
            <div className="fb-row">
              <h2>Your learning journey</h2>
              <div>
                {[7, 30].map((n) => (
                  <button
                    key={n}
                    className={period === n ? "active" : ""}
                    onClick={() => setPeriod(n)}
                  >
                    {n === 7 ? "Week" : "Month"}
                  </button>
                ))}
              </div>
            </div>
            {points.length ? (
              <svg
                viewBox="0 0 500 160"
                role="img"
                aria-label="Mastery history"
              >
                {[0, 25, 50, 75, 100].map((v) => (
                  <g key={v}>
                    <line
                      x1="35"
                      x2="485"
                      y1={130 - v}
                      y2={130 - v}
                      stroke="currentColor"
                      opacity=".15"
                    />
                    <text x="0" y={134 - v} fontSize="10" fill="currentColor">
                      {v}%
                    </text>
                  </g>
                ))}
                <polyline
                  fill="none"
                  stroke="#507b68"
                  strokeWidth="3"
                  points={points
                    .map(
                      (p, i) =>
                        `${35 + (450 * i) / Math.max(1, points.length - 1)},${130 - p.m}`,
                    )
                    .join(" ")}
                />
                {points.map((p, i) => (
                  <circle
                    key={i}
                    cx={35 + (450 * i) / Math.max(1, points.length - 1)}
                    cy={130 - p.m}
                    r="3"
                    fill="#507b68"
                  >
                    <title>
                      {p.date.toLocaleString()} · {p.m}%
                    </title>
                  </circle>
                ))}
              </svg>
            ) : (
              <p>
                Complete a learning activity to start your history. Earlier
                activity is not reconstructed.
              </p>
            )}
          </article>
          <div className="fb-grid">
            <article>
              <small>Strongest subject</small>
              <h2>{practiced[0]?.name || "Not enough data"}</h2>
              <strong>{fmt(practiced[0]?.m ?? null)}</strong>
            </article>
            <article>
              <small>Needs attention</small>
              <h2>
                {practiced[practiced.length - 1]?.name || "Start practicing"}
              </h2>
              <strong>{fmt(practiced[practiced.length - 1]?.m ?? null)}</strong>
            </article>
          </div>
          <article>
            <h2>Your study plan</h2>
            <p>
              Choose your available time. Each activity is estimated at five
              minutes.
            </p>
            <nav>
              {[15, 30, 45, 60].map((n) => (
                <button
                  key={n}
                  className={budget === n ? "active" : ""}
                  onClick={() => setBudget(n)}
                >
                  {n} min
                </button>
              ))}
            </nav>
            {plan.map((l) => (
              <div className="fb-row fb-task" key={l.id}>
                <input
                  type="checkbox"
                  checked={!!done[l.id]}
                  onChange={(e) =>
                    void save(
                      "progress",
                      "plan-" + new Date().toISOString().slice(0, 10),
                      { ...done, [l.id]: e.target.checked },
                    ).catch((e) => setError(String(e)))
                  }
                />
                <div>
                  <b>{l.title}</b>
                  <small>Lecture {l.id} · 5 min</small>
                </div>
                <button
                  onClick={() =>
                    open(l.id, l.f === null || l.f < 60 ? "Flashcards" : "Quiz")
                  }
                >
                  Study →
                </button>
              </div>
            ))}
          </article>
          <article>
            <h2>My flashcards</h2>
            <div className="fb-grid">
              <div>{personal.length} created</div>
              <div>{personal.filter((v) => v === true).length} known</div>
              <div>{personal.filter((v) => v !== true).length} to review</div>
            </div>
            <small>Separate from course mastery.</small>
          </article>
        </>
      ) : tab === "Performance" ? (
        <>
          <article>
            <h2>Your knowledge profile</h2>
            <small>Green: mastery · Gold: confidence</small>
            <svg
              viewBox="0 0 320 260"
              role="img"
              aria-label="Confidence and mastery radar"
            >
              {[25, 50, 75, 100].map((v) => (
                <polygon
                  key={v}
                  points={group
                    .slice(0, 6)
                    .map((_, i) => point(i, v))
                    .join(" ")}
                  fill="none"
                  stroke="currentColor"
                  opacity=".15"
                />
              ))}
              {group.slice(0, 6).map((g, i) => (
                <g key={g.name}>
                  <line
                    x1="160"
                    y1="125"
                    x2={point(i, 100).split(",")[0]}
                    y2={point(i, 100).split(",")[1]}
                    stroke="currentColor"
                    opacity=".15"
                  />
                  <text
                    x={point(i, 126).split(",")[0]}
                    y={point(i, 126).split(",")[1]}
                    fontSize="9"
                    textAnchor="middle"
                    fill="currentColor"
                  >
                    {
                      [
                        "LC-3",
                        "C",
                        "Recursion",
                        "Structures",
                        "C++",
                        "Interrupts",
                      ][i]
                    }
                  </text>
                  {g.m !== null && (
                    <circle
                      cx={point(i, g.m).split(",")[0]}
                      cy={point(i, g.m).split(",")[1]}
                      r="4"
                      fill="#507b68"
                    />
                  )}
                  {g.c !== null && (
                    <circle
                      cx={point(i, g.c).split(",")[0]}
                      cy={point(i, g.c).split(",")[1]}
                      r="4"
                      fill="#b5a473"
                    />
                  )}
                </g>
              ))}
              {(["m", "c"] as const).map((k) =>
                group.slice(0, 6).every((g) => g[k] !== null) ? (
                  <polygon
                    key={k}
                    points={group
                      .slice(0, 6)
                      .map((g, i) => point(i, g[k]!))
                      .join(" ")}
                    fill="none"
                    stroke={k === "m" ? "#507b68" : "#b5a473"}
                    strokeWidth="2"
                  />
                ) : null,
              )}
            </svg>
            <small>Missing values are not plotted as zero.</small>
          </article>
          <article>
            <h2>Performance by subject</h2>
            {group.map((g) => (
              <details key={g.name}>
                <summary>
                  {g.name} <span>{fmt(g.m)}</span>
                  {bar(g.m)}
                </summary>
                {g.ls.map((l) => (
                  <div className="fb-task" key={l.id}>
                    <div className="fb-row">
                      <b>
                        L{l.id} · {l.title}
                      </b>
                      <small>
                        {fmt(l.m)}
                        {(l.f === null) !== (l.q === null)
                          ? " · provisional"
                          : ""}
                      </small>
                    </div>
                    {bar(l.m)}
                    <small>
                      Recall: {fmt(l.f)} · Quiz: {fmt(l.q)}
                    </small>
                    <button onClick={() => open(l.id, "Flashcards")}>
                      Review →
                    </button>
                  </div>
                ))}
              </details>
            ))}
          </article>
          <article>
            <h2>Confidence gaps</h2>
            {group
              .filter((g) => g.c !== null && g.m !== null)
              .map((g) => (
                <div className="fb-task" key={g.name}>
                  <b>{g.name}</b>
                  <small>
                    Confidence {g.c}% · Mastery {g.m}%
                  </small>
                  {bar(g.c)}
                  {bar(g.m)}
                  <p>
                    {g.c! - g.m! > 15
                      ? "Prioritize active practice."
                      : g.m! - g.c! > 15
                        ? "Your practice exceeds your reported confidence."
                        : "Confidence and practice are reasonably aligned."}
                  </p>
                </div>
              ))}
            {!group.some((g) => g.c !== null && g.m !== null) && (
              <p>Practice a lecture with a confidence rating to compare.</p>
            )}
          </article>
        </>
      ) : (
        <>
          <article>
            <h2>Private exam insights</h2>
            <p>
              Optional scores are never used for buddy matching. Upload a graded
              PDF to extract scores and confirm suggested lecture mappings.
            </p>
            <div className="fb-upload">
              <label>
                Upload exam PDF
                <input
                  type="file"
                  accept="application/pdf"
                  disabled={busy}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setBusy(true);
                    setError("");
                    try {
                      setPdf((await extract("pdf", f)).text);
                      setManual(false);
                    } catch (e) {
                      setError(String(e));
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
              </label>
              {busy && <p>Extracting…</p>}
              {pdf && (
                <ExamImport key={pdf} text={pdf} save={save} open={open} />
              )}
            </div>
            <button onClick={() => setManual(!manual)}>
              Enter results manually
            </button>
            {manual && (
              <div className="fb-form">
                <label>
                  Assessment
                  <select
                    value={exam}
                    onChange={(e) => setExam(e.target.value)}
                  >
                    {["Midterm 1", "Midterm 2", "Final Exam", "Other"].map(
                      (x) => (
                        <option key={x}>{x}</option>
                      ),
                    )}
                  </select>
                </label>
                <label>
                  Lecture
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  >
                    {decks.map((d) => (
                      <option key={d.id} value={d.id}>
                        L{d.id} · {d.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Score (%)
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                  />
                </label>
                <button
                  disabled={
                    !score ||
                    !Number.isFinite(Number(score)) ||
                    Number(score) < 0 ||
                    Number(score) > 100
                  }
                  onClick={async () => {
                    try {
                      await save("exam", exam + "-" + topic, {
                        exam,
                        lecture: Number(topic),
                        score: Number(score),
                      });
                      setScore("");
                      setManual(false);
                    } catch (e) {
                      setError(String(e));
                    }
                  }}
                >
                  Save private result
                </button>
              </div>
            )}
          </article>
          <article>
            <h2>Assessment history</h2>
            {exams.length ? (
              exams.map((e) => (
                <div className="fb-row fb-task" key={e.key}>
                  <div>
                    <b>{e.value?.exam || "Earlier assessment"}</b>
                    <small>
                      {decks.find((d) => d.id === e.value?.lecture)?.title ||
                        topics[Number(e.key)]?.[0] ||
                        "Topic"}
                    </small>
                  </div>
                  <strong>{e.value?.score ?? e.value}%</strong>
                </div>
              ))
            ) : (
              <p>No exam results entered.</p>
            )}
            <small>
              Exam results inform study recommendations, not mastery.
            </small>
          </article>
        </>
      )}
      <footer>Private to you · BitBuddy Learning Analytics</footer>
    </section>
  );
}
export function Talk({ entries, save }: { entries: Entry[]; save: Save }) {
  const [topic, setTopic] = useState(topics[0][0]),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [err, setError] = useState("");
  return (
    <section className="bb-panel">
      <h1>BuddyTalk</h1>
      <label>
        Current topic
        <select value={topic} onChange={(e) => setTopic(e.target.value)}>
          {topics.map((t) => (
            <option key={t[0]}>{t[0]}</option>
          ))}
        </select>
      </label>
      {entries
        .filter((r) => r.kind === "chat")
        .sort((a, b) => a.updated.localeCompare(b.updated))
        .map((r) => (
          <div className="bb-chat" key={r.key}>
            <b>You · {r.value.topic}</b>
            <p>{r.value.message}</p>
            <b>{r.value.mode}</b>
            <p>{r.value.answer}</p>
          </div>
        ))}
      <textarea
        rows={5}
        placeholder="Ask a question or paste a code snippet"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
      <button
        className="primary"
        disabled={busy || !message.trim()}
        onClick={async () => {
          setBusy(true);
          try {
            const d = await api("chat", { topic, message });
            await save("chat", crypto.randomUUID(), { topic, message, ...d });
            setMessage("");
          } catch (e) {
            setError(String(e));
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Thinking…" : "Send"}
      </button>
      <p>{err}</p>
    </section>
  );
}

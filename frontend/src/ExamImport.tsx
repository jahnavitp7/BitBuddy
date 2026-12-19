import { useState } from "react";
import decks from "./lectureDecks";
import { api, Save } from "./platformApi";
import { parseExam, Row } from "./examParser";
export { parseExam } from "./examParser";
export function ExamImport({
  text,
  save,
  open,
}: {
  text: string;
  save: Save;
  open: (n: number, mode: string) => void;
}) {
  const parsed = parseExam(text);
  const [rows, setRows] = useState(parsed.rows),
    [exam, setExam] = useState(parsed.exam),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false),
    [aiBusy, setAiBusy] = useState(false);
  const parents = rows.filter((r) => !r.sub);
  const valid = rows.every(
    (r) =>
      Number.isFinite(r.earned) &&
      Number.isFinite(r.total) &&
      r.total > 0 &&
      r.earned >= 0 &&
      r.earned <= r.total,
  );
  const selected = rows.filter(
    (r) =>
      r.lecture > 0 &&
      !(
        !r.sub &&
        rows.some(
          (s) =>
            s.sub && s.title.startsWith(r.title.match(/^Q(\d+)/)?.[1] + "."),
        )
      ),
  );
  const update = (i: number, p: Partial<Row>) =>
    setRows((old) => old.map((r, j) => (i === j ? { ...r, ...p } : r)));
  return (
    <div className="exam-import">
      <h2>Review extracted exam results</h2>
      {parsed.total && (
        <div className="exam-score">
          <strong>
            {Math.round((100 * parsed.total.earned) / parsed.total.total)}%
          </strong>
          <span>
            {parsed.total.earned} / {parsed.total.total} points · extracted
            total
          </span>
        </div>
      )}
      <label>
        Assessment
        <input value={exam} onChange={(e) => setExam(e.target.value)} />
      </label>
      <button
        disabled={aiBusy || busy || !rows.length}
        onClick={async () => {
          setAiBusy(true);
          setStatus("");
          try {
            const d = await api("exam-ai", {
              rows: rows.map(({ title, lecture }) => ({ title, lecture })),
            });
            if (d.rows?.length) {
              setRows((old) =>
                old.map((r) => ({
                  ...r,
                  lecture:
                    d.rows.find(
                      (x: { title: string; lecture: number }) =>
                        x.title === r.title,
                    )?.lecture || r.lecture,
                })),
              );
              setStatus(
                "AI lecture suggestions ready. Scores unchanged; verify mappings.",
              );
            } else setStatus("No additional lecture mappings suggested.");
          } catch (e) {
            setStatus(String(e));
          } finally {
            setAiBusy(false);
          }
        }}
      >
        {aiBusy
          ? "Analyzing locally…"
          : "Improve lecture mappings with local AI"}
      </button>
      {!rows.length && (
        <p>No question scores recognized. Use manual entry below.</p>
      )}
      <p role="status">{status}</p>
      {parsed.total &&
        parents.length > 0 &&
        (parents.reduce((s, r) => s + r.earned, 0) !== parsed.total.earned ||
          parents.reduce((s, r) => s + r.total, 0) !== parsed.total.total) && (
          <p role="alert">
            Question totals differ from the extracted overall score. Check the
            rows before saving.
          </p>
        )}
      {rows.map((r, i) => (
        <div className={"exam-row " + (r.sub ? "exam-sub" : "")} key={i}>
          <b>{r.title}</b>
          <div className="exam-numbers">
            <label>
              Earned
              <input
                type="number"
                min="0"
                value={r.earned}
                onChange={(e) => update(i, { earned: e.target.valueAsNumber })}
              />
            </label>
            <label>
              Possible
              <input
                type="number"
                min="0"
                value={r.total}
                onChange={(e) => update(i, { total: e.target.valueAsNumber })}
              />
            </label>
          </div>
          <div className="fb-bar">
            <i
              style={{
                width:
                  Math.max(0, Math.min(100, (100 * r.earned) / r.total)) + "%",
              }}
            />
          </div>
          <label>
            Suggested lecture (verify)
            <select
              value={r.lecture}
              onChange={(e) => update(i, { lecture: +e.target.value })}
            >
              <option value={0}>Unmapped / exclude</option>
              {decks.map((d) => (
                <option key={d.id} value={d.id}>
                  L{d.id} · {d.title}
                </option>
              ))}
            </select>
          </label>
        </div>
      ))}
      <h2>Suggested review</h2>
      {selected
        .filter((r) => r.earned < r.total)
        .sort((a, b) => a.earned / a.total - b.earned / b.total)
        .map((r) => (
          <div className="fb-row fb-task" key={r.title}>
            <div>
              <b>{r.title}</b>
              <small>
                {decks.find((d) => d.id === r.lecture)?.title} · {r.earned}/
                {r.total}
              </small>
            </div>
            <button onClick={() => open(r.lecture, "Flashcards")}>
              Review →
            </button>
          </div>
        ))}
      <p>
        <small>
          Confirm lecture mappings before saving. Subquestions replace their
          parent in lecture analytics to avoid double counting. Raw PDF text is
          not saved by this importer.
        </small>
      </p>
      <button
        disabled={aiBusy || busy || !valid || !selected.length || !exam.trim()}
        onClick={async () => {
          setBusy(true);
          setStatus("");
          try {
            const by = new Map<number, { earned: number; total: number }>();
            for (const r of selected) {
              const a = by.get(r.lecture) || { earned: 0, total: 0 };
              a.earned += r.earned;
              a.total += r.total;
              by.set(r.lecture, a);
            }
            for (const [lecture, a] of by)
              await save("exam", exam.trim() + "-" + lecture, {
                exam: exam.trim(),
                lecture,
                score: Math.round((100 * a.earned) / a.total),
                ...a,
              });
            setStatus("Confirmed lecture results saved.");
          } catch (e) {
            setStatus("Save failed: " + String(e));
          } finally {
            setBusy(false);
          }
        }}
      >
        Confirm and save exam insights
      </button>
      <p role="status">{status}</p>
      <details>
        <summary>View extracted text</summary>
        <textarea readOnly rows={8} value={text} />
      </details>
    </div>
  );
}

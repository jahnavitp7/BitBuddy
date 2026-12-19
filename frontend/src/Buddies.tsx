import { useEffect, useState, useRef } from "react";
import { api, Entry, Save } from "./platformApi";
import { familiarityGroups } from "./curriculum";
import "./buddyWizard.css";
import "./buddyMatches.css";
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  places = [
    "ECEB",
    "CIF",
    "Grainger",
    "Beckman",
    "Cafe",
    "Online",
    "Main Library",
  ];
const goals: Record<string, string> = {
  similar: "Someone at a similar level",
  learn: "Someone I can learn from",
  tutor: "Someone I can help",
};
const time = (i: number) => `${8 + Math.floor(i / 2)}:${i % 2 ? "30" : "00"}`;
const overlap = (a: string[], b: string[]) =>
  a.filter((x) => b.includes(x)).length /
  Math.max(1, Math.min(a.length, b.length));
function parts(a: any, b: any) {
  const common = Object.keys(a.comfort || {}).filter((k) => b.comfort?.[k]);
  const concept = common.length
    ? common.reduce((s, k) => {
        const d = Number(b.comfort[k]) - Number(a.comfort[k]);
        return (
          s +
          (a.goal === "similar"
            ? 1 - Math.abs(d) / 4
            : a.goal === "learn"
              ? Math.max(0, d) / 4
              : Math.max(0, -d) / 4)
        );
      }, 0) / common.length
    : 0.5;
  return [
    overlap(a.slots || [], b.slots || []),
    overlap(a.places || [], b.places || []),
    concept,
    Number(
      a.goal === "similar"
        ? b.goal === "similar"
        : a.goal === "learn"
          ? b.goal === "tutor"
          : b.goal === "learn",
    ),
    Math.max(0, 1 - Math.abs(Number(a.hours) - Number(b.hours)) / 10),
  ];
}
function ranges(slots: string[]) {
  return days.flatMap((d) => {
    const ns = [
      ...new Set(
        slots
          .filter((s) => s.startsWith(d + "-"))
          .map((s) => Number(s.split("-")[1])),
      ),
    ].sort((a, b) => a - b);
    const out: string[] = [];
    for (let i = 0; i < ns.length; i++) {
      const start = ns[i];
      while (i + 1 < ns.length && ns[i + 1] === ns[i] + 1) i++;
      out.push(`${d} ${time(start)}–${time(ns[i] + 1)}`);
    }
    return out;
  });
}
export function Buddies({ entries, save }: { entries: Entry[]; save: Save }) {
  const profile = entries.find((r) => r.kind === "profile")?.value || {};
  const [p, setPreferences] = useState<any>(() => ({
    slots: [],
    places: profile.locations || [],
    comfort: profile.comfort || {},
    goal: "similar",
    hours: profile.hours || 5,
    ...entries.find((r) => r.kind === "buddy")?.value,
  }));
  const [step, setStep] = useState(0),
    [peers, setPeers] = useState<any[]>([]),
    [err, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [decisions, setDecisions] = useState<Record<string, string>>({});
  const [tab, setTab] = useState("discover");
  const drag = useRef<boolean | null>(null);
  const update = (k: string, v: any) =>
    setPreferences((x: any) => ({ ...x, [k]: v }));
  const cell = (k: string, v: boolean) =>
    setPreferences((x: any) => ({
      ...x,
      slots: v
        ? [...new Set([...x.slots, k])]
        : x.slots.filter((s: string) => s !== k),
    }));
  useEffect(() => {
    const up = () => (drag.current = null);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("blur", up);
    return () => {
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("blur", up);
    };
  }, []);
  async function load() {
    setBusy(true);
    setError("");
    try {
      await save("buddy", "preferences", p);
      setPeers(await api("peers"));
      setStep(3);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }
  const ranked = peers
    .map((x) => {
      const factors = parts(p, x.preferences);
      return {
        ...x,
        factors,
        score: Math.round(
          100 *
            factors.reduce(
              (s, v, i) => s + v * [0.4, 0.15, 0.25, 0.1, 0.1][i],
              0,
            ),
        ),
      };
    })
    .sort((a, b) => b.score - a.score);
  const candidate = ranked.find(
    (x) =>
      !(
        decisions[x.id] ||
        x.outgoing ||
        entries.find((r) => r.kind === "swipe" && r.key === String(x.id))?.value
      ),
  );
  async function swipe(v: string) {
    if (!candidate) return;
    setBusy(true);
    setError("");
    try {
      if (!candidate.demo) {
        await save("swipe", String(candidate.id), v);
        setPeers(await api("peers"));
      }
      setDecisions((old) => ({ ...old, [candidate.id]: v }));
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }
  const matches = ranked.filter((x) => x.mutual || x.contact);
  const group = ranked.filter((x) => !x.demo && x.score > 0).slice(0, 3),
    common = p.slots.filter((s: string) =>
      group.every((x) => x.preferences.slots?.includes(s)),
    );
  return (
    <section className="bb-panel bw">
      <h1>Find your Buddy</h1>
      <nav className="bw-steps">
        {[
          "Availability",
          "Study preferences",
          "Concept familiarity",
          "Discover",
        ].map((s, i) => (
          <button
            key={s}
            disabled={i > step}
            className={i === step ? "chosen" : ""}
            onClick={() => setStep(i)}
          >
            {i + 1}. {s}
          </button>
        ))}
      </nav>
      {step === 0 ? (
        <>
          <h2>When are you available?</h2>
          <p>Click or drag to select half-hour study times.</p>
          <div className="bb-availability bw-calendar">
            <div />
            {days.map((d) => (
              <b key={d}>{d}</b>
            ))}
            {Array.from({ length: 30 }, (_, i) => (
              <div className="bb-slotrow" key={i}>
                <small>{time(i)}</small>
                {days.map((d) => {
                  const k = d + "-" + i;
                  return (
                    <button
                      type="button"
                      aria-label={`${d} ${time(i)}`}
                      aria-pressed={p.slots.includes(k)}
                      key={k}
                      className={p.slots.includes(k) ? "chosen" : ""}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        drag.current = !p.slots.includes(k);
                        cell(k, drag.current);
                      }}
                      onPointerEnter={() => {
                        if (drag.current !== null) cell(k, drag.current);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          cell(k, !p.slots.includes(k));
                        }
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          <div className="bw-footer">
            <span>{p.slots.length / 2} hours available weekly</span>
            <button onClick={() => update("slots", [])}>Clear all</button>
          </div>
        </>
      ) : step === 1 ? (
        <>
          <h2>Study preferences</h2>
          <label className="bw-consent">
            <input
              type="checkbox"
              checked={!!p.shareEmail}
              onChange={(e) => update("shareEmail", e.target.checked)}
            />{" "}
            Share my university email with mutual buddies
          </label>
          <h3>Preferred locations</h3>
          <div className="bw-chips">
            {places.map((l) => (
              <button
                key={l}
                className={p.places.includes(l) ? "chosen" : ""}
                aria-pressed={p.places.includes(l)}
                onClick={() =>
                  update(
                    "places",
                    p.places.includes(l)
                      ? p.places.filter((x: string) => x !== l)
                      : [...p.places, l],
                  )
                }
              >
                {l}
              </button>
            ))}
          </div>
          <h3>Study partner preference</h3>
          <div className="bw-goals">
            {Object.entries(goals).map(([k, v]) => (
              <label key={k}>
                <input
                  type="radio"
                  name="goal"
                  checked={p.goal === k}
                  onChange={() => update("goal", k)}
                />
                {v}
              </label>
            ))}
          </div>
          <h3>Weekly commitment · {p.hours} hours</h3>
          <input
            type="range"
            min="1"
            max="20"
            value={p.hours}
            onChange={(e) => update("hours", Number(e.target.value))}
          />
        </>
      ) : step === 2 ? (
        <>
          <h2>Concept familiarity</h2>
          <div className="bw-ratings">
            {familiarityGroups.map((g, i) => {
              const v = Number(p.comfort[g.legacy[0]] || 3);
              return (
                <div className="bw-rating" key={i}>
                  <strong>{g.title}</strong>
                  <small>
                    {
                      [
                        "Very unfamiliar",
                        "Somewhat unfamiliar",
                        "Getting there",
                        "Comfortable",
                        "Very confident",
                      ][v - 1]
                    }
                  </small>
                  <input
                    aria-label={g.title}
                    type="range"
                    min="1"
                    max="5"
                    value={v}
                    onChange={(e) =>
                      update("comfort", {
                        ...p.comfort,
                        ...Object.fromEntries(
                          g.legacy.map((k) => [k, Number(e.target.value)]),
                        ),
                      })
                    }
                  />
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <nav className="bw-steps bw-match-tabs">
            {["discover", "buddies", "groups"].map((t, i) => (
              <button
                key={t}
                className={tab === t ? "chosen" : ""}
                onClick={() => setTab(t)}
              >
                {
                  [
                    "Discover",
                    "My buddies (" + matches.length + ")",
                    "Study groups",
                  ][i]
                }
              </button>
            ))}
          </nav>
          {tab === "discover" && (
            <>
              <h2>Discover classmates</h2>
              {candidate ? (
                <div className="bw-match">
                  <div className="bw-avatar">
                    {candidate.name
                      .split(" ")
                      .map((n: string) => n[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                  <h2>{candidate.name}</h2>
                  {candidate.name.startsWith("[Demo]") && (
                    <small>Fictional test student</small>
                  )}
                  <h2>{candidate.score}% compatibility</h2>
                  <p>
                    {goals[candidate.preferences.goal]} ·{" "}
                    {candidate.preferences.hours} hours/week
                  </p>
                  {candidate.factors.map((v: number, i: number) => (
                    <div className="bw-factor" key={i}>
                      <span>
                        {
                          [
                            "Availability",
                            "Location",
                            "Concept comfort",
                            "Study goal",
                            "Commitment",
                          ][i]
                        }
                      </span>
                      <progress max={1} value={v} />
                      <span>{Math.round(v * 100)}%</span>
                    </div>
                  ))}
                  <p>
                    Shared locations:{" "}
                    {candidate.preferences.places
                      .filter((x: string) => p.places.includes(x))
                      .join(", ") || "None"}
                  </p>
                  <div className="bw-overlap">
                    {days.map((d) => (
                      <div key={d}>
                        <small>{d}</small>
                        {Array.from({ length: 30 }, (_, i) => {
                          const k = d + "-" + i;
                          return (
                            <i
                              key={k}
                              title={`${d} ${time(i)}`}
                              className={
                                p.slots.includes(k) &&
                                candidate.preferences.slots.includes(k)
                                  ? "both"
                                  : ""
                              }
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                  <small>Green = shared availability</small>
                  <div className="bw-footer">
                    <button disabled={busy} onClick={() => void swipe("no")}>
                      Pass
                    </button>
                    <button
                      disabled={busy}
                      className="primary"
                      onClick={() => void swipe("yes")}
                    >
                      Connect
                    </button>
                  </div>
                </div>
              ) : (
                <p>No new profiles.</p>
              )}
            </>
          )}
          {tab === "buddies" && (
            <>
              <h2>Your study buddies</h2>
              {!matches.length && <p>No mutual matches yet.</p>}
              <div className="bw-match-grid">
                {matches.map((x) => {
                  const shared = p.slots.filter((k: string) =>
                    x.preferences.slots.includes(k),
                  );
                  const demo = x.name.startsWith("[Demo]");
                  return (
                    <article className="bw-match-card" key={x.id}>
                      <div className="bw-avatar">
                        {x.name
                          .replace("[Demo] ", "")
                          .split(" ")
                          .map((n: string) => n[0])
                          .slice(0, 2)
                          .join("")}
                      </div>
                      <h3>{x.name}</h3>
                      <strong>{x.score}% compatibility · Mutual match</strong>
                      <progress max={100} value={x.score} />
                      <p>{shared.length / 2} hours shared weekly</p>
                      <p>
                        {x.preferences.places
                          .filter((l: string) => p.places.includes(l))
                          .join(", ") || "No shared location"}
                      </p>
                      {demo ? (
                        <p>
                          Demo contact: demo-buddy@example.com (illustrative
                          only)
                        </p>
                      ) : x.contact ? (
                        <>
                          <p>{x.contact}</p>
                          <a className="bw-email" href={"mailto:" + x.contact}>
                            Email buddy
                          </a>
                        </>
                      ) : (
                        <p>Email sharing not enabled.</p>
                      )}
                      <details>
                        <summary>View availability</summary>
                        {ranges(shared).map((r) => (
                          <p key={r}>{r}</p>
                        ))}
                      </details>
                    </article>
                  );
                })}
              </div>
            </>
          )}
          {tab === "groups" && (
            <>
              <h2>Recommended study group</h2>
              {group.length >= 2 ? (
                <article className="bw-match-card">
                  <h3>{group.map((x) => x.name).join(", ")}</h3>
                  <p>Common availability</p>
                  {ranges(common).length ? (
                    ranges(common).map((r) => (
                      <div className="bw-time" key={r}>
                        {r}
                      </div>
                    ))
                  ) : (
                    <p>No common time for everyone.</p>
                  )}
                  <p>
                    Shared locations:{" "}
                    {p.places
                      .filter((l: string) =>
                        group.every((x) => x.preferences.places.includes(l)),
                      )
                      .join(", ") || "None"}
                  </p>
                </article>
              ) : (
                <p>Not enough profiles for a group.</p>
              )}
            </>
          )}
        </>
      )}
      {err && <p role="alert">{err}</p>}
      <div className="bw-footer">
        {step > 0 && (
          <button onClick={() => setStep(step === 3 ? 0 : step - 1)}>
            {step === 3 ? "Edit preferences" : "Back"}
          </button>
        )}
        <span />
        {step < 3 && (
          <button
            className="primary"
            disabled={busy}
            onClick={() => (step === 2 ? void load() : setStep(step + 1))}
          >
            {step === 2 ? "Save preferences & discover" : "Continue"}
          </button>
        )}
      </div>
    </section>
  );
}

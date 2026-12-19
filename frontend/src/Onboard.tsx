import { useState } from "react";
import { api, Save } from "./platformApi";
import { familiarityGroups } from "./curriculum";
import "./onboard.css";
export const passwordChecks = (p: string) => [
  p.length >= 12 && p.length <= 128,
  /[A-Z]/.test(p),
  /[a-z]/.test(p),
  /[0-9]/.test(p),
  /[^A-Za-z0-9\s]/.test(p),
];
export function PasswordRules({ value }: { value: string }) {
  const checks = passwordChecks(value);
  return (
    <div className="ob-rules">
      <div className="ob-meter">
        {checks.map((ok, i) => (
          <span key={i} style={{ background: ok ? "#547D68" : "#D6D3C5" }} />
        ))}
      </div>
      {[
        "12–128 characters",
        "Uppercase letter",
        "Lowercase letter",
        "Number",
        "Special character",
      ].map((s, i) => (
        <div key={s}>
          {checks[i] ? "✓" : "○"} {s}
        </div>
      ))}
    </div>
  );
}
export function ResetPassword({
  done,
  logout,
}: {
  done: () => void;
  logout: () => Promise<void>;
}) {
  const [old, setCurrentPassword] = useState(""),
    [p, setNewPassword] = useState(""),
    [c, setConfirmPassword] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <main className="ob-shell">
      <header>BitBuddy</header>
      <form
        className="ob-content ob-reset"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            await api("password", { current: old, password: p });
            done();
          } catch (e) {
            setError(String(e));
          } finally {
            setBusy(false);
          }
        }}
      >
        <h1>Update your password</h1>
        <p>
          Your existing password does not meet the new security requirements.
        </p>
        <label>
          Current password
          <input
            required
            type="password"
            value={old}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </label>
        <label>
          New password
          <input
            required
            type="password"
            value={p}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </label>
        <PasswordRules value={p} />
        <label>
          Confirm password
          <input
            required
            type="password"
            value={c}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </label>
        <button
          className="ob-primary"
          disabled={busy || !passwordChecks(p).every(Boolean) || p !== c}
        >
          Update password
        </button>
        <button type="button" onClick={() => void logout()}>
          Return to login
        </button>
        <p role="alert">{error}</p>
      </form>
    </main>
  );
}
const sections = [
  "About you",
  "Academic schedule",
  "Programming experience",
  "Concept comfort",
  "Learning preferences",
];
export function Onboard({
  save,
  done,
  logout,
  initial,
}: {
  save: Save;
  done: () => void;
  logout: () => Promise<void>;
  initial?: any;
}) {
  const [step, setStep] = useState(0),
    [topic, setTopic] = useState(0),
    [dark, setDark] = useState(localStorage.getItem("bb-dark") === "true"),
    [p, setProfile] = useState<any>({
      name: "",
      preferred: "",
      major: "",
      year: "",
      semester: "",
      gradYear: "",
      credits: "15",
      hours: 5,
      lab: "",
      mp: "",
      experience: "",
      languages: [],
      goals: [],
      methods: [],
      partners: "",
      locations: [],
      ...initial,
      comfort: initial?.groupComfort || {},
    }),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const field = (k: string, v: any) =>
    setProfile((old: any) => ({ ...old, [k]: v }));
  const select = (k: string, label: string, opts: string[]) => (
    <label>
      {label}
      <select required value={p[k]} onChange={(e) => field(k, e.target.value)}>
        <option value="">Select…</option>
        {opts.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
  const input = (k: string, label: string, required = true) => (
    <label>
      {label}
      <input
        required={required}
        value={p[k]}
        onChange={(e) => field(k, e.target.value)}
      />
    </label>
  );
  const chips = (k: string, label: string, opts: string[]) => (
    <fieldset>
      <legend>{label}</legend>
      <div className="ob-chips">
        {opts.map((x) => (
          <button
            type="button"
            key={x}
            aria-pressed={p[k].includes(x)}
            onClick={() =>
              field(
                k,
                p[k].includes(x)
                  ? p[k].filter((v: string) => v !== x)
                  : [...p[k], x],
              )
            }
          >
            {x}
          </button>
        ))}
      </div>
    </fieldset>
  );
  const exit = async () => {
    if (
      window.confirm(
        "Return to login? Your account is kept, but profile setup will restart.",
      )
    )
      try {
        await logout();
      } catch (e) {
        setError(String(e));
      }
  };
  const nextTopic = (v: number) => {
    field("comfort", { ...p.comfort, [topic]: v });
    if (topic < familiarityGroups.length - 1) setTopic(topic + 1);
    else setStep(4);
  };
  return (
    <main className={"ob-shell " + (dark ? "ob-dark" : "")}>
      <header>
        <strong>BitBuddy</strong>
        <span>Student onboarding</span>
        <button
          onClick={() => {
            setDark(!dark);
            localStorage.setItem("bb-dark", String(!dark));
          }}
          aria-label="Toggle theme"
        >
          {dark ? "☀" : "☾"}
        </button>
      </header>
      <div className="ob-layout">
        <aside>
          <svg viewBox="0 0 100 100" width="85" aria-label="Circuit ladybug">
            <g
              stroke="currentColor"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            >
              <path d="M40 25Q30 5 22 14M60 25Q70 5 78 14M27 40L12 30M23 55H9M27 70L13 83M73 40L88 30M77 55H91M73 70L87 83" />
            </g>
            <circle cx="50" cy="28" r="13" fill="currentColor" />
            <ellipse
              cx="50"
              cy="57"
              rx="27"
              ry="32"
              fill="#C8E3D7"
              stroke="#263C34"
              strokeWidth="2"
            />
            <path
              d="M50 26V89M35 40V57H29V72M65 40V57H71V72"
              stroke="#263C34"
              strokeWidth="2.5"
              fill="none"
            />
          </svg>
          <h2>Make BitBuddy yours</h2>
          {sections.map((s, i) => (
            <button
              key={s}
              disabled={i > step}
              className={i === step ? "active" : ""}
              onClick={() => setStep(i)}
            >
              <b>{i < step ? "✓" : i + 1}</b>
              {s}
            </button>
          ))}
          <button className="ob-exit" onClick={() => void exit()}>
            ← Return to login
          </button>
        </aside>
        <section className="ob-content">
          <div className="ob-progress">
            Profile setup · Step {step + 1} of 5 <span>{(step + 1) * 20}%</span>
          </div>
          <progress max={5} value={step + 1} />
          <form
            key={step}
            onSubmit={async (e) => {
              e.preventDefault();
              setError("");
              if (step === 2 && !p.languages.length) {
                setError("Select at least one language or None yet.");
                return;
              }
              if (step === 4) {
                if (
                  !p.goals.length ||
                  !p.methods.length ||
                  !p.locations.length ||
                  Object.keys(p.comfort).length !== familiarityGroups.length
                ) {
                  setError(
                    "Complete all sections and select your preferences.",
                  );
                  return;
                }
                setBusy(true);
                try {
                  await save("profile", "main", {
                    ...p,
                    groupComfort: p.comfort,
                    comfort: Object.fromEntries(
                      familiarityGroups.flatMap((g, i) =>
                        g.legacy.map((k) => [k, p.comfort[i]]),
                      ),
                    ),
                    preferred:
                      p.preferred.trim() || p.name.trim().split(/\s+/)[0],
                    graduation: p.semester + " " + p.gradYear,
                  });
                  done();
                } catch (e) {
                  setError(String(e));
                } finally {
                  setBusy(false);
                }
              } else setStep(step + 1);
            }}
          >
            {step === 0 ? (
              <>
                <h1>Let’s get to know you.</h1>
                <p>Tell us a little about yourself.</p>
                {input("name", "Full name")}
                {input("preferred", "Preferred name (optional)", false)}
                {select("major", "Major", [
                  "Computer Engineering",
                  "Electrical Engineering",
                  "Computer Science",
                  "Other",
                  "Undeclared",
                ])}
                {select("year", "Class year", [
                  "Freshman",
                  "Sophomore",
                  "Junior",
                  "Senior",
                  "Other",
                ])}
                <div className="ob-pair">
                  {select("semester", "Graduation semester", [
                    "Spring",
                    "Summer",
                    "Fall",
                  ])}
                  {select(
                    "gradYear",
                    "Year",
                    Array.from({ length: 8 }, (_, i) => String(2026 + i)),
                  )}
                </div>
              </>
            ) : step === 1 ? (
              <>
                <h1>Your academic schedule</h1>
                <label>
                  Current semester credits
                  <input
                    required
                    type="number"
                    min="0"
                    max="30"
                    value={p.credits}
                    onChange={(e) => field("credits", e.target.value)}
                  />
                </label>
                <label>
                  Weekly ECE 220 study hours: {p.hours}
                  <input
                    type="range"
                    min="0"
                    max="25"
                    value={p.hours}
                    onChange={(e) => field("hours", Number(e.target.value))}
                  />
                </label>
                {select("lab", "Current lab", [
                  "Not started",
                  ...Array.from({ length: 14 }, (_, i) => `Lab ${i + 1}`),
                  "Completed",
                ])}
                {select("mp", "Current MP", [
                  "Not started",
                  ...Array.from({ length: 12 }, (_, i) => `MP ${i + 1}`),
                  "Completed",
                ])}
              </>
            ) : step === 2 ? (
              <>
                <h1>Your programming background</h1>
                {select("experience", "Previous programming experience", [
                  "Completely new",
                  "Introductory course",
                  "Several courses",
                  "Independent projects",
                  "Extensive experience",
                ])}
                {chips("languages", "Languages you have used", [
                  "LC-3",
                  "C",
                  "C++",
                  "Python",
                  "Java",
                  "JavaScript",
                  "Assembly",
                  "Other",
                  "None yet",
                ])}
              </>
            ) : step === 3 ? (
              <>
                <h1>How comfortable are you?</h1>
                <p>No grades are collected. Rate one concept at a time.</p>
                <div className="ob-concept">
                  <small>
                    Concept {topic + 1} of {familiarityGroups.length} ·{" "}
                    {Object.keys(p.comfort).length} answered
                  </small>
                  <progress max={familiarityGroups.length} value={topic + 1} />
                  <h2>{familiarityGroups[topic].title}</h2>
                  <strong>
                    {p.comfort[topic] === 0
                      ? "Not learned yet"
                      : [
                          "Very unfamiliar",
                          "Somewhat unfamiliar",
                          "Getting there",
                          "Comfortable",
                          "Very confident",
                        ][(p.comfort[topic] || 3) - 1]}
                  </strong>
                  <input
                    aria-label="Concept comfort"
                    type="range"
                    min="1"
                    max="5"
                    value={p.comfort[topic] || 3}
                    onChange={(e) =>
                      field("comfort", {
                        ...p.comfort,
                        [topic]: Number(e.target.value),
                      })
                    }
                  />
                  <div className="ob-pair">
                    <small>Unfamiliar</small>
                    <small>Confident</small>
                  </div>
                  <button type="button" onClick={() => nextTopic(0)}>
                    I haven’t learned this yet
                  </button>
                  <div className="ob-pair">
                    <button
                      type="button"
                      disabled={!topic}
                      onClick={() => setTopic(topic - 1)}
                    >
                      Previous concept
                    </button>
                    <button
                      type="button"
                      className="ob-primary"
                      onClick={() => nextTopic(p.comfort[topic] || 3)}
                    >
                      {topic === familiarityGroups.length - 1
                        ? "Finish assessment"
                        : "Next concept"}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <h1>Make learning work for you.</h1>
                {chips("goals", "Learning goals", [
                  "Build confidence",
                  "Understand concepts",
                  "Improve debugging",
                  "Prepare for exams",
                  "Keep up with class",
                  "Become independent",
                ])}
                {chips("methods", "Preferred study methods", [
                  "Practice problems",
                  "Visual explanations",
                  "Flashcards",
                  "Hands-on coding",
                  "Group discussions",
                ])}
                {select("partners", "Interested in study partners?", [
                  "Yes",
                  "Maybe",
                  "No",
                ])}
                {chips("locations", "Preferred study locations", [
                  "ECEB",
                  "Grainger Library",
                  "Siebel Center",
                  "Online",
                  "Other",
                  "No preference",
                ])}
              </>
            )}
            <p role="alert">{error}</p>
            <div className="ob-nav">
              <button
                type="button"
                onClick={() => (step ? setStep(step - 1) : void exit())}
              >
                ← Back
              </button>
              {step !== 3 && (
                <button className="ob-primary" disabled={busy}>
                  {step === 4 ? "Complete profile" : "Continue →"}
                </button>
              )}
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

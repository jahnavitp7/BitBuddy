import { BugLogo, FeatureIcon } from "./DashboardIcons";
import { lectureDates } from "./curriculum";
import { ResetPassword } from "./Onboard";
import { useEffect, useState } from "react";
import SimulatorWorkspace from "./SimulatorWorkspace";
import { Account, Onboard } from "./Account";
import { LC3Help } from "./LC3Help";
import { Learning } from "./Learning";
import { Buddies } from "./Buddies";
import { Feedback, Talk } from "./Feedback";
import { api, Entry } from "./platformApi";
import { topics } from "./content";
const nav = [
  ["home", "Home", "⌂"],
  ["lc3", "LC-3 Help", "⌘"],
  ["buddy", "Find your Buddy", "◎"],
  ["learn", "Learning Hub", "▤"],
  ["feedback", "Feedback", "▥"],
  ["talk", "BuddyTalk", "◇"],
];
export default function App() {
  const [me, U] = useState<any>(null),
    [loading, L] = useState(true),
    [entries, R] = useState<Entry[]>([]),
    [page, P] = useState("home"),
    [side, S] = useState(true),
    [source, C] = useState<string | undefined>(),
    [word, W] = useState(0x1021),
    [version, V] = useState(0),
    [error, E] = useState(""),
    [admin, A] = useState<any[]>([]),
    [dark, D] = useState(localStorage.getItem("bb-dark") === "true"),
    [menu, M] = useState(false),
    [editing, Edit] = useState(false);
  async function refresh() {
    R(await api("records"));
  }
  async function load() {
    try {
      D(localStorage.getItem("bb-dark") === "true");
      const u = await api("me");
      if (!u.must_change) await refresh();
      U(u);
    } catch {
      U(null);
    } finally {
      L(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  async function save(kind: string, key: string, value: any) {
    await api("records", { kind, key, value });
    await refresh();
  }
  function go(p: string) {
    P(p);
    if (p !== "home")
      void save("activity", p, { page: p }).catch((e) => E(String(e)));
  }
  function launch(s: string) {
    C(s);
    V((v) => v + 1);
    go("lc3");
  }
  const profile = entries.find((r) => r.kind === "profile" && r.key === "main");
  if (loading) return <p>Loading BitBuddy…</p>;
  if (!me) return <Account done={() => void load()} />;
  const logout = async () => {
    await api("logout", {});
    U(null);
    R([]);
    P("home");
  };
  if (me.must_change)
    return <ResetPassword done={() => void load()} logout={logout} />;
  if (!profile && me.role !== "admin")
    return (
      <Onboard
        save={save}
        done={() => {
          D(localStorage.getItem("bb-dark") === "true");
          P("home");
        }}
        logout={logout}
      />
    );
  if (editing)
    return (
      <Onboard
        save={save}
        done={() => {
          Edit(false);
          D(localStorage.getItem("bb-dark") === "true");
          P("home");
        }}
        logout={async () => {
          Edit(false);
          await logout();
        }}
        initial={profile?.value}
      />
    );
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const today = ["year", "month", "day"]
    .map((k) => parts.find((p) => p.type === k)?.value)
    .join("-");
  const elapsed = lectureDates.filter((d) => d <= today).length;
  const percent = Math.round((elapsed / lectureDates.length) * 100);
  const name = profile?.value.preferred || profile?.value.name || me.name;
  return (
    <div className={"bb-shell dash-shell " + (dark ? "dash-dark" : "")}>
      <header className="bb-header">
        <button
          aria-label="Toggle sidebar"
          aria-expanded={side}
          onClick={() => S(!side)}
        >
          ☰
        </button>
        <button className="bb-brand" onClick={() => go("home")}>
          <BugLogo />
          BitBuddy
        </button>
        <span className="bb-spacer" />
        <button
          aria-label="Toggle dark mode"
          onClick={() => {
            D(!dark);
            localStorage.setItem("bb-dark", String(!dark));
          }}
        >
          {dark ? "☀" : "☾"}
        </button>
        <div className="dash-profile">
          <button aria-expanded={menu} onClick={() => M(!menu)}>
            <span className="dash-avatar">
              {name?.[0]?.toUpperCase() || "?"}
            </span>{" "}
            ▾
          </button>
          {menu && (
            <div className="dash-menu">
              <button
                onClick={() => {
                  M(false);
                  P("settings");
                }}
              >
                Settings
              </button>
              <button
                onClick={() => {
                  M(false);
                  void logout();
                }}
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </header>
      <div className="bb-layout">
        <aside className={"bb-sidebar " + (!side ? "dash-collapsed" : "")}>
          {nav.map(([k, n]) => (
            <button
              key={k}
              title={n}
              aria-label={n}
              className={page === k ? "chosen" : ""}
              onClick={() => go(k)}
            >
              <FeatureIcon name={k} />
              {side && <span>{n}</span>}
            </button>
          ))}
          {me.role === "admin" && (
            <button
              title="Instructor view"
              onClick={async () => {
                A(await api("admin"));
                P("admin");
              }}
            >
              {side ? "Instructor view" : "⚙"}
            </button>
          )}
        </aside>
        <main className="bb-main min-w-0 flex-1">
          {error && <p role="status">{error}</p>}
          {page === "home" && (
            <>
              <h1 className="dash-welcome">Welcome back, {name}!</h1>
              <section className="bb-panel dash-progress">
                <div>
                  <h3>Course progress</h3>
                  <strong>{percent}%</strong>
                </div>
                <progress max={27} value={elapsed} />
                <div>
                  <small>{elapsed} of 27 lectures elapsed</small>
                  <small>Fall 2026</small>
                </div>
              </section>
              <div className="dash-tiles">
                {nav.slice(1).map(([k, n]) => (
                  <button key={k} onClick={() => go(k)}>
                    <span className="dash-icon">
                      <FeatureIcon name={k} />
                    </span>
                    <strong>{n}</strong>
                  </button>
                ))}
              </div>
            </>
          )}
          {page === "settings" && (
            <section className="bb-panel">
              <h1>Settings</h1>
              <p>{name}</p>
              <button
                onClick={() => {
                  D(!dark);
                  localStorage.setItem("bb-dark", String(!dark));
                }}
              >
                Switch to {dark ? "light" : "dark"} mode
              </button>
              {me.role !== "admin" && (
                <button onClick={() => Edit(true)}>
                  Edit learning profile
                </button>
              )}
              <button onClick={() => go("home")}>Back to home</button>
            </section>
          )}
          {page === "lc3" && (
            <LC3Help
              version={version}
              source={source}
              word={word}
              onTrace={W}
              programs={entries
                .filter((r) => r.kind === "program")
                .map((r) => ({ name: r.key, source: r.value }))}
              onLoad={launch}
              onSave={(s) => {
                const name = prompt("Program name", "My program");
                if (name)
                  void save("program", name, s).catch((e) => E(String(e)));
              }}
            />
          )}
          {page === "learn" && (
            <Learning entries={entries} save={save} launch={launch} />
          )}
          {page === "buddy" && <Buddies entries={entries} save={save} />}
          {page === "feedback" && (
            <Feedback
              entries={entries}
              save={save}
              open={(n, mode) => {
                sessionStorage.setItem(
                  "bb-learning-target",
                  JSON.stringify({ n, mode }),
                );
                go("learn");
              }}
            />
          )}
          {page === "talk" && <Talk entries={entries} save={save} />}
          {page === "admin" && (
            <section className="bb-panel">
              <h1>Instructor dashboard</h1>
              <p>Registered accounts</p>
              {admin.map((a) => (
                <p key={a.netid}>
                  {a.name} · {a.netid} · {a.role}
                </p>
              ))}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

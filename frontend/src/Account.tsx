import { useState, useRef, useEffect } from "react";
import { api, extract, Save } from "./platformApi";
import { PasswordRules, passwordChecks } from "./Onboard";
export { Onboard } from "./Onboard";
import "./account.css";
export function Account({ done }: { done: () => void }) {
  const [step, setStep] = useState<
    "login" | "choose" | "camera" | "verify" | "register"
  >("login");
  const [netid, setNetid] = useState(""),
    [uin, setUin] = useState(""),
    [password, setPassword] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [ready, setReady] = useState(false);
  const [dark, setDark] = useState(localStorage.getItem("bb-dark") === "true"),
    [admin, setAdmin] = useState(false),
    [show, setShow] = useState(false),
    [animate, setAnimate] = useState(true),
    [remember, setRemember] = useState(false),
    [confirm, setConfirm] = useState("");
  const video = useRef<HTMLVideoElement>(null),
    stream = useRef<MediaStream | null>(null);
  const stop = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  };
  useEffect(
    () => () => {
      stream.current?.getTracks().forEach((t) => t.stop());
    },
    [],
  );
  useEffect(() => {
    if (step === "camera" && video.current && stream.current)
      video.current.srcObject = stream.current;
  }, [step]);
  function go(next: typeof step) {
    stop();
    setError("");
    setReady(false);
    setPassword("");
    setStep(next);
  }
  async function camera() {
    setError("");
    setBusy(true);
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      setStep("camera");
    } catch {
      setError(
        "Camera unavailable or permission denied. You can enter your information manually.",
      );
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (step !== "camera" || !ready || busy) return;
    const t = setTimeout(() => void capture(), 3500);
    return () => clearTimeout(t);
  }, [step, ready, busy]);
  async function capture() {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    setBusy(true);
    setError("");
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")?.drawImage(v, 0, 0);
    try {
      const b = await new Promise<Blob | null>((resolve) =>
        c.toBlob(resolve, "image/jpeg", 0.9),
      );
      if (!b) throw Error("Could not capture image");
      const d = await extract("card", b);
      if (!d.uin) {
        setError("No UIN detected. Try again or enter manually.");
        return;
      }
      setUin(d.uin);
      go("verify");
      setError(
        d.uin
          ? "UIN extracted. Please confirm it before continuing."
          : "No UIN detected. Please enter it manually.",
      );
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (step === "verify") {
        await api("verify", { netid, uin });
        setStep("register");
        return;
      }
      if (step === "register" && !passwordChecks(password).every(Boolean))
        throw Error("Meet all password requirements");
      if (step === "register" && password !== confirm)
        throw Error("Passwords do not match");
      await api(step === "login" ? "login" : "register", {
        netid,
        uin,
        password,
        remember,
        role: admin ? "admin" : "student",
      });
      done();
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className={"bb-auth bb-auth-new " + (dark ? "forest-dark" : "")}>
      <header className="forest-header">
        <strong>BitBuddy</strong>
        <div>
          <button
            disabled={busy}
            onClick={() => {
              setAdmin(!admin);
              go("login");
            }}
          >
            {admin ? "Student login" : "Instructor login"}
          </button>
          <button
            onClick={() => {
              setDark(!dark);
              localStorage.setItem("bb-dark", String(!dark));
            }}
            aria-label="Toggle dark mode"
          >
            {dark ? "☀" : "☾"}
          </button>
        </div>
      </header>
      <div className="bb-auth-layout grid gap-8 md:grid-cols-2">
        <section className="bb-auth-identity">
          <button
            className={"bug " + (animate ? "moving" : "")}
            onClick={() => setAnimate(!animate)}
            title="Preview wing animation"
          >
            <svg viewBox="0 0 120 120" aria-label="Circuit ladybug">
              <g
                stroke="var(--bug-line)"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              >
                <path d="M48 28Q36 8 29 14M72 28Q84 8 91 14M32 47L15 36M28 63H10M33 80L17 94M88 47L105 36M92 63H110M87 80L103 94" />
              </g>
              <ellipse cx="60" cy="34" rx="17" ry="15" fill="var(--bug-line)" />
              <ellipse cx="60" cy="69" rx="27" ry="38" fill="var(--bug-body)" />
              {["left", "right"].map((side, i) => (
                <g key={side} className={"wing " + side}>
                  <g transform={i ? "translate(120 0) scale(-1 1)" : undefined}>
                    <path
                      d="M59 34C18 31 17 101 59 108Z"
                      fill="#C8E3D7"
                      stroke="var(--bug-line)"
                      strokeWidth="2.5"
                    />
                    <g
                      stroke="#263C34"
                      strokeWidth="2.5"
                      fill="none"
                      strokeLinecap="round"
                    >
                      <path d="M48 49V65H35V88M49 79V95" />
                      <circle cx="48" cy="49" r="3" />
                      <circle cx="35" cy="88" r="3" />
                      <circle cx="49" cy="95" r="3" />
                    </g>
                  </g>
                </g>
              ))}
            </svg>
          </button>
          <h1>BitBuddy</h1>
          <p>ECE 220 Companion</p>
        </section>
        <section key={step} className="bb-panel bb-auth-card forest-slide">
          {step !== "login" && (
            <ol className="forest-steps">
              {["Method", "Verification", "Account", "Profile"].map((x, i) => (
                <li
                  key={x}
                  className={
                    i <= (step === "choose" ? 0 : step === "register" ? 2 : 1)
                      ? "active"
                      : ""
                  }
                >
                  <span>{i + 1}</span>
                  {x}
                </li>
              ))}
            </ol>
          )}
          <h2>
            {step === "login"
              ? admin
                ? "Instructor login"
                : "Welcome back!"
              : step === "choose"
                ? "Create your account"
                : step === "camera"
                  ? "Scan your i-Card"
                  : step === "verify"
                    ? "Verify your enrollment"
                    : "Create your account"}
          </h2>
          {step === "choose" ? (
            <>
              <p>Choose how to enter your enrollment information.</p>
              <div className="bb-auth-options">
                <button disabled={busy} onClick={() => void camera()}>
                  <strong>Scan your i-Card</strong>
                  <small>Use your camera to extract your UIN</small>
                </button>
                <button disabled={busy} onClick={() => go("verify")}>
                  <strong>Enter manually</strong>
                  <small>Enter your NetID and UIN</small>
                </button>
              </div>
              <p className="bb-auth-note">
                Scanning extracts your UIN but does not verify card ownership.
              </p>
              <button disabled={busy} onClick={() => go("login")}>
                Back to login
              </button>
            </>
          ) : step === "camera" ? (
            <>
              <p>
                Hold the card steady with the UIN visible. Automatic scanning
                begins after the camera stabilizes.
              </p>
              <video
                ref={video}
                autoPlay
                muted
                playsInline
                onLoadedMetadata={() => setReady(true)}
              />
              <div className="bb-auth-actions">
                <button
                  className="primary"
                  disabled={!ready || busy}
                  onClick={() => void capture()}
                >
                  {busy ? "Scanning…" : "Capture and scan"}
                </button>
                <button disabled={busy} onClick={() => go("verify")}>
                  Enter manually
                </button>
              </div>
              <button disabled={busy} onClick={() => go("choose")}>
                Back
              </button>
            </>
          ) : (
            <form onSubmit={submit}>
              <label htmlFor="bb-netid">
                <span>NetID</span>
                <input
                  id="bb-netid"
                  required
                  value={netid}
                  onChange={(e) => setNetid(e.target.value)}
                  autoComplete="username"
                  placeholder="Enter NetID"
                />
              </label>
              {step === "verify" && (
                <label htmlFor="bb-uin">
                  <span>UIN</span>
                  <input
                    id="bb-uin"
                    required
                    value={uin}
                    onChange={(e) => setUin(e.target.value)}
                    pattern="[0-9]{9}"
                    inputMode="numeric"
                    placeholder="9-digit UIN"
                  />
                </label>
              )}
              {step !== "verify" && (
                <>
                  <div className="forest-password-row">
                    <label htmlFor="bb-password">Password</label>
                    <div className="forest-password-field">
                      <input
                        id="bb-password"
                        required
                        type={show ? "text" : "password"}
                        minLength={step === "register" ? 12 : undefined}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete={
                          step === "register"
                            ? "new-password"
                            : "current-password"
                        }
                        placeholder="Enter password"
                      />
                      <button
                        className="forest-eye"
                        type="button"
                        onClick={() => setShow(!show)}
                        aria-label={show ? "Hide password" : "Show password"}
                        aria-pressed={show}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          width="20"
                          height="20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                          {show && <path d="M3 3l18 18" />}
                        </svg>
                      </button>
                    </div>
                  </div>
                  {step === "register" && <PasswordRules value={password} />}
                  {step === "register" && (
                    <label>
                      <span>Confirm</span>
                      <input
                        required
                        type={show ? "text" : "password"}
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        autoComplete="new-password"
                      />
                    </label>
                  )}
                  {step === "login" && (
                    <div className="forest-extras">
                      <label className="remember-row" htmlFor="remember">
                        <input
                          id="remember"
                          type="checkbox"
                          checked={remember}
                          onChange={(e) => setRemember(e.target.checked)}
                        />
                        <span>Remember me</span>
                      </label>
                      <button
                        className="forest-forgot"
                        type="button"
                        onClick={() =>
                          setError(
                            "Contact your administrator for password recovery.",
                          )
                        }
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}
                </>
              )}
              <div className="bb-auth-actions">
                <button className="primary" disabled={busy} type="submit">
                  {busy
                    ? "Please wait…"
                    : step === "login"
                      ? "Log in"
                      : step === "verify"
                        ? "Continue"
                        : "Create account"}
                </button>
                {!admin && (
                  <button
                    disabled={busy}
                    type="button"
                    onClick={() =>
                      go(
                        step === "login"
                          ? "choose"
                          : step === "register"
                            ? "verify"
                            : "choose",
                      )
                    }
                  >
                    {step === "login" ? "New student" : "Back"}
                  </button>
                )}
              </div>
            </form>
          )}
          {error && (
            <p role="status" className="bb-auth-message">
              {error}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

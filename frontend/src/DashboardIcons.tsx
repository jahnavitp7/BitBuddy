const paths: Record<string, string> = {
  home: "M3 10L12 3l9 7v11h-6v-7H9v7H3z",
  lc3: "M4 5h16v14H4z M7 9l4 3-4 3 M13 15h4",
  buddy:
    "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 4a4 4 0 0 1 0 7 M20 21v-2a4 4 0 0 0-3-4",
  learn: "M4 4h4v16H4z M10 4h4v16h-4z M16 5l3-1 4 15-3 1z",
  feedback:
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10 M12 11v2",
  talk: "M3 4h14v11H8l-5 4z M19 8h2v13l-5-4h-4",
};
export function FeatureIcon({ name }: { name: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function BugLogo() {
  return (
    <span className="dash-bug moving">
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
    </span>
  );
}

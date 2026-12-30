import "./divider.css";

function LeftLine() {
  return <span className="divider-line" />;
}

function RightLine() {
  return <span className="divider-line divider-line-right" />;
}

function DividerImage() {
  return (
    <svg className="divider-image" viewBox="-16 -16 32 32" fill="currentColor" focusable="false">
      <circle r="1.6" />
      {[0, 180].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path d="M0-14C-0.9-11.6-1.65-9-1.65-6.8S-1.15-3.2 0-2.8C1.15-3.2 1.65-4.6 1.65-6.8S0.9-11.6 0-14Z" />
          <path d="M-12 0L-13.2-1.25C-14.2-2.1-15.15-1.25-14.55 0C-15.15 1.25-14.2 2.1-13.2 1.25Z" />
          {[1, -1].map((side) => (
            <g key={side} transform={`scale(1 ${side})`}>
              <path d="M-2.3-1.55C-3.8-2.3-5.9-4.1-5.7-5C-5.4-5.6-3.2-3.65-2.3-1.55Z" />
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="0.85"
                strokeLinecap="round"
                d="M-3.85-0.7C-5.2-0.6-7.1-0.65-8.5-1
                   C-11.7-1.8-13.65-3.8-13.65-6.7
                   C-13.65-9.8-11.65-11.65-9-11.65
                   C-6.85-11.65-5.45-10.75-5.45-8.75
                   C-5.45-7.2-6.35-6.45-7.55-6.45
                   C-8.65-6.45-9.25-7.1-8.8-8.2"
              />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

export function Divider() {
  return (
    <div className="divider" aria-hidden="true">
      <LeftLine />
      <DividerImage />
      <RightLine />
    </div>
  );
}

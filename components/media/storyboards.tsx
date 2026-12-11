import type { SampleFrame } from "@/config/sample";

const alt: Record<SampleFrame, string> = {
  wide: "Original storyboard. A brick station at midnight, a round clock at twelve, and one platform lamp.",
  entrance: "Original storyboard. Locked double doors, a paper notice reading closed, and the same midnight clock.",
  board: "Original storyboard. A dark departure board listing fictional towns, all marked cancelled.",
};

export function Storyboard({ frame }: { frame: SampleFrame }) {
  return (
    <svg viewBox="0 0 1600 900" role="img" aria-label={alt[frame]} className="h-full w-full">
      <title>{alt[frame]}</title>
      <rect width="1600" height="900" fill="#121318" />
      <rect width="1600" height="430" fill="#181b24" />
      {frame === "wide" ? <Wide /> : null}
      {frame === "entrance" ? <Entrance /> : null}
      {frame === "board" ? <Board /> : null}
      <text x="48" y="64" fill="#A1A1AA" fontFamily="ui-monospace, monospace" fontSize="22">
        STORYBOARD
      </text>
    </svg>
  );
}

function Clock({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#101114" stroke="#A5A3FF" strokeWidth="3" />
      <line x1={cx} y1={cy} x2={cx} y2={cy - r + 10} stroke="#F4F5F8" strokeWidth="3" />
      <line x1={cx} y1={cy} x2={cx + 4} y2={cy} stroke="#F4F5F8" strokeWidth="3" />
    </g>
  );
}

function Wide() {
  return (
    <g>
      <polygon points="160,560 760,360 1400,560" fill="#232733" />
      <rect x="390" y="300" width="820" height="300" fill="#2a2e3a" />
      {Array.from({ length: 8 }).map((_, index) => (
        <line key={index} x1="390" y1={330 + index * 28} x2="1210" y2={330 + index * 28} stroke="#343846" strokeWidth="2" />
      ))}
      <Clock cx={800} cy={400} r={54} />
      <rect x="690" y="470" width="80" height="130" fill="#121318" />
      <rect x="830" y="470" width="80" height="130" fill="#121318" />
      <rect y="600" width="1600" height="18" fill="#3c4150" />
      <rect y="618" width="1600" height="282" fill="#16181f" />
      <line x1="0" y1="760" x2="1600" y2="700" stroke="#30323c" strokeWidth="4" />
      <line x1="0" y1="790" x2="1600" y2="730" stroke="#30323c" strokeWidth="4" />
      <line x1="250" y1="600" x2="250" y2="430" stroke="#8b909e" strokeWidth="4" />
      <circle cx="250" cy="418" r="10" fill="#e4c48a" />
      <ellipse cx="250" cy="448" rx="90" ry="22" fill="#e4c48a" opacity="0.16" />
    </g>
  );
}

function Entrance() {
  return (
    <g>
      <rect x="250" y="150" width="1100" height="620" fill="#232733" />
      <rect x="470" y="230" width="280" height="470" fill="#101114" stroke="#3c4150" strokeWidth="6" />
      <rect x="850" y="230" width="280" height="470" fill="#101114" stroke="#3c4150" strokeWidth="6" />
      <rect x="590" y="430" width="18" height="28" rx="2" fill="#c7ccd6" />
      <path d="M590 430c0-22 36-22 36 0" fill="none" stroke="#c7ccd6" strokeWidth="4" />
      <rect x="980" y="300" width="110" height="150" fill="#e7e1d6" />
      <text x="996" y="350" fill="#17181c" fontFamily="ui-sans-serif, system-ui" fontSize="22">
        CLOSED
      </text>
      <line x1="998" y1="372" x2="1070" y2="372" stroke="#17181c" strokeWidth="2" />
      <line x1="998" y1="392" x2="1060" y2="392" stroke="#17181c" strokeWidth="2" />
      <line x1="998" y1="412" x2="1052" y2="412" stroke="#17181c" strokeWidth="2" />
      <Clock cx={800} cy={120} r={42} />
      <line x1="180" y1="700" x2="180" y2="520" stroke="#8b909e" strokeWidth="4" />
      <circle cx="180" cy="508" r="9" fill="#e4c48a" />
    </g>
  );
}

function Board() {
  return (
    <g>
      <rect x="280" y="170" width="1040" height="560" fill="#1a1d26" stroke="#30323c" strokeWidth="4" />
      <text x="330" y="240" fill="#A5A3FF" fontFamily="ui-monospace, monospace" fontSize="28">
        DEPARTURES
      </text>
      {[
        ["00:12", "North Shed", "Cancelled"],
        ["00:41", "Mill Crossing", "Cancelled"],
        ["01:05", "Harbour End", "Cancelled"],
      ].map(([time, town, state], index) => (
        <g key={town} transform={`translate(330 ${320 + index * 110})`}>
          <text fill="#F4F5F8" fontFamily="ui-monospace, monospace" fontSize="36">
            {time}
          </text>
          <text x="180" fill="#F4F5F8" fontFamily="ui-sans-serif, system-ui" fontSize="36">
            {town}
          </text>
          <text x="620" fill="#A1A1AA" fontFamily="ui-sans-serif, system-ui" fontSize="28">
            {state}
          </text>
        </g>
      ))}
      <Clock cx={1320} cy={120} r={36} />
    </g>
  );
}

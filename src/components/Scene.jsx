function Cloud({ className }) {
  return (
    <svg viewBox="0 0 160 80" className={`cloud ${className}`}>
      <path
        d="M30 70 Q6 70 8 50 Q10 34 28 36 Q32 12 58 14 Q74 0 94 14 Q118 10 122 34 Q150 32 152 52 Q152 70 130 70Z"
        fill="var(--cloud)"
        stroke="var(--ink)"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Cactus({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M-12 0 V-28 H-24 Q-42 -28 -42 -46 V-62 Q-42 -70 -34 -70 Q-26 -70 -26 -62 V-46 H-12 V-88 Q-12 -102 0 -102 Q12 -102 12 -88 V-34 H26 V-52 Q26 -60 34 -60 Q42 -60 42 -52 V-36 Q42 -18 24 -18 H12 V0Z"
        fill="var(--cactus)"
        stroke="var(--ink)"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path
        d="M-3 -84 V-70 M4 -58 V-44 M-4 -32 V-18"
        stroke="var(--ink)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="0" cy="-104" r="7" fill="#ff8fb0" stroke="var(--ink)" strokeWidth="3.5" />
    </g>
  );
}

const STARS = [
  [8, 14], [19, 34], [31, 10], [44, 24], [57, 8], [66, 32], [77, 46], [90, 40], [5, 52], [94, 62],
];

/** Decorative cartoon desert: sunny in light mode, starry in dark mode */
export function Scene({ isDark }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {isDark &&
        STARS.map(([left, top], i) => (
          <svg
            key={i}
            viewBox="0 0 20 20"
            className="absolute"
            style={{ left: `${left}%`, top: `${top}%`, width: i % 3 === 0 ? 16 : 10 }}
          >
            <path d="M10 0 L12.5 7.5 L20 10 L12.5 12.5 L10 20 L7.5 12.5 L0 10 L7.5 7.5Z" fill="#ffe58a" />
          </svg>
        ))}

      <svg viewBox="0 0 120 120" className="absolute top-5 right-6 w-20 md:w-28">
        {isDark ? (
          <path
            d="M74 14 A48 48 0 1 0 106 78 A40 40 0 0 1 74 14Z"
            fill="#ffe58a"
            stroke="var(--ink)"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        ) : (
          <>
            <path
              d="M60 4 L70 20 L87 11 L89 30 L108 32 L100 49 L116 60 L100 71 L108 88 L89 90 L87 109 L70 100 L60 116 L50 100 L33 109 L31 90 L12 88 L20 71 L4 60 L20 49 L12 32 L31 30 L33 11 L50 20Z"
              fill="#ffb02e"
              stroke="var(--ink)"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <circle cx="60" cy="60" r="29" fill="#ffdc4a" stroke="var(--ink)" strokeWidth="4" />
          </>
        )}
      </svg>

      <Cloud className="top-[9%] left-[5%] w-28 md:w-40" />
      <Cloud className="cloud-slow top-[40%] right-[3%] w-20 md:w-28" />

      <svg
        viewBox="0 0 1440 220"
        preserveAspectRatio="xMidYMax slice"
        className="absolute -bottom-1 inset-x-0 w-full h-40 md:h-52"
      >
        <path
          d="M-10 230 V120 Q160 30 360 104 Q560 176 760 92 Q980 8 1180 100 Q1320 156 1450 96 V230Z"
          fill="var(--hill-back)"
          stroke="var(--ink)"
          strokeWidth="4.5"
        />
        <Cactus x={345} y={114} scale={0.7} />
        <Cactus x={1240} y={138} scale={0.95} />
        <path
          d="M-10 230 V176 Q220 118 480 168 Q760 218 1020 160 Q1250 116 1450 174 V230Z"
          fill="var(--ground)"
          stroke="var(--ink)"
          strokeWidth="4.5"
        />
        <Cactus x={200} y={172} scale={1.05} />
      </svg>
    </div>
  );
}

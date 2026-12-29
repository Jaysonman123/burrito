import { useEffect, useRef } from 'react';

const INK = '#2a1a3e';

// How far a pupil can travel inside the eye, in SVG units
const LOOK_X = 5.5;
const LOOK_Y = 7.5;

/** Keep each pupil pointed at the cursor (or the last touch) */
function useCursorEyes(enabled) {
  const left = useRef(null);
  const right = useRef(null);

  useEffect(() => {
    if (!enabled) return;

    const look = (event) => {
      for (const { current: pupil } of [left, right]) {
        const eye = pupil?.previousElementSibling?.getBoundingClientRect();
        if (!eye) continue;
        const dx = event.clientX - (eye.left + eye.width / 2);
        const dy = event.clientY - (eye.top + eye.height / 2);
        const distance = Math.hypot(dx, dy) || 1;
        const reach = Math.min(distance / 60, 1);
        const x = (dx / distance) * reach * LOOK_X;
        const y = (dy / distance) * reach * LOOK_Y;
        pupil.style.transform = `translate(${x}px, ${y}px)`;
      }
    };
    const lookAhead = () => {
      for (const { current: pupil } of [left, right]) {
        if (pupil) pupil.style.transform = '';
      }
    };

    window.addEventListener('pointermove', look);
    window.addEventListener('pointerdown', look);
    document.documentElement.addEventListener('pointerleave', lookAhead);
    return () => {
      window.removeEventListener('pointermove', look);
      window.removeEventListener('pointerdown', look);
      document.documentElement.removeEventListener('pointerleave', lookAhead);
    };
  }, [enabled]);

  return [left, right];
}

function Pupil({ cx, cy, ref }) {
  return (
    <g ref={ref} className="mascot-pupil">
      <circle cx={cx} cy={cy} r="7.5" fill={INK} />
      <circle cx={cx + 3} cy={cy - 3} r="2.5" fill="#fff" />
    </g>
  );
}

function Eyes({ mood, followCursor }) {
  const [left, right] = useCursorEyes(followCursor);

  if (mood === 'oops') {
    return (
      <g stroke={INK} strokeWidth="6" strokeLinecap="round">
        <path d="M70 98 L88 116 M88 98 L70 116" />
        <path d="M112 98 L130 116 M130 98 L112 116" />
      </g>
    );
  }

  // Pupils look up while thinking, straight ahead otherwise
  const pupilY = mood === 'thinking' ? 99 : 106;
  const pupilShift = mood === 'thinking' ? 4 : 0;

  return (
    <g className="mascot-eyes">
      <ellipse cx="80" cy="106" rx="14" ry="17" fill="#fff" stroke={INK} strokeWidth="4" />
      <Pupil ref={left} cx={80 + pupilShift} cy={pupilY} />
      <ellipse cx="120" cy="106" rx="14" ry="17" fill="#fff" stroke={INK} strokeWidth="4" />
      <Pupil ref={right} cx={120 + pupilShift} cy={pupilY} />
    </g>
  );
}

function Mouth({ mood }) {
  if (mood === 'thinking') {
    return <ellipse cx="101" cy="134" rx="6" ry="5" fill={INK} />;
  }
  if (mood === 'oops') {
    return (
      <path
        d="M84 139 Q92 129 100 137 T117 135"
        fill="none"
        stroke={INK}
        strokeWidth="5"
        strokeLinecap="round"
      />
    );
  }
  return (
    <g>
      <path
        d="M82 127 Q100 133 118 127 Q117 149 100 149 Q83 149 82 127Z"
        fill="#7a1f35"
        stroke={INK}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M90 143 Q100 135 110 143 Q106 147 100 147 Q94 147 90 143Z" fill="#ff8a8a" />
    </g>
  );
}

function BurritoBody({ mood, followCursor }) {
  return (
    <>
      {/* Back rim and fillings poking out of the top */}
      <ellipse cx="100" cy="64" rx="52" ry="17" fill="#d99a4e" stroke={INK} strokeWidth="5" />
      <g stroke={INK} strokeWidth="4.5" strokeLinejoin="round">
        <circle cx="122" cy="46" r="17" fill="#ff5f45" />
        <path
          d="M52 66 Q44 50 58 46 Q56 30 72 34 Q80 20 91 32 Q106 28 104 44 Q114 54 102 68 Z"
          fill="#7ccf3f"
        />
        <path d="M94 66 L104 42 L128 62 Z" fill="#ffd23f" />
        <ellipse cx="138" cy="60" rx="11" ry="8" fill="#8c4a35" />
      </g>
      <path d="M66 58 Q72 46 80 44" fill="none" stroke="#4d9a24" strokeWidth="4" strokeLinecap="round" />

      {/* Tortilla */}
      <path
        d="M47 64 Q100 88 153 64 C157 110 154 165 142 196 Q137 211 120 211 H80 Q63 211 58 196 C46 165 43 110 47 64Z"
        fill="#ffdf9e"
        stroke={INK}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path d="M140 76 C144 108 142 134 137 150 L149 150 C153 122 153 96 150 74Z" fill="#f2bd6b" />
      <g fill="#e0a252">
        <ellipse cx="58" cy="88" rx="5" ry="3.5" />
        <ellipse cx="101" cy="90" rx="6" ry="3" />
        <ellipse cx="57" cy="142" rx="4" ry="3" />
      </g>

      {/* Foil wrapper */}
      <path
        d="M49 158 L62 167 L75 155 L88 168 L101 156 L114 168 L127 155 L139 166 L151 157 C149 174 146 186 142 196 Q137 211 120 211 H80 Q63 211 58 196 C54 186 51 174 49 158Z"
        fill="#c9dcec"
        stroke={INK}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="M70 178 L76 198 M92 182 L94 200"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
      />

      <ellipse cx="62" cy="126" rx="8" ry="5.5" fill="#ff9d86" />
      <ellipse cx="138" cy="126" rx="8" ry="5.5" fill="#ff9d86" />
      <Eyes mood={mood} followCursor={followCursor} />
      <Mouth mood={mood} />
    </>
  );
}

/** Full-body mascot. mood: happy | thinking | oops */
export function Mascot({ mood = 'happy', followCursor = false, className = '' }) {
  return (
    <svg viewBox="0 0 200 250" className={`overflow-visible ${className}`} aria-hidden="true">
      <ellipse cx="100" cy="240" rx="58" ry="8" fill={INK} opacity="0.22" />
      <g fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round">
        <path d="M84 208 V230" />
        <path d="M116 208 V230" />
      </g>
      <g fill="#ff5f45" stroke={INK} strokeWidth="4.5">
        <path d="M60 239 Q60 225 78 225 H90 V239Z" strokeLinejoin="round" />
        <path d="M140 239 Q140 225 122 225 H110 V239Z" strokeLinejoin="round" />
      </g>
      <g className="mascot-body">
        <path
          d="M49 134 Q22 138 28 160"
          fill="none"
          stroke={INK}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <circle cx="30" cy="166" r="11" fill="#fff" stroke={INK} strokeWidth="4.5" />
        <g className="mascot-wave">
          <path
            d="M151 134 Q178 126 174 100"
            fill="none"
            stroke={INK}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M164 92 Q158 78 165 76 Q170 75 171 82 Q171 70 177 70 Q183 70 182 82 Q186 74 190 78 Q194 83 187 95 Q182 104 173 103 Q167 101 164 92Z"
            fill="#fff"
            stroke={INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        </g>
        <BurritoBody mood={mood} followCursor={followCursor} />
      </g>
    </svg>
  );
}

/** Close-up of the face, used for avatars and the logo */
export function MascotFace({ mood = 'happy', className = '' }) {
  return (
    <svg
      viewBox="24 10 152 152"
      className={`rounded-full border-[3px] border-[var(--ink)] bg-[#93dcf5] ${className}`}
      aria-hidden="true"
    >
      <BurritoBody mood={mood} />
    </svg>
  );
}

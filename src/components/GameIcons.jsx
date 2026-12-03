// Sequence — ascending bars showing ordered ranking
export function SequenceIcon({ size = 40 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <rect x="3"  y="37" width="9" height="10" rx="2" fill="#ff6b4a" opacity="0.3" />
      <rect x="14" y="28" width="9" height="19" rx="2" fill="#ff6b4a" opacity="0.5" />
      <rect x="25" y="18" width="9" height="29" rx="2" fill="#ff6b4a" opacity="0.75" />
      <rect x="36" y="8"  width="9" height="39" rx="2" fill="#ff6b4a" />
    </svg>
  );
}

// Chain Link — 3×3 dot grid with a highlighted path
export function ChainLinkIcon({ size = 40 }) {
  const grid = [
    [6,6],[24,6],[42,6],
    [6,24],[24,24],[42,24],
    [6,42],[24,42],[42,42],
  ];
  const path = [[6,6],[24,6],[42,6],[42,24],[42,42],[24,42]];
  const inPath = new Set(path.map(([x,y]) => `${x},${y}`));

  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      {path.slice(0, -1).map(([x1,y1], i) => {
        const [x2,y2] = path[i + 1];
        return (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke="#a855f7" strokeWidth="2.5" strokeLinecap="round" />
        );
      })}
      {grid.map(([cx,cy]) => (
        <circle key={`${cx},${cy}`} cx={cx} cy={cy}
          r={inPath.has(`${cx},${cy}`) ? 5 : 3.5}
          fill={inPath.has(`${cx},${cy}`) ? '#a855f7' : '#d1d5db'} />
      ))}
    </svg>
  );
}

// Knot — overhand knot, one continuous rope
export function KnotIcon({ size = 40 }) {
  const C = '#e0932a';
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <defs>
        <mask id="knot-hub-km">
          <rect width="48" height="48" fill="white" />
          <ellipse cx="19" cy="31" rx="5.5" ry="4" fill="black" transform="rotate(35 19 31)" />
        </mask>
      </defs>
      <path
        d="M 11 44 C 12 40 14 36 16 32"
        fill="none" stroke={C} strokeWidth="4.5" strokeLinecap="round"
        mask="url(#knot-hub-km)"
      />
      <path
        d="M 16 32
           C 12 26 8 16 14 8
           C 20 0 32 2 36 10
           C 40 18 38 28 34 32
           C 30 36 24 36 20 32
           C 18 28 20 28 24 32
           C 28 36 34 42 37 44"
        fill="none" stroke={C} strokeWidth="4.5" strokeLinecap="round"
      />
    </svg>
  );
}

// Pathways — two colored dot-pairs connected by right-angle flow lines
export function PathwaysIcon({ size = 40 }) {
  const blue = '#3b82f6';
  const copper = '#d97757';
  const bluePath = [[8, 8], [24, 8], [24, 24], [8, 24]];
  const copperPath = [[40, 8], [40, 24], [40, 40], [24, 40]];

  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      {bluePath.slice(1).map(([x2, y2], i) => {
        const [x1, y1] = bluePath[i];
        return <line key={`b${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={blue} strokeWidth="3" strokeLinecap="round" />;
      })}
      {copperPath.slice(1).map(([x2, y2], i) => {
        const [x1, y1] = copperPath[i];
        return <line key={`c${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={copper} strokeWidth="3" strokeLinecap="round" />;
      })}
      <circle cx="8" cy="8" r="4" fill={blue} />
      <circle cx="8" cy="24" r="4" fill={blue} />
      <circle cx="40" cy="8" r="4" fill={copper} />
      <circle cx="24" cy="40" r="4" fill={copper} />
    </svg>
  );
}

// Zero In — radar crosshair target
export function ZeroInIcon({ size = 40 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <circle cx="24" cy="24" r="20" fill="none" stroke="#c9a227" strokeWidth="1.5" opacity="0.35" />
      <circle cx="24" cy="24" r="13" fill="none" stroke="#c9a227" strokeWidth="1.5" opacity="0.6" />
      <circle cx="24" cy="24" r="6"  fill="none" stroke="#c9a227" strokeWidth="1.5" />
      <line x1="24" y1="2"  x2="24" y2="16" stroke="#c9a227" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="24" y1="32" x2="24" y2="46" stroke="#c9a227" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="2"  y1="24" x2="16" y2="24" stroke="#c9a227" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="32" y1="24" x2="46" y2="24" stroke="#c9a227" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="24" cy="24" r="2" fill="#c9a227" />
    </svg>
  );
}

// Quill — feather pen with its nib on an ink line
export function QuillIcon({ size = 40 }) {
  const ink = '#ffcf33';
  const light = '#f4f2ec';
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <path d="M 42 5 C 28 7 17 17 13 31 C 22 30 33 24 38 15 C 34 16 31 16 29 15 C 34 13 39 10 42 5 Z" fill={light} />
      <path d="M 42 5 C 30 14 20 25 12 37" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M 12 37 L 8 43 L 14.5 39.5 Z" fill={ink} />
      <path d="M 6 45 H 30" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

// Realm — jeweled crown
export function RealmIcon({ size = 40 }) {
  const teal = '#14b8a6';
  const light = '#2dd4bf';
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <rect x="8" y="30" width="32" height="8" rx="2" fill={teal} />
      <path
        d="M 8 30 L 11 14 L 18 24 L 24 10 L 30 24 L 37 14 L 40 30 Z"
        fill={light}
      />
      <circle cx="11" cy="14" r="2.6" fill={teal} />
      <circle cx="24" cy="10" r="2.8" fill={teal} />
      <circle cx="37" cy="14" r="2.6" fill={teal} />
    </svg>
  );
}

// Tandem: two tiles bridged by a spark where they match
export function TandemIcon({ size = 40 }) {
  const base = '#84cc16';
  const bright = '#a3e635';
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <rect x="4" y="12" width="16" height="24" rx="4" fill={base} />
      <rect x="28" y="12" width="16" height="24" rx="4" fill={bright} />
      <line x1="20" y1="24" x2="28" y2="24" stroke={bright} strokeWidth="3" strokeLinecap="round" />
      <circle cx="24" cy="24" r="3" fill={bright} />
    </svg>
  );
}

// Squint — dot cluster, dim at the corners, bright at the center (rebus focus)
export function SquintIcon({ size = 40 }) {
  const C = '#06b6d4';
  const dots = [
    { cx: 8,  cy: 8,  r: 5,   o: 0.2 },
    { cx: 40, cy: 8,  r: 5,   o: 0.2 },
    { cx: 8,  cy: 40, r: 5,   o: 0.2 },
    { cx: 40, cy: 40, r: 5,   o: 0.2 },
    { cx: 24, cy: 8,  r: 5.5, o: 0.5 },
    { cx: 8,  cy: 24, r: 5.5, o: 0.5 },
    { cx: 40, cy: 24, r: 5.5, o: 0.5 },
    { cx: 24, cy: 40, r: 5.5, o: 0.5 },
    { cx: 24, cy: 24, r: 6.5, o: 1.0 },
  ];
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      {dots.map((d, i) => (
        <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill={C} opacity={d.o} />
      ))}
    </svg>
  );
}

// Sway: a little hanging mobile, big tile close in balancing a small one far out
export function SwayIcon({ size = 40 }) {
  const patina = '#4fae8f';
  const light = '#d4b26e';
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <line x1="24" y1="3" x2="24" y2="13" stroke={light} strokeWidth="2" strokeLinecap="round" />
      <line x1="5" y1="13" x2="43" y2="13" stroke={light} strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="24" cy="13" r="3" fill={patina} />
      <line x1="8" y1="13" x2="8" y2="24" stroke={light} strokeWidth="1.6" />
      <line x1="34" y1="13" x2="34" y2="21" stroke={light} strokeWidth="1.6" />
      <rect x="2.5" y="24" width="11" height="11" rx="2.5" fill={patina} />
      <rect x="25" y="21" width="18" height="18" rx="3.5" fill={patina} />
    </svg>
  );
}

// Tumble: a tile mid-slide with two fading motion trails
export function TumbleIcon({ size = 40 }) {
  const red = '#ef4444';
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <rect x="4" y="16" width="12" height="16" rx="3" fill={red} opacity="0.22" />
      <rect x="11" y="15" width="14" height="18" rx="3.5" fill={red} opacity="0.45" />
      <rect x="20" y="12" width="24" height="24" rx="6" fill={red} />
      <rect x="20" y="31" width="24" height="5" rx="2.5" fill="#000" opacity="0.18" />
    </svg>
  );
}

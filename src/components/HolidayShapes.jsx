// Small decorative shapes for holiday particles (HOLIDAYS_DESIGN.md).
// Each draws in a 24x24 box using `fill` (one color per particle).

const shapes = {
  heart: (c) => <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2.1 0 3.6 1.2 4.6 2.7C12 6.2 13.5 5 15.6 5 19 5 21.1 8.4 19.6 11.8 17.5 16.4 12 21 12 21Z" fill={c} />,
  clover: (c) => (
    <g fill={c}>
      <circle cx="12" cy="7" r="4.2" /><circle cx="7" cy="12" r="4.2" /><circle cx="17" cy="12" r="4.2" />
      <path d="M11.2 12h1.6l1.4 10h-1.6Z" />
    </g>
  ),
  egg: (c) => (
    <g>
      <ellipse cx="12" cy="13" rx="7" ry="9" fill={c} />
      <path d="M5.6 12.5c2 -1.6 4.4 1.6 6.4 0s4.4 1.6 6.4 0" stroke="#ffffff" strokeWidth="1.6" fill="none" opacity="0.8" />
    </g>
  ),
  flower: (c) => (
    <g>
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="12" cy="6.5" rx="3.4" ry="5" fill={c} transform={`rotate(${a} 12 12)`} />)}
      <circle cx="12" cy="12" r="3" fill="#ffd54f" />
    </g>
  ),
  star: (c) => <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9Z" fill={c} />,
  spark: (c) => (
    <g stroke={c} strokeWidth="2.2" strokeLinecap="round">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1="12" y1="12" x2="12" y2="3" transform={`rotate(${a} 12 12)`} />)}
    </g>
  ),
  confetti: (c) => <rect x="8" y="4" width="8" height="16" rx="2" fill={c} transform="rotate(25 12 12)" />,
  pumpkin: (c) => (
    <g>
      <ellipse cx="7.5" cy="14" rx="5" ry="7" fill={c} /><ellipse cx="16.5" cy="14" rx="5" ry="7" fill={c} />
      <ellipse cx="12" cy="14" rx="5" ry="7.5" fill={c} />
      <path d="M12 7c0-2 1-3.5 3-4" stroke="#2e7d32" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  ),
  bat: (c) => <path d="M12 9c1.2 0 2-.8 2.2-2 .6 1.4 2.4 2.4 4.4 2 .9 1.6 2.6 2.4 4.4 2.2-2 1.6-3 3.4-3 5.4-1.6-1.4-3.4-1.6-5-.6-.8-1.2-1.8-2-3-2s-2.2.8-3 2c-1.6-1-3.4-.8-5 .6 0-2-1-3.8-3-5.4 1.8.2 3.5-.6 4.4-2.2 2 .4 3.8-.6 4.4-2 .2 1.2 1 2 2.2 2Z" fill={c} />,
  leaf: (c) => (
    <g>
      <path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16Z" fill={c} />
      <path d="M5 19L16 8" stroke="#ffffff" strokeWidth="1.2" opacity="0.6" />
    </g>
  ),
  flame: (c) => <path d="M12 2c1.5 4 5 6 5 11a5 5 0 0 1-10 0c0-3 1.5-4.5 2.5-6 .5 2 1.5 3 2.5 3-.5-3 0-5.5 0-8Z" fill={c} />,
  ornament: (c) => (
    <g>
      <rect x="10" y="2.5" width="4" height="3" rx="1" fill="#c9a227" />
      <circle cx="12" cy="14" r="8" fill={c} />
      <path d="M5 13c2.5 1.5 11.5 1.5 14 0" stroke="#ffffff" strokeWidth="1.4" fill="none" opacity="0.7" />
    </g>
  ),
}

export function HolidayShape({ kind, color, size }) {
  const draw = shapes[kind]
  if (!draw) return null
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      {draw(color)}
    </svg>
  )
}

export const SHAPE_KINDS = Object.keys(shapes)

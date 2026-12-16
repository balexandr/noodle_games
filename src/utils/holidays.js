// Holiday themes for the hub (HOLIDAYS_DESIGN.md). Dates are New York
// puzzle days ("YYYY-MM-DD"). Colors follow the house palette rules.

// Hanukkah: first candle evening through the last day (Hebcal / Chabad).
// Extend before 2031.
export const HANUKKAH = [
  ['2026-12-04', '2026-12-12'],
  ['2027-12-24', '2028-01-01'],
  ['2028-12-12', '2028-12-20'],
  ['2029-12-01', '2029-12-09'],
  ['2030-12-20', '2030-12-28'],
]

const pad = (n) => String(n).padStart(2, '0')
const key = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`

// Western Easter Sunday (Anonymous Gregorian algorithm).
export function easter(y) {
  const a = y % 19
  const b = Math.floor(y / 100)
  const c = y % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return key(y, month, day)
}

// The nth `weekday` (0 = Sunday) of a month, as a date key.
export function nthWeekday(y, month, weekday, n) {
  const first = new Date(Date.UTC(y, month - 1, 1)).getUTCDay()
  const day = 1 + ((weekday - first + 7) % 7) + (n - 1) * 7
  return key(y, month, day)
}

export const HOLIDAYS = {
  newyear: {
    name: 'New Year', greeting: 'Happy New Year', emoji: '🎉',
    shapes: ['confetti', 'spark'], colors: ['#f5b301', '#ffd76a', '#ffffff', '#ff6b35'], motion: 'twinkle',
  },
  valentines: {
    name: "Valentine's Day", greeting: "Happy Valentine's Day", emoji: '❤️',
    shapes: ['heart'], colors: ['#e63946', '#f28b82', '#c81d25'], motion: 'rise',
  },
  stpatricks: {
    name: "St. Patrick's Day", greeting: "Happy St. Patrick's Day", emoji: '☘️',
    shapes: ['clover'], colors: ['#2e9e4f', '#4ade80', '#1f7a3a'], motion: 'fall',
  },
  easter: {
    name: 'Easter', greeting: 'Happy Easter', emoji: '🐣',
    shapes: ['egg'], colors: ['#8fd9b6', '#ffe08a', '#9fd3f5', '#ffc29e'], motion: 'fall',
  },
  mothersday: {
    name: "Mother's Day", greeting: "Happy Mother's Day", emoji: '💐',
    shapes: ['flower'], colors: ['#ff8a65', '#ffd54f', '#81c784'], motion: 'fall',
  },
  fathersday: {
    name: "Father's Day", greeting: "Happy Father's Day", emoji: '👔',
    shapes: ['star'], colors: ['#1e3a5f', '#4a90c2', '#9fd3f5'], motion: 'fall',
  },
  july4: {
    name: 'Fourth of July', greeting: 'Happy Fourth of July', emoji: '🎆',
    shapes: ['spark', 'star'], colors: ['#d62828', '#ffffff', '#1d4ed8'], motion: 'twinkle',
  },
  halloween: {
    name: 'Halloween', greeting: 'Happy Halloween', emoji: '🎃',
    shapes: ['pumpkin', 'bat'], colors: ['#ff7a1a', '#6b7280'], motion: 'drift', colorByShape: true,
  },
  thanksgiving: {
    name: 'Thanksgiving', greeting: 'Happy Thanksgiving', emoji: '🦃',
    shapes: ['leaf'], colors: ['#e8590c', '#b5541c', '#f5b301'], motion: 'drift',
  },
  hanukkah: {
    name: 'Hanukkah', greeting: 'Happy Hanukkah', emoji: '🕎',
    shapes: ['flame', 'star'], colors: ['#f5b301', '#3b82f6', '#9fd3f5'], motion: 'rise',
  },
  christmas: {
    name: 'Christmas', greeting: 'Merry Christmas', emoji: '🎄',
    shapes: ['ornament', 'star'], colors: ['#d62828', '#2e9e4f', '#f5b301'], motion: 'fall',
  },
}

// Holiday id for a puzzle day, or null. Earlier entries win overlaps.
export function holidayFor(dateKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey || '')) return null
  const y = Number(dateKey.slice(0, 4))
  const md = dateKey.slice(5)
  if (md === '12-24' || md === '12-25') return 'christmas'
  if (md === '12-31' || md === '01-01') return 'newyear'
  if (HANUKKAH.some(([s, e]) => dateKey >= s && dateKey <= e)) return 'hanukkah'
  if (md === '02-14') return 'valentines'
  if (md === '03-17') return 'stpatricks'
  if (dateKey === easter(y)) return 'easter'
  if (dateKey === nthWeekday(y, 5, 0, 2)) return 'mothersday'
  if (dateKey === nthWeekday(y, 6, 0, 3)) return 'fathersday'
  if (md === '07-04') return 'july4'
  if (md >= '10-24' && md <= '10-31') return 'halloween'
  if (dateKey === nthWeekday(y, 11, 4, 4)) return 'thanksgiving'
  return null
}

// ?holiday=<id> previews a theme; ?holiday=none turns themes off.
export function activeHoliday(dateKey, search = typeof location !== 'undefined' ? location.search : '') {
  const forced = new URLSearchParams(search).get('holiday')
  if (forced === 'none') return null
  if (forced && HOLIDAYS[forced]) return forced
  return holidayFor(dateKey)
}

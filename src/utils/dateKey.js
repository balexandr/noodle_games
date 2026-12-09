// The daily puzzle day every NoodleGame uses: a YYYY-MM-DD key in New York time.
export function getTodayKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(date)
}

// Shift a YYYY-MM-DD key by whole days (calendar math, no timezone).
export function addDays(dateKey, days) {
  const d = new Date(`${dateKey}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

// Milliseconds until the next puzzles (next midnight America/New_York),
// whatever the viewer's own timezone. ET midnight is 04:00 or 05:00 UTC
// (EDT/EST); DST changes happen at 2am, never at midnight.
export function msUntilNextPuzzles(now = new Date()) {
  const nextKey = addDays(getTodayKey(now), 1)
  const base = Date.parse(`${nextKey}T00:00:00Z`)
  for (const offsetHours of [4, 5]) {
    const t = base + offsetHours * 3600000
    if (getTodayKey(new Date(t)) === nextKey && getTodayKey(new Date(t - 1)) !== nextKey) {
      return t - now.getTime()
    }
  }
  return base + 5 * 3600000 - now.getTime() // unreachable for America/New_York
}

// 4h 12m 05s -> "04:12:05". Rounds up so it never shows 00:00:00 early.
export function formatCountdown(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}`
}

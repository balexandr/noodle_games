import { readShareEntries } from './completedToday'

// Cross-game daily streak (HUB_APP.md, phase 2).
const LOG_KEY = 'noodle-days-played'
const MAX_DAYS = 400

function shiftDay(dateKey, days) {
  const d = new Date(`${dateKey}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

// Consecutive played days ending today, or ending yesterday when today isn't
// played yet (the streak is still alive until today ends).
export function computeStreak(playedDates, todayKey) {
  const played = new Set(playedDates)
  const playedToday = played.has(todayKey)
  let day = playedToday ? todayKey : shiftDay(todayKey, -1)
  let count = 0
  while (played.has(day)) {
    count += 1
    day = shiftDay(day, -1)
  }
  return { count, playedToday }
}

export function readLocalLog() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOG_KEY) || '[]')
    return Array.isArray(parsed) ? parsed.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)) : []
  } catch {
    return []
  }
}

// Adds every date seen in the shared cookies (today, and yesterday since they
// last 2 days) to the hub's local log, and returns the full log.
export function recordSeenDays(gameIds, cookieString = document.cookie) {
  const log = new Set(readLocalLog())
  for (const { date } of Object.values(readShareEntries(gameIds, cookieString))) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) log.add(date)
  }
  const sorted = [...log].sort().slice(-MAX_DAYS)
  try { localStorage.setItem(LOG_KEY, JSON.stringify(sorted)) } catch {}
  return sorted
}

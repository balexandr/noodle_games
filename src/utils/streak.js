import { readShareEntries } from './completedToday'

// Cross-game daily streak (HUB_APP.md, phase 2).
//
// A day counts once you finish STREAK_GOAL different games that day. With a
// growing roster, nobody should need to play everything to keep a streak.
// Days before GOAL_FROM were logged when one game was enough, so they still
// count with one: shipping the goal never breaks an existing streak.
export const STREAK_GOAL = 3
export const GOAL_FROM = '2026-12-08'
// Grace day (ENGAGEMENT_PLAN.md #1): one missed day per Monday-Sunday week
// is forgiven instead of ending the streak. It never adds to the count, and
// two missed days in a row still end it. Applies to days from GRACE_FROM.
export const GRACE_FROM = '2026-12-07'

// v1 log: a plain list of dates with at least one finished game.
const LEGACY_KEY = 'noodle-days-played'
// v2 log: { 'YYYY-MM-DD': [gameId, ...] }, the distinct games finished each day.
const LOG_KEY = 'noodle-days-games'
const MAX_DAYS = 400
const DATE = /^\d{4}-\d{2}-\d{2}$/

function shiftDay(dateKey, days) {
  const d = new Date(`${dateKey}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

// Monday of the week a date falls in (weeks run Monday to Sunday).
function weekOf(dateKey) {
  const dow = new Date(`${dateKey}T12:00:00Z`).getUTCDay() // 0 = Sunday
  return shiftDay(dateKey, -((dow + 6) % 7))
}

// dayGames: { date: iterable of game ids }. Returns how many games are done
// today, whether today already counts, the run of counting days ending today
// (or yesterday, while today is still in progress), and whether a grace day
// was spent in the current week.
export function computeStreak(dayGames, todayKey, goal = STREAK_GOAL) {
  const sizes = {}
  for (const [date, ids] of Object.entries(dayGames)) sizes[date] = new Set(ids).size
  const counts = (day) => (sizes[day] || 0) >= (day < GOAL_FROM ? 1 : goal)
  const todayDone = sizes[todayKey] || 0
  const playedToday = counts(todayKey)
  let day = playedToday ? todayKey : shiftDay(todayKey, -1)
  let count = 0
  const graceWeeks = new Set()
  for (;;) {
    if (counts(day)) {
      count += 1
    } else {
      // Forgive this miss only if its week has no grace day yet and the
      // day before it counts (so a gap never bridges into nothing).
      const before = shiftDay(day, -1)
      const week = weekOf(day)
      if (day < GRACE_FROM || graceWeeks.has(week) || !counts(before)) break
      graceWeeks.add(week)
    }
    day = shiftDay(day, -1)
  }
  return { count, playedToday, todayDone, goal, graceUsedThisWeek: graceWeeks.has(weekOf(todayKey)) }
}

function readJson(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback } catch { return fallback }
}

// The local log as { date: [ids] }. v1 dates (before GOAL_FROM only) come
// in as a single placeholder game, which is all the old rule needed.
export function readLocalLog() {
  const out = {}
  const v2 = readJson(LOG_KEY, {})
  if (v2 && typeof v2 === 'object' && !Array.isArray(v2)) {
    for (const [date, ids] of Object.entries(v2)) {
      if (DATE.test(date) && Array.isArray(ids)) out[date] = ids.filter((id) => typeof id === 'string')
    }
  }
  const v1 = readJson(LEGACY_KEY, [])
  if (Array.isArray(v1)) {
    for (const date of v1) {
      if (typeof date === 'string' && DATE.test(date) && date < GOAL_FROM && !out[date]?.length) out[date] = ['legacy']
    }
  }
  return out
}

// Adds each game seen in the shared cookies (today's and yesterday's, since
// they last 2 days) to the hub's local log, and returns the full log.
export function recordSeenDays(gameIds, cookieString = document.cookie) {
  const log = readLocalLog()
  for (const [id, { date }] of Object.entries(readShareEntries(gameIds, cookieString))) {
    if (!DATE.test(date)) continue
    log[date] = [...new Set([...(log[date] || []), id])]
  }
  const kept = Object.fromEntries(Object.keys(log).sort().slice(-MAX_DAYS).map((d) => [d, log[d]]))
  try { localStorage.setItem(LOG_KEY, JSON.stringify(kept)) } catch {}
  return kept
}

// Merges two { date: ids } logs (local + signed-in history).
export function mergeDayGames(a, b) {
  const out = { ...a }
  for (const [date, ids] of Object.entries(b)) out[date] = [...new Set([...(out[date] || []), ...ids])]
  return out
}

// Small date-driven bits of the hub: NEW badges and the daily pick.
// Keys are YYYY-MM-DD in New York time (see dateKey.js).

const daysBetween = (fromKey, toKey) =>
  Math.round((Date.parse(`${toKey}T00:00:00Z`) - Date.parse(`${fromKey}T00:00:00Z`)) / 86400000)

export const NEW_BADGE_DAYS = 7

// NEW for the launch day plus the next 6 days.
export function isNewGame(game, todayKey, days = NEW_BADGE_DAYS) {
  if (!game.launched) return false
  const age = daysBetween(game.launched, todayKey)
  return age >= 0 && age < days
}

// Same pick for everyone each day, cycling through every game in turn.
// Skips games this player already finished today; if all are done,
// keeps the day's base pick.
export function pickOfTheDay(games, todayKey, done = new Set()) {
  if (!games.length) return null
  const n = games.length
  const start = ((daysBetween('2026-01-01', todayKey) % n) + n) % n
  for (let i = 0; i < n; i++) {
    const game = games[(start + i) % n]
    if (!done.has(game.id)) return game
  }
  return games[start]
}

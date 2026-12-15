import { readShareEntries } from './completedToday'
import { getTodayKey } from './dateKey'

// Same order and format as every game's own "Share all completed"
// (src/utils/shareAll.js in each game repo), so a hub share and an in-game
// share produce identical texts.
const ROSTER = ['pathways', 'quill', 'chain-link', 'sequence', 'knot', 'hunch', 'realm', 'tandem', 'sway', 'tumble', 'taper', 'splice']

export function buildShareAllText(gameIds, cookieString = document.cookie, dateKey = getTodayKey()) {
  const entries = readShareEntries(gameIds, cookieString)
  const order = [...ROSTER.filter((id) => gameIds.includes(id)), ...gameIds.filter((id) => !ROSTER.includes(id))]
  const texts = order.map((id) => entries[id]).filter((e) => e && e.date === dateKey).map((e) => e.text)
  if (texts.length === 0) return ''
  return [`Noodle Games: ${texts.length}/${gameIds.length} solved today 🍜`, ...texts].join('\n\n')
}

// Every game in roster order with today's share text, or null if not played.
// Feeds the share image (utils/shareCard.js).
export function shareTiles(gameList, cookieString = document.cookie, dateKey = getTodayKey()) {
  const ids = gameList.map((g) => g.id)
  const entries = readShareEntries(ids, cookieString)
  const order = [...ROSTER.filter((id) => ids.includes(id)), ...ids.filter((id) => !ROSTER.includes(id))]
  const byId = Object.fromEntries(gameList.map((g) => [g.id, g]))
  return order.map((id) => ({
    id,
    title: byId[id].title,
    text: entries[id] && entries[id].date === dateKey ? entries[id].text : null,
  }))
}

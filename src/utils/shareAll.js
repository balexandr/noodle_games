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

import { getTodayKey } from './dateKey'

// Every game records today's finish in a cookie shared across
// *.noodlegames.co (see any game's src/utils/shareAll.js):
//   noodle-share-<id> = JSON { date: 'YYYY-MM-DD', text }
// A few games use a different id there than the hub does.
const COOKIE_IDS = { 'chain-link': 'chainlink' }

function readCookie(name, cookieString) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = cookieString.match(new RegExp('(?:^|; )' + escaped + '=([^;]*)'))
  return match ? decodeURIComponent(match[1]) : null
}

// Returns the set of hub game ids finished today.
export function readCompletedToday(gameIds, cookieString = document.cookie, dateKey = getTodayKey()) {
  const done = new Set()
  for (const id of gameIds) {
    try {
      const raw = readCookie(`noodle-share-${COOKIE_IDS[id] ?? id}`, cookieString)
      if (!raw) continue
      const entry = JSON.parse(raw)
      if (entry && entry.date === dateKey && entry.text) done.add(id)
    } catch {
      // A malformed cookie just means "not done".
    }
  }
  return done
}

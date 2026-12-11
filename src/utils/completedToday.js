import { getTodayKey } from './dateKey'

// Every game records its finish in a cookie shared across *.noodlegames.co
// (see any game's src/utils/shareAll.js), kept for 2 days:
//   noodle-share-<id> = JSON { date: 'YYYY-MM-DD', text }
// A few games use a different id there than the hub does.
const COOKIE_IDS = { 'chain-link': 'chainlink' }

function readCookie(name, cookieString) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = cookieString.match(new RegExp('(?:^|; )' + escaped + '=([^;]*)'))
  return match ? decodeURIComponent(match[1]) : null
}

// Returns { [hubGameId]: { date, text } } for every game with a valid entry.
export function readShareEntries(gameIds, cookieString = document.cookie) {
  const entries = {}
  for (const id of gameIds) {
    try {
      const raw = readCookie(`noodle-share-${COOKIE_IDS[id] ?? id}`, cookieString)
      if (!raw) continue
      const entry = JSON.parse(raw)
      if (entry && typeof entry.date === 'string' && entry.text) entries[id] = { date: entry.date, text: entry.text }
    } catch {
      // A malformed cookie just means "no entry".
    }
  }
  return entries
}

// Adds games the signed-in account finished today (game_history) to the
// cookie set. The installed iPhone app has its own cookie jar, so after a
// reinstall the cookies are gone but the account still knows.
export function withServerDone(cookieDone, serverToday = [], gameIds = []) {
  const extra = serverToday.filter((id) => gameIds.includes(id) && !cookieDone.has(id))
  return extra.length ? new Set([...cookieDone, ...extra]) : cookieDone
}

// Returns the set of hub game ids finished today.
export function readCompletedToday(gameIds, cookieString = document.cookie, dateKey = getTodayKey()) {
  const entries = readShareEntries(gameIds, cookieString)
  return new Set(Object.keys(entries).filter((id) => entries[id].date === dateKey))
}

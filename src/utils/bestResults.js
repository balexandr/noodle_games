// Best result per game for the profile page. game_history stores only the
// score text each game's leaderboardScore.js produces, so this parses it
// back into the same ranking the leaderboards use (leaderboard_games
// sort_direction / tiebreak_direction, mirrored below as "lower is better"
// keys). Each parser returns [tier, primary, tiebreak] or null.
const TIME = /(\d+):(\d{2})/

function seconds(text) {
  const m = text.match(TIME)
  return m ? Number(m[1]) * 60 + Number(m[2]) : null
}

function number(re, text) {
  const m = text.match(re)
  return m ? Number(m[1]) : null
}

// "02:14", or Quill's "02:14 · 5x5": fastest wins.
function byTime(text) {
  const t = seconds(text)
  return t == null ? null : [0, t, 0]
}

const PARSERS = {
  'chain-link': byTime,
  pathways: byTime,
  quill: byTime,
  realm: byTime,
  // "Attempt 2/3 · 01:02": fewest attempts, then time.
  sequence: (t) => { const a = number(/Attempt (\d+)\//, t); return a == null ? null : [0, a, seconds(t) ?? Infinity] },
  // Perfect run "9 guesses · 03:10" (fewest guesses, then time) always beats
  // a non-perfect win "3/4 solved" (more solved is better).
  knot: (t) => {
    const g = number(/(\d+) guesses/, t)
    if (g != null) return [0, g, seconds(t) ?? Infinity]
    const solved = number(/(\d+)\/\d+ solved/, t)
    return solved == null ? null : [1, -solved, 0]
  },
  // "Clue 2 · 00:41": earliest clue, then time (stored score is 6 - clue, desc).
  hunch: (t) => { const c = number(/Clue (\d+)/, t); return c == null ? null : [0, c, seconds(t) ?? Infinity] },
  // "12 moves · 01:03": fewest moves, then time.
  tumble: (t) => { const m = number(/(\d+) moves?/, t); return m == null ? null : [0, m, seconds(t) ?? Infinity] },
  // "Clean · 00:48" or "2 slips · 01:30": fewest slips, then time.
  taper: (t) => {
    if (/^Clean\b/.test(t)) return [0, 0, seconds(t) ?? Infinity]
    const s = number(/(\d+) slips?/, t)
    return s == null ? null : [0, s, seconds(t) ?? Infinity]
  },
  // "Clean · 00:48" or "2 misses · 01:30": fewest misses, then time.
  splice: (t) => {
    if (/^Clean\b/.test(t)) return [0, 0, seconds(t) ?? Infinity]
    const m = number(/(\d+) miss(?:es)?\b/, t)
    return m == null ? null : [0, m, seconds(t) ?? Infinity]
  },
  // "3 guesses · 00:41" or "3 guesses + hint · 00:41": fewest guesses (the
  // hint counts as one more), then time. "Out of guesses" is a loss.
  roam: (t) => { const g = number(/(\d+) guess(?:es)?\b/, t); return g == null ? null : [0, g + (/\+ hint/.test(t) ? 1 : 0), seconds(t) ?? Infinity] },
  // "14 pairs · 02:30": most pairs, then time.
  tandem: (t) => { const p = number(/(\d+) pairs?/, t); return p == null ? null : [0, -p, seconds(t) ?? Infinity] },
}

function better(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] < b[i]
  return false
}

// rows: game_history rows { game_id, date, outcome, score_display }.
// Returns { [gameId]: { best: row | null, played } }. Ties keep the earliest date.
export function bestResults(rows, gameIds) {
  const out = Object.fromEntries(gameIds.map((id) => [id, { best: null, played: 0, key: null }]))
  const sorted = [...rows].sort((a, b) => a.date.localeCompare(b.date))
  for (const row of sorted) {
    const slot = out[row.game_id]
    if (!slot) continue
    slot.played += 1
    if (row.outcome !== 'won') continue
    const key = PARSERS[row.game_id]?.(String(row.score_display))
    if (!key) continue
    if (!slot.key || better(key, slot.key)) { slot.best = row; slot.key = key }
  }
  return Object.fromEntries(Object.entries(out).map(([id, { best, played }]) => [id, { best, played }]))
}

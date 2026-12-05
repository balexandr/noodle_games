import { beforeEach, describe, expect, it, vi } from 'vitest'

const tables = {}
const calls = []

function query(table) {
  const q = {
    select: () => q,
    in: (col, vals) => { calls.push({ table, op: 'in', col, vals }); return q },
    eq: (col, val) => { calls.push({ table, op: 'eq', col, val }); return q },
    then: (resolve) => resolve({ data: tables[table] ?? null }),
  }
  return q
}

vi.mock('../lib/supabase', () => ({ supabase: { from: (table) => query(table) } }))

const { fetchTodayLeaders } = await import('../utils/leaderboardLeaders')

beforeEach(() => {
  calls.length = 0
  tables.leaderboard_games = [
    { game_id: 'knot', sort_direction: 'asc' },
    { game_id: 'realm', sort_direction: 'desc' },
  ]
  tables.leaderboard_scores = [
    { game_id: 'knot', initials: 'AAA', score: 30, score_display: '0:30' },
    { game_id: 'knot', initials: 'BBB', score: 20, score_display: '0:20' },
    { game_id: 'realm', initials: 'CCC', score: 5, score_display: '5' },
    { game_id: 'realm', initials: 'DDD', score: 9, score_display: '9' },
  ]
})

describe('fetchTodayLeaders', () => {
  it('picks the best score per game using each game sort direction', async () => {
    const leaders = await fetchTodayLeaders(['knot', 'realm', 'quill'])
    expect(leaders.knot.initials).toBe('BBB')
    expect(leaders.realm.initials).toBe('DDD')
    expect(leaders.quill).toBeNull()
  })

  it("queries today's date in New York time", async () => {
    await fetchTodayLeaders(['knot'])
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date())
    expect(calls).toContainEqual({ table: 'leaderboard_scores', op: 'eq', col: 'date', val: today })
  })

  it('returns {} when a query fails', async () => {
    tables.leaderboard_scores = null
    expect(await fetchTodayLeaders(['knot'])).toEqual({})
  })
})

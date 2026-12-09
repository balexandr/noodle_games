import { describe, it, expect } from 'vitest'
import { isNewGame, pickOfTheDay } from '../utils/daily'

const g = (id, launched) => ({ id, launched })

describe('isNewGame', () => {
  it('is new on launch day through day 6, not day 7', () => {
    const game = g('a', '2026-12-08')
    expect(isNewGame(game, '2026-12-08')).toBe(true)
    expect(isNewGame(game, '2026-12-14')).toBe(true)
    expect(isNewGame(game, '2026-12-15')).toBe(false)
  })
  it('is not new before launch or without a date', () => {
    expect(isNewGame(g('a', '2026-12-08'), '2026-12-07')).toBe(false)
    expect(isNewGame({ id: 'a' }, '2026-12-08')).toBe(false)
  })
})

describe('pickOfTheDay', () => {
  const games = ['a', 'b', 'c'].map((id) => g(id, '2026-01-01'))
  it('cycles through every game, one per day', () => {
    const picks = ['2026-12-09', '2026-12-10', '2026-12-11'].map((d) => pickOfTheDay(games, d).id)
    expect(new Set(picks).size).toBe(3)
    expect(pickOfTheDay(games, '2026-12-12').id).toBe(picks[0])
  })
  it('is the same for everyone on a given day', () => {
    expect(pickOfTheDay(games, '2026-12-09')).toBe(pickOfTheDay(games, '2026-12-09'))
  })
  it('skips games already done today', () => {
    const base = pickOfTheDay(games, '2026-12-09')
    const next = pickOfTheDay(games, '2026-12-09', new Set([base.id]))
    expect(next.id).not.toBe(base.id)
  })
  it('keeps the base pick when everything is done', () => {
    const base = pickOfTheDay(games, '2026-12-09')
    expect(pickOfTheDay(games, '2026-12-09', new Set(['a', 'b', 'c']))).toBe(base)
  })
  it('handles an empty list', () => {
    expect(pickOfTheDay([], '2026-12-09')).toBe(null)
  })
})

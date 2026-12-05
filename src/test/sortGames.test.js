import { describe, expect, it } from 'vitest'
import { sortByNewest, sortByRating } from '../utils/sortGames'

const g = (id, launched = '2026-01-01') => ({ id, launched })

describe('sortByNewest', () => {
  it('orders by launch date, newest first', () => {
    const list = [g('a', '2026-01-01'), g('b', '2026-03-01'), g('c', '2026-02-01')]
    expect(sortByNewest(list).map((x) => x.id)).toEqual(['b', 'c', 'a'])
  })

  it('breaks same-day ties by later list position first', () => {
    const list = [g('a', '2026-05-01'), g('b', '2026-05-01'), g('c', '2026-05-01')]
    expect(sortByNewest(list).map((x) => x.id)).toEqual(['c', 'b', 'a'])
  })

  it('does not mutate its input', () => {
    const list = [g('a', '2026-01-01'), g('b', '2026-02-01')]
    sortByNewest(list)
    expect(list.map((x) => x.id)).toEqual(['a', 'b'])
  })
})

describe('sortByRating', () => {
  const list = [g('a'), g('b'), g('c'), g('d'), g('e')]

  it('orders by average, then count, with unrated games last in original order', () => {
    const stats = {
      b: { avg: 4.5, count: 2 },
      c: { avg: 4.5, count: 10 },
      e: { avg: 3, count: 50 },
    }
    expect(sortByRating(list, stats).map((x) => x.id)).toEqual(['c', 'b', 'e', 'a', 'd'])
  })

  it('keeps original order when nothing is rated', () => {
    expect(sortByRating(list, {}).map((x) => x.id)).toEqual(['a', 'b', 'c', 'd', 'e'])
  })

  it('does not mutate its input', () => {
    sortByRating(list, { e: { avg: 5, count: 1 } })
    expect(list.map((x) => x.id)).toEqual(['a', 'b', 'c', 'd', 'e'])
  })
})

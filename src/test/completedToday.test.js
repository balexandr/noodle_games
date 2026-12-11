import { describe, it, expect } from 'vitest'
import { readCompletedToday, withServerDone } from '../utils/completedToday'

const cookie = (id, value) => `noodle-share-${id}=${encodeURIComponent(JSON.stringify(value))}`

describe('readCompletedToday', () => {
  const today = '2026-12-05'

  it("returns the games whose shared cookie is dated today", () => {
    const jar = [
      cookie('realm', { date: today, text: 'Realm #107' }),
      cookie('knot', { date: '2026-12-04', text: 'Knot #144' }),
    ].join('; ')
    expect([...readCompletedToday(['realm', 'knot', 'sway'], jar, today)]).toEqual(['realm'])
  })

  it('maps hub ids to the cookie ids games actually use', () => {
    const jar = cookie('chainlink', { date: today, text: 'Chain Link #180' })
    expect(readCompletedToday(['chain-link'], jar, today).has('chain-link')).toBe(true)
  })

  it('treats empty text or a malformed cookie as not done', () => {
    const jar = [cookie('realm', { date: today, text: '' }), 'noodle-share-sway=%7Bbroken'].join('; ')
    expect(readCompletedToday(['realm', 'sway'], jar, today).size).toBe(0)
  })
})

describe('withServerDone', () => {
  const ids = ['sequence', 'chain-link', 'hunch']

  it('adds games the account finished today', () => {
    const out = withServerDone(new Set(['hunch']), ['sequence', 'chain-link'], ids)
    expect([...out].sort()).toEqual(['chain-link', 'hunch', 'sequence'])
  })

  it('ignores retired or unknown games and keeps the same set when nothing is new', () => {
    const cookie = new Set(['hunch'])
    expect(withServerDone(cookie, ['mirror', 'hunch'], ids)).toBe(cookie)
    expect(withServerDone(cookie, undefined, ids)).toBe(cookie)
  })
})

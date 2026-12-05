import { describe, it, expect } from 'vitest'
import { readCompletedToday } from '../utils/completedToday'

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

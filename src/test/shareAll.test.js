import { describe, it, expect } from 'vitest'
import { buildShareAllText } from '../utils/shareAll'

const cookie = (id, value) => `noodle-share-${id}=${encodeURIComponent(JSON.stringify(value))}`
const ids = ['sequence', 'chain-link', 'hunch', 'knot', 'pathways', 'quill', 'realm', 'tandem', 'tumble', 'sway', 'taper', 'splice']

describe('buildShareAllText', () => {
  const today = '2026-12-07'

  it("matches the games' format: header, then texts in roster order", () => {
    const jar = [
      cookie('realm', { date: today, text: 'Realm #109' }),
      cookie('pathways', { date: today, text: 'Pathways #134' }),
      cookie('chainlink', { date: today, text: 'Chain Link #182' }),
    ].join('; ')
    expect(buildShareAllText(ids, jar, today)).toBe(
      'Noodle Games: 3/12 solved today 🍜\n\nPathways #134\n\nChain Link #182\n\nRealm #109',
    )
  })

  it("leaves out yesterday's results and returns '' when nothing is done today", () => {
    const jar = cookie('realm', { date: '2026-12-06', text: 'Realm #108' })
    expect(buildShareAllText(ids, jar, today)).toBe('')
  })
})

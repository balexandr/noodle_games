import { describe, it, expect, beforeEach } from 'vitest'
import { computeStreak, recordSeenDays, readLocalLog } from '../utils/streak'

const cookie = (id, value) => `noodle-share-${id}=${encodeURIComponent(JSON.stringify(value))}`

describe('computeStreak', () => {
  const today = '2026-12-07'

  it('counts back from today when today is played', () => {
    expect(computeStreak(['2026-12-05', '2026-12-06', '2026-12-07'], today)).toEqual({ count: 3, playedToday: true })
  })

  it('stays alive from yesterday when today is not played yet', () => {
    expect(computeStreak(['2026-12-05', '2026-12-06'], today)).toEqual({ count: 2, playedToday: false })
  })

  it('is 0 once a full day is missed', () => {
    expect(computeStreak(['2026-12-04', '2026-12-05'], today)).toEqual({ count: 0, playedToday: false })
  })

  it('stops at the first gap and ignores duplicates', () => {
    expect(computeStreak(['2026-12-01', '2026-12-03', '2026-12-04', '2026-12-04'], '2026-12-04').count).toBe(2)
  })

  it('crosses month and year boundaries', () => {
    expect(computeStreak(['2026-12-31', '2027-01-01'], '2027-01-01').count).toBe(2)
    expect(computeStreak(['2028-02-28', '2028-02-29', '2028-03-01'], '2028-03-01').count).toBe(3)
  })
})

describe('recordSeenDays', () => {
  beforeEach(() => localStorage.clear())

  it("logs every date in the shared cookies, including yesterday's", () => {
    const jar = [cookie('realm', { date: '2026-12-06', text: 'r' }), cookie('chainlink', { date: '2026-12-07', text: 'c' })].join('; ')
    expect(recordSeenDays(['realm', 'chain-link'], jar)).toEqual(['2026-12-06', '2026-12-07'])
  })

  it('keeps earlier days across visits', () => {
    recordSeenDays(['realm'], cookie('realm', { date: '2026-12-05', text: 'r' }))
    recordSeenDays(['realm'], cookie('realm', { date: '2026-12-06', text: 'r' }))
    expect(readLocalLog()).toEqual(['2026-12-05', '2026-12-06'])
  })
})

import { describe, it, expect } from 'vitest'
import { addDays, msUntilNextPuzzles, formatCountdown } from '../utils/dateKey'

describe('addDays', () => {
  it('crosses month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28')
  })
})

describe('msUntilNextPuzzles', () => {
  it('counts to midnight EST (05:00 UTC) in winter', () => {
    expect(msUntilNextPuzzles(new Date('2026-12-09T04:59:00Z'))).toBe(60000)
    expect(msUntilNextPuzzles(new Date('2026-12-09T05:00:00Z'))).toBe(86400000)
  })
  it('counts to midnight EDT (04:00 UTC) in summer', () => {
    expect(msUntilNextPuzzles(new Date('2026-07-01T03:00:00Z'))).toBe(3600000)
  })
  it('handles the 23h and 25h DST days', () => {
    // 2027-03-14 is 23h long in New York, 2027-11-07 is 25h.
    expect(msUntilNextPuzzles(new Date('2027-03-14T05:00:00Z'))).toBe(23 * 3600000)
    expect(msUntilNextPuzzles(new Date('2027-11-07T04:00:00Z'))).toBe(25 * 3600000)
  })
})

describe('formatCountdown', () => {
  it('pads to hh:mm:ss and rounds up', () => {
    expect(formatCountdown(4 * 3600000 + 12 * 60000 + 5000)).toBe('04:12:05')
    expect(formatCountdown(1)).toBe('00:00:01')
    expect(formatCountdown(0)).toBe('00:00:00')
    expect(formatCountdown(-5)).toBe('00:00:00')
  })
})

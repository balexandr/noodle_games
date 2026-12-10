import { describe, expect, it } from 'vitest'
import { seasonFor } from '../components/Seasonal'

describe('seasonFor', () => {
  it('snows in December (New York time) only', () => {
    expect(seasonFor(new Date('2026-12-15T12:00:00Z'))).toBe('snow')
    expect(seasonFor(new Date('2026-11-30T12:00:00Z'))).toBe(null)
    // 03:00 UTC Jan 1 is still Dec 31 in New York.
    expect(seasonFor(new Date('2027-01-01T03:00:00Z'))).toBe('snow')
    expect(seasonFor(new Date('2027-01-01T06:00:00Z'))).toBe(null)
  })
})

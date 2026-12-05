import { describe, expect, it } from 'vitest'
import { DEFAULT_RETURN, HUB_AUTH_CALLBACK, getReturnTo, isValidDisplayName } from '../lib/auth'

describe('auth helpers', () => {
  it('points at the hub', () => {
    expect(DEFAULT_RETURN).toBe('https://noodlegames.co/')
    expect(HUB_AUTH_CALLBACK).toBe('https://noodlegames.co/auth/callback')
  })

  it('validates display name length after trimming', () => {
    expect(isValidDisplayName('ab')).toBe(false)
    expect(isValidDisplayName('  ab  ')).toBe(false)
    expect(isValidDisplayName('abc')).toBe(true)
    expect(isValidDisplayName('a'.repeat(20))).toBe(true)
    expect(isValidDisplayName('a'.repeat(21))).toBe(false)
  })

  it('reads ?return= and falls back to the hub', () => {
    expect(getReturnTo(new URLSearchParams('return=https%3A%2F%2Fknot.noodlegames.co%2F'))).toBe('https://knot.noodlegames.co/')
    expect(getReturnTo(new URLSearchParams(''))).toBe(DEFAULT_RETURN)
    expect(getReturnTo(new URLSearchParams('return='))).toBe(DEFAULT_RETURN)
  })
})

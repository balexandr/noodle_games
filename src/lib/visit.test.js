import { describe, it, expect } from 'vitest'
import { shouldLog, todayNY, refHost } from './visit'

describe('shouldLog', () => {
  it('logs on the live domains once a day', () => {
    expect(shouldLog('noodlegames.co', null, '2026-12-11')).toBe(true)
    expect(shouldLog('splice.noodlegames.co', '2026-12-10', '2026-12-11')).toBe(true)
    expect(shouldLog('splice.noodlegames.co', '2026-12-11', '2026-12-11')).toBe(false)
  })

  it('never logs from localhost or look-alike hosts', () => {
    expect(shouldLog('localhost', null, '2026-12-11')).toBe(false)
    expect(shouldLog('127.0.0.1', null, '2026-12-11')).toBe(false)
    expect(shouldLog('evilnoodlegames.co', null, '2026-12-11')).toBe(false)
  })
})

describe('todayNY', () => {
  it('uses New York time', () => {
    // 03:00 UTC on Dec 11 is still Dec 10 in New York.
    expect(todayNY(new Date('2026-12-11T03:00:00Z'))).toBe('2026-12-10')
    expect(todayNY(new Date('2026-12-11T06:00:00Z'))).toBe('2026-12-11')
  })
})

describe('refHost', () => {
  it('keeps the linking host, without www', () => {
    expect(refHost('https://www.google.com/search?q=x', 'noodlegames.co')).toBe('google.com')
    expect(refHost('https://noodlegames.co/', 'splice.noodlegames.co')).toBe('noodlegames.co')
  })

  it('returns null for direct visits, same-site links and junk', () => {
    expect(refHost('', 'noodlegames.co')).toBe(null)
    expect(refHost('https://noodlegames.co/profile', 'noodlegames.co')).toBe(null)
    expect(refHost('not a url', 'noodlegames.co')).toBe(null)
  })
})

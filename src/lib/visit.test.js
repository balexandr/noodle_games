import { describe, it, expect } from 'vitest'
import { shouldLog, todayNY, refHost, readVid } from './visit'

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

describe('readVid', () => {
  const id = '3f2b8c1e-9a4d-4e6f-8b2a-1c3d5e7f9a0b'
  it('reads a valid id from the cookie string', () => {
    expect(readVid(`a=1; noodle-vid=${id}; b=2`)).toBe(id)
    expect(readVid(`noodle-vid=${id}`)).toBe(id)
  })
  it('rejects missing or tampered values', () => {
    expect(readVid('a=1')).toBe(null)
    expect(readVid('noodle-vid=<script>')).toBe(null)
  })
})

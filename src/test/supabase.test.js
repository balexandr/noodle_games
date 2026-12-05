import { afterEach, describe, expect, it, vi } from 'vitest'
import { cookieAuthStorage, getDeviceId, supabase, trimSession } from '../lib/supabase'

const session = {
  access_token: 'at',
  refresh_token: 'rt',
  expires_at: 123,
  expires_in: 3600,
  token_type: 'bearer',
  provider_token: 'drop-me',
  user: { id: 'u1', aud: 'authenticated', role: 'authenticated', email: 'a@b.co', user_metadata: { avatar_url: 'x' }, identities: [{}] },
}

describe('supabase client', () => {
  it('is disabled without env config (no network in tests)', () => {
    expect(supabase).toBeNull()
  })
})

describe('trimSession', () => {
  it('keeps only the fields a session needs', () => {
    expect(trimSession(session)).toEqual({
      access_token: 'at',
      refresh_token: 'rt',
      expires_at: 123,
      expires_in: 3600,
      token_type: 'bearer',
      user: { id: 'u1', aud: 'authenticated', role: 'authenticated', email: 'a@b.co' },
    })
  })

  it('handles a missing user', () => {
    expect(trimSession({ access_token: 'at' }).user).toBeNull()
  })
})

describe('cookieAuthStorage', () => {
  afterEach(() => cookieAuthStorage.removeItem())

  it('round-trips a trimmed session through the noodle_session cookie', () => {
    expect(cookieAuthStorage.getItem()).toBeNull()
    cookieAuthStorage.setItem('ignored', JSON.stringify(session))
    expect(document.cookie).toContain('noodle_session=')
    expect(JSON.parse(cookieAuthStorage.getItem())).toEqual(trimSession(session))
  })

  it('removes the cookie', () => {
    cookieAuthStorage.setItem('ignored', JSON.stringify(session))
    cookieAuthStorage.removeItem()
    expect(cookieAuthStorage.getItem()).toBeNull()
  })

  it('ignores unparseable values', () => {
    cookieAuthStorage.setItem('ignored', 'not json')
    expect(cookieAuthStorage.getItem()).toBeNull()
  })
})

describe('getDeviceId', () => {
  it('creates a uuid once and reuses it from localStorage', () => {
    const id = getDeviceId()
    expect(id).toMatch(/^[0-9a-f-]{36}$/)
    expect(localStorage.getItem('noodle-device-id')).toBe(id)
    expect(getDeviceId()).toBe(id)
  })
})

describe('getDeviceId without localStorage', () => {
  afterEach(() => vi.restoreAllMocks())

  it('falls back to a stable in-memory id instead of throwing', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked') })
    const id = getDeviceId()
    expect(id).toMatch(/^[0-9a-f-]{36}$/)
    expect(getDeviceId()).toBe(id)
  })
})

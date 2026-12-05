import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Cross-subdomain auth session storage (see LEADERBOARD_DESIGN.md's
// "All-Time Leaderboard (accounts)" section). The hub is the only place
// that runs the actual OAuth flow (via /login, /auth/callback), so the
// session it creates has to land somewhere every other subdomain can read
// it from. localStorage doesn't cross subdomains, so it lives in a cookie
// scoped to .noodlegames.co instead. The accepted tradeoff (not HttpOnly,
// since the client needs to read it) is written up in that doc.
const SESSION_COOKIE = 'noodle_session'

function cookieDomainAttr() {
  return typeof location !== 'undefined' && location.hostname.endsWith('noodlegames.co')
    ? '; domain=.noodlegames.co'
    : ''
}

// Google/GitHub OAuth sessions carry bulky profile data (full avatar URL,
// duplicated identities array, a provider API token) this app never reads.
// Storing all of it pushed the cookie past the browser's ~4KB limit, which
// gets silently refused rather than truncated. Keep only what a session
// needs to keep working.
export function trimSession(session) {
  return {
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    expires_at: session.expires_at,
    expires_in: session.expires_in,
    token_type: session.token_type,
    user: session.user
      ? { id: session.user.id, aud: session.user.aud, role: session.user.role, email: session.user.email }
      : null,
  }
}

export const cookieAuthStorage = {
  getItem() {
    try {
      const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE}=([^;]*)`))
      return match ? decodeURIComponent(match[1]) : null
    } catch {
      return null
    }
  },
  setItem(_key, value) {
    try {
      const trimmed = trimSession(JSON.parse(value))
      const secure = location.protocol === 'https:' ? '; secure' : ''
      document.cookie = `${SESSION_COOKIE}=${encodeURIComponent(JSON.stringify(trimmed))}; max-age=8640000; path=/; samesite=lax${cookieDomainAttr()}${secure}`
    } catch {}
  },
  removeItem() {
    try {
      document.cookie = `${SESSION_COOKIE}=; max-age=0; path=/; samesite=lax${cookieDomainAttr()}`
    } catch {}
  },
}

export const supabase = url && anonKey
  ? createClient(url, anonKey, { auth: { storage: cookieAuthStorage } })
  : null

// Logged-out client for public data (rating averages). Signed-in visitors
// run as Postgres role `authenticated`, and a view granted only to `anon`
// came back as permission denied, leaving the ratings blank. Public reads
// never need the session, so they never carry it.
export const publicSupabase = url && anonKey
  ? createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'noodle-public' },
    })
  : null

// One rating per device. If localStorage is unavailable (blocked storage,
// some private modes), fall back to an id that lasts for this page load.
const DEVICE_ID_KEY = 'noodle-device-id'
let memoryDeviceId = null

export function getDeviceId() {
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY)
    if (!id) {
      id = crypto.randomUUID()
      localStorage.setItem(DEVICE_ID_KEY, id)
    }
    return id
  } catch {
    memoryDeviceId ??= crypto.randomUUID()
    return memoryDeviceId
  }
}

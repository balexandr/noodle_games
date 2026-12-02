import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Cross-subdomain auth session storage — see LEADERBOARD_DESIGN.md's
// "All-Time Leaderboard (accounts)" section. The hub is the only place
// that runs the actual OAuth flow (via /login, /auth/callback), so the
// session it creates here has to land somewhere every other
// subdomain can read it from — localStorage wouldn't cross subdomains.
// This persists it in a cookie scoped to .noodlegames.co instead.
// Accepted tradeoff (not HttpOnly, since the client needs to read it)
// is written up in that doc.
const SESSION_COOKIE = 'noodle_session'

function cookieDomain() {
  return typeof location !== 'undefined' && location.hostname.endsWith('noodlegames.co')
    ? '.noodlegames.co'
    : ''
}

const cookieAuthStorage = {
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
      // Google/GitHub OAuth sessions carry a lot of bulky profile data
      // (full avatar URL, duplicated identities array, a separate
      // provider API token) this app never reads — Avatar.jsx and
      // player_profiles.display_name replace all of it. Keeping the
      // full session JSON pushed well past a browser's ~4KB per-cookie
      // limit, which gets silently REFUSED rather than truncated, so
      // nothing was ever actually getting stored. Strip to just what a
      // session needs to keep working.
      const parsed = JSON.parse(value)
      const trimmed = {
        access_token: parsed.access_token,
        refresh_token: parsed.refresh_token,
        expires_at: parsed.expires_at,
        expires_in: parsed.expires_in,
        token_type: parsed.token_type,
        user: parsed.user
          ? { id: parsed.user.id, aud: parsed.user.aud, role: parsed.user.role, email: parsed.user.email }
          : null,
      }
      const domain = cookieDomain()
      const secure = location.protocol === 'https:' ? '; secure' : ''
      document.cookie = `${SESSION_COOKIE}=${encodeURIComponent(JSON.stringify(trimmed))}; max-age=8640000; path=/; samesite=lax${domain ? `; domain=${domain}` : ''}${secure}`
    } catch {}
  },
  removeItem() {
    try {
      const domain = cookieDomain()
      document.cookie = `${SESSION_COOKIE}=; max-age=0; path=/; samesite=lax${domain ? `; domain=${domain}` : ''}`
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

export function getDeviceId() {
  const key = 'noodle-device-id'
  let id = localStorage.getItem(key)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(key, id)
  }
  return id
}

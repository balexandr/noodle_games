import { supabase } from './supabase'
import { isInstalled } from '../utils/installed'

// Daily reminder (web push). See NOTIFICATIONS_DESIGN.md.
// The public VAPID key is public by design; the private one is a GitHub secret.
export const VAPID_PUBLIC_KEY = 'BA6uuSMR93rqnqqpRhNOGG9aGuBiiAoYaBjcfIozF5v7tDOyxdIi8sVnYRbfHVr4azuY2KKYePdzF1aV5d8w_JI'
export const REMINDER_HOURS = [8, 12, 19]
const HOUR_KEY = 'noodle-reminder-hour'

export function isIOS(ua = navigator.userAgent, maxTouch = navigator.maxTouchPoints) {
  // iPadOS reports itself as a Mac; touch points give it away.
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && maxTouch > 1)
}

// iPhone only allows push from a home-screen app (iOS 16.4+).
export function pushSupported() {
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return false
    if (isIOS() && !isInstalled()) return false
    return true
  } catch {
    return false
  }
}

export function registerServiceWorker() {
  try {
    if (!('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  } catch { /* never break the page */ }
}

export function hourLabel(hour) {
  const h = hour % 12 || 12
  return `${h} ${hour < 12 ? 'AM' : 'PM'}`
}

export function savedHour() {
  try {
    const h = Number(localStorage.getItem(HOUR_KEY))
    return REMINDER_HOURS.includes(h) ? h : null
  } catch {
    return null
  }
}

function base64UrlToBytes(base64) {
  const pad = '='.repeat((4 - (base64.length % 4)) % 4)
  const raw = atob((base64 + pad).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}

async function registration() {
  return navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready)
}

export async function currentSubscription() {
  if (!pushSupported()) return null
  const reg = await registration()
  return reg.pushManager.getSubscription()
}

// Must be called from a tap (iOS requires it for the permission prompt).
// Returns 'on' | 'denied' | 'error'.
export async function turnOn(hour) {
  try {
    const permission = await Notification.requestPermission()
    if (permission !== 'granted') return 'denied'
    const reg = await registration()
    const sub = (await reg.pushManager.getSubscription())
      || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: base64UrlToBytes(VAPID_PUBLIC_KEY) }))
    const json = sub.toJSON()
    const { error } = await supabase.rpc('push_subscribe', {
      p_endpoint: json.endpoint,
      p_p256dh: json.keys.p256dh,
      p_auth: json.keys.auth,
      p_hour: hour,
      p_tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York',
    })
    if (error) return 'error'
    try { localStorage.setItem(HOUR_KEY, String(hour)) } catch { /* blocked storage */ }
    return 'on'
  } catch {
    return 'error'
  }
}

export async function turnOff() {
  try {
    const sub = await currentSubscription()
    if (sub) {
      await supabase.rpc('push_unsubscribe', { p_endpoint: sub.endpoint })
      await sub.unsubscribe()
    }
  } catch { /* already gone */ }
  try { localStorage.removeItem(HOUR_KEY) } catch { /* blocked storage */ }
}

// Tells the sender whether today's puzzles are already played and the
// current streak, so it can skip or personalize the reminder.
// safeDay: today once today's games count toward the streak; left: games
// still needed today (for the 9 PM streak warning).
export async function reportProgress(playedDay, streak, safeDay = null, left = null) {
  try {
    const sub = await currentSubscription()
    if (!sub || !supabase) return
    await supabase.rpc('push_touch', {
      p_endpoint: sub.endpoint, p_played_day: playedDay, p_streak: streak, p_safe_day: safeDay, p_left: left,
    })
  } catch { /* best effort */ }
}

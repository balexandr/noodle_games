// Home screen tip rules (NOTIFICATIONS_DESIGN.md).
const DAYS_KEY = 'noodle-hub-days'
const DISMISS_KEY = 'noodle-install-tip-dismissed'
export const SNOOZE_DAYS = 14

function read(key) {
  try { return localStorage.getItem(key) } catch { return null }
}
function write(key, value) {
  try { localStorage.setItem(key, value) } catch { /* blocked storage */ }
}

// Adds today to the list of distinct days the hub was opened (last 10).
export function recordHubDay(today, stored = read(DAYS_KEY)) {
  let days = []
  try { days = JSON.parse(stored) || [] } catch { days = [] }
  if (!Array.isArray(days)) days = []
  if (!days.includes(today)) days = [...days, today].slice(-10)
  write(DAYS_KEY, JSON.stringify(days))
  return days
}

function daysBetween(a, b) {
  return Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5)
}

// platform: 'ios' | 'android' | 'other'
export function shouldShowInstallTip({ installed, platform, canPrompt, dayCount, dismissedOn, today }) {
  if (installed || dayCount < 2) return false
  if (platform === 'ios') { /* text steps always work */ }
  else if (!(platform === 'android' && canPrompt)) return false
  if (dismissedOn && daysBetween(dismissedOn, today) < SNOOZE_DAYS) return false
  return true
}

export function dismissedOn() {
  return read(DISMISS_KEY)
}

export function dismissTip(today) {
  write(DISMISS_KEY, today)
}

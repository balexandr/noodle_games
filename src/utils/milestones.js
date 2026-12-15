// Streak milestones (HUB_APP.md "Streak milestones").
export const MILESTONES = [7, 14, 30, 50, 100, 200, 365]
const SEEN_KEY = 'noodle-milestones-seen'

export function readSeen(raw) {
  try {
    const list = JSON.parse(raw)
    return Array.isArray(list) ? list.filter(Number.isInteger) : []
  } catch {
    return []
  }
}

// Highest milestone reached in the last 2 days that hasn't been shown, or null.
export function milestoneToShow(count, seen) {
  const reached = MILESTONES.filter((m) => m <= count && count - m <= 2 && !seen.includes(m))
  return reached.length ? reached[reached.length - 1] : null
}

export function loadSeen() {
  try { return readSeen(localStorage.getItem(SEEN_KEY)) } catch { return [] }
}

export function markSeen(m) {
  try { localStorage.setItem(SEEN_KEY, JSON.stringify([...new Set([...loadSeen(), m])])) } catch { /* blocked storage */ }
}

export function milestoneShareText(m) {
  return `Noodle Games: ${m}-day streak 🔥`
}

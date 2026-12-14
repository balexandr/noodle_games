// Reminder text (NOTIFICATIONS_DESIGN.md). No dependencies so the hub tests can import it.
export function reminderBody({ streak, played_day: playedDay, local_day: today }) {
  const yesterday = new Date(Date.parse(`${today}T12:00:00Z`) - 864e5).toISOString().slice(0, 10)
  if (streak > 0 && playedDay === yesterday) {
    return `Keep your ${streak}-day streak going. Today's puzzles are ready.`
  }
  return "Today's puzzles are ready. 12 quick games, a few minutes each."
}

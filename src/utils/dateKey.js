// The daily puzzle day every NoodleGame uses: a YYYY-MM-DD key in New York time.
export function getTodayKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(date)
}

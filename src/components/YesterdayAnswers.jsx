import { useState } from 'react'
import { addDays, getTodayKey } from '../utils/dateKey'
import './YesterdayAnswers.css'

// Each game with a text answer serves /answers.json ({ date: text }).
// Fetched only when the section is opened, so page load stays light.
export async function fetchYesterday(games, dateKey, fetchImpl = fetch) {
  const results = await Promise.all(games.map(async (g) => {
    try {
      const res = await fetchImpl(`${g.url}/answers.json`)
      if (!res.ok) return null
      const answers = await res.json()
      return answers[dateKey] ? { id: g.id, title: g.title, answer: answers[dateKey] } : null
    } catch {
      return null
    }
  }))
  return results.filter(Boolean)
}

function YesterdayAnswers({ games }) {
  const [rows, setRows] = useState(null) // null = not loaded yet
  const [loading, setLoading] = useState(false)
  const withAnswers = games.filter((g) => g.answers && g.status === 'active' && g.url)

  const onToggle = (e) => {
    if (!e.currentTarget.open || rows || loading) return
    setLoading(true)
    fetchYesterday(withAnswers, addDays(getTodayKey(), -1)).then((r) => {
      setRows(r)
      setLoading(false)
    })
  }

  if (!withAnswers.length) return null

  return (
    <details className="yesterday" onToggle={onToggle}>
      <summary className="yesterday__summary">Yesterday&apos;s answers</summary>
      <div className="yesterday__body">
        {loading && <p className="yesterday__note">Loading...</p>}
        {rows && rows.length === 0 && <p className="yesterday__note">Couldn&apos;t load answers. Try again later.</p>}
        {rows && rows.length > 0 && (
          <dl className="yesterday__list">
            {rows.map((r) => (
              <div key={r.id} className="yesterday__row">
                <dt>{r.title}</dt>
                <dd>{r.answer}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </details>
  )
}

export default YesterdayAnswers

import { useEffect, useState } from 'react'
import './AllDone.css'

// Every game finished today: a banner, plus a one-time confetti burst per day.
const COLORS = ['#ff6b35', '#ffc947', '#4ade80', '#06b6d4', '#3b82f6', '#f43f5e', '#14b8a6']
const PIECES = 48

function AllDone({ total, dateKey }) {
  const [burst, setBurst] = useState(false)

  useEffect(() => {
    const key = `noodle-alldone-${dateKey}`
    let seen = false
    try { seen = localStorage.getItem(key) === '1'; localStorage.setItem(key, '1') } catch {}
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (seen || reduced) return
    setBurst(true)
    const t = setTimeout(() => setBurst(false), 3200)
    return () => clearTimeout(t)
  }, [dateKey])

  return (
    <>
      <p className="all-done" role="status">
        <span className="all-done__big">{total} for {total}!</span> Every puzzle done today. Your noodle thanks you.
      </p>
      {burst && (
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: PIECES }, (_, i) => (
            <span
              key={i}
              style={{
                '--x': `${Math.random() * 100}vw`,
                '--drift': `${(Math.random() - 0.5) * 30}vw`,
                '--spin': `${(Math.random() - 0.5) * 1440}deg`,
                '--delay': `${Math.random() * 0.6}s`,
                '--dur': `${2 + Math.random() * 1}s`,
                background: COLORS[i % COLORS.length],
              }}
            />
          ))}
        </div>
      )}
    </>
  )
}

export default AllDone

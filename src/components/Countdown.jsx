import { useEffect, useState } from 'react'
import { msUntilNextPuzzles, formatCountdown } from '../utils/dateKey'
import './Countdown.css'

// Ticks once a second. Wraps to ~24h on its own at ET midnight.
function Countdown({ className = '' }) {
  const [ms, setMs] = useState(() => msUntilNextPuzzles())

  useEffect(() => {
    const tick = () => setMs(msUntilNextPuzzles())
    const id = setInterval(tick, 1000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])

  const text = formatCountdown(ms)
  const [h, m] = text.split(':').map(Number)

  return (
    <p className={`countdown ${className}`}>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
        <circle cx="12" cy="13" r="8" stroke="currentColor" strokeWidth="2" />
        <path d="M12 9v4l2.5 2M10 2.5h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>New puzzles in</span>
      {/* Screen readers get a calm hours/minutes label, not a per-second ticker. */}
      <time className="countdown__time" aria-label={`${h} hours ${m} minutes`}>{text}</time>
    </p>
  )
}

export default Countdown

import { useState } from 'react'
import { shareText } from '../utils/shareText'
import './TodayStatus.css'

function FlameIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
      <path
        d="M12 3c.5 3-2.5 4.5-2.5 7.5A2.5 2.5 0 0 0 12 13c1.6 0 2.4-1.3 2-3 2.2 1.4 4 3.7 4 6.5A6 6 0 0 1 6 16.5C6 11 11 9 12 3Z"
        fill="currentColor"
      />
    </svg>
  )
}

// "5-day streak" once today counts; otherwise how many more games today
// keeps (or starts) it.
export function streakLine({ count, playedToday, todayDone, goal, graceUsedThisWeek }) {
  const left = Math.max(0, goal - todayDone)
  const more = `${left} more game${left === 1 ? '' : 's'}`
  const saved = graceUsedThisWeek && count > 0 ? ' (saved by this week\'s grace day)' : ''
  if (playedToday) return `${count}-day streak${saved}`
  if (count > 0) return `${count}-day streak${saved}, finish ${more} today to keep it`
  return `${todayDone} of ${goal} games toward a streak`
}

// Today's progress, the cross-game streak, and Share all (HUB_APP.md phase 2).
function TodayStatus({ doneCount, total, streak, getShareText, showProgress = true }) {
  const [copied, setCopied] = useState(false)

  const share = async () => {
    const text = getShareText()
    if (!text) return
    if ((await shareText(text)) === 'shared') return
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <div className="today-status">
      <div className="today-status__lines">
        {showProgress && <p className="today-status__progress">{doneCount} of {total} done today</p>}
        {(streak.count > 0 || streak.todayDone > 0) && (
          <p className="today-status__streak">
            <FlameIcon />
            {streakLine(streak)}
          </p>
        )}
      </div>
      {doneCount > 0 && (
        <button type="button" className="today-status__share" onClick={share}>
          {copied ? 'Copied' : 'Share all'}
        </button>
      )}
    </div>
  )
}

export default TodayStatus

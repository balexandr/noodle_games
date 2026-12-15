import { useEffect, useState } from 'react'
import { loadSeen, markSeen, milestoneToShow, milestoneShareText } from '../utils/milestones'
import { shareText } from '../utils/shareText'
import './AllDone.css'
import './Milestone.css'

const COLORS = ['#ff6b35', '#ffc947', '#4ade80', '#06b6d4', '#3b82f6', '#f43f5e', '#14b8a6']

// One-time celebration when the cross-game streak hits 7, 14, 30... days.
function Milestone({ count }) {
  const [shown, setShown] = useState(null)
  const [burst, setBurst] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (shown) return
    const m = milestoneToShow(count, loadSeen())
    if (!m) return
    markSeen(m)
    setShown(m)
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) setBurst(true)
  }, [count, shown])

  useEffect(() => {
    if (!burst) return
    const t = setTimeout(() => setBurst(false), 3200)
    return () => clearTimeout(t)
  }, [burst])

  if (!shown) return null

  const share = async () => {
    if ((await shareText(milestoneShareText(shown))) === 'shared') return
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <>
      <div className="milestone" role="status">
        <span className="milestone__num">{shown}</span>
        <div className="milestone__body">
          <p className="milestone__title">{shown}-day streak!</p>
          <p className="milestone__text">That&apos;s {shown} days in a row. Your noodle is in great shape.</p>
        </div>
        <div className="milestone__actions">
          <button type="button" className="milestone__share" onClick={share}>{copied ? 'Copied' : 'Share'}</button>
          <button type="button" className="milestone__close" onClick={() => setShown(null)} aria-label="Close">×</button>
        </div>
      </div>
      {burst && (
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: 48 }, (_, i) => (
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

export default Milestone

import { useEffect, useState } from 'react'
import { REMINDER_HOURS, hourLabel, pushSupported, currentSubscription, savedHour, turnOn, turnOff, reportProgress } from '../lib/push'
import './Reminder.css'

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
      <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M10 20a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

// Daily reminder card (NOTIFICATIONS_DESIGN.md). Hidden where push can't work.
function Reminder({ playedDay, streak, safeDay = null, left = null }) {
  const [supported] = useState(() => pushSupported())
  const [state, setState] = useState('loading') // loading | off | on | denied | picking
  const [hour, setHour] = useState(() => savedHour() ?? REMINDER_HOURS[0])
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!supported) return
    if (Notification.permission === 'denied') { setState('denied'); return }
    currentSubscription().then(
      (sub) => setState(sub && savedHour() !== null ? 'on' : 'off'),
      () => setState('off'),
    )
  }, [supported])

  useEffect(() => {
    if (state === 'on') reportProgress(playedDay, streak, safeDay, left)
  }, [state, playedDay, streak, safeDay, left])

  if (!supported || state === 'loading') return null

  const enable = async (h) => {
    setBusy(true)
    setFailed(false)
    const result = await turnOn(h)
    setBusy(false)
    if (result === 'on') { setHour(h); setState('on') }
    else if (result === 'denied') setState('denied')
    else setFailed(true)
  }

  const disable = async () => {
    setBusy(true)
    await turnOff()
    setBusy(false)
    setState('off')
  }

  if (state === 'denied') {
    return (
      <div className="reminder reminder--muted">
        <BellIcon />
        <span>Reminders are blocked. Turn on notifications for NoodleGames in your device or browser settings.</span>
      </div>
    )
  }

  if (state === 'on') {
    return (
      <div className="reminder">
        <BellIcon />
        <span className="reminder__text">
          Daily reminder at {hourLabel(hour)}
          <span className="reminder__sub">Plus a heads-up at 9 PM if your streak is about to end.</span>
        </span>
        <div className="reminder__actions">
          <button type="button" className="reminder__link" onClick={() => setState('picking')} disabled={busy}>Change</button>
          <button type="button" className="reminder__link" onClick={disable} disabled={busy}>Turn off</button>
        </div>
      </div>
    )
  }

  if (state === 'picking') {
    return (
      <div className="reminder">
        <BellIcon />
        <span className="reminder__text">Remind me at</span>
        <div className="reminder__actions" role="group" aria-label="Reminder time">
          {REMINDER_HOURS.map((h) => (
            <button key={h} type="button" className="reminder__time" onClick={() => enable(h)} disabled={busy}>
              {hourLabel(h)}
            </button>
          ))}
          <button type="button" className="reminder__link" onClick={() => setState(savedHour() !== null ? 'on' : 'off')} disabled={busy}>
            Cancel
          </button>
        </div>
        {failed && <p className="reminder__error">Couldn&apos;t turn it on. Try again.</p>}
      </div>
    )
  }

  return (
    <div className="reminder">
      <BellIcon />
      <span className="reminder__text">Get a nudge when new puzzles drop</span>
      <div className="reminder__actions">
        <button type="button" className="reminder__btn" onClick={() => setState('picking')}>Remind me daily</button>
      </div>
    </div>
  )
}

export default Reminder

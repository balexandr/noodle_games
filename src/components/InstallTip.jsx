import { useEffect, useState } from 'react'
import { isInstalled } from '../utils/installed'
import { isIOS } from '../lib/push'
import { getTodayKey } from '../utils/dateKey'
import { recordHubDay, shouldShowInstallTip, dismissedOn, dismissTip } from '../utils/installTip'
import { NoodleLogoIcon } from './NoodleLogo'
import './InstallTip.css'

function ShareGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-label="Share" role="img" className="install-tip__glyph">
      <path d="M12 3v12M8 7l4-4 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function platform() {
  if (isIOS()) return 'ios'
  if (/Android/.test(navigator.userAgent)) return 'android'
  return 'other'
}

// "Add to Home Screen" nudge for phone browsers, from the 2nd day on.
function InstallTip() {
  const [today] = useState(() => getTodayKey())
  const [dayCount] = useState(() => recordHubDay(today).length)
  const [prompt, setPrompt] = useState(null)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setPrompt(e) }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  const os = platform()
  const show = !hidden && shouldShowInstallTip({
    installed: isInstalled(), platform: os, canPrompt: !!prompt, dayCount, dismissedOn: dismissedOn(), today,
  })
  if (!show) return null

  const dismiss = () => { dismissTip(today); setHidden(true) }
  const install = async () => {
    prompt.prompt()
    try { await prompt.userChoice } catch { /* ignore */ }
    setPrompt(null)
    setHidden(true)
  }

  return (
    <section className="install-tip-wrap">
      <div className="container">
        <div className="install-tip" role="note">
          <NoodleLogoIcon size={34} />
          <div className="install-tip__body">
            <p className="install-tip__title">Add NoodleGames to your Home Screen</p>
            {os === 'ios' ? (
              <p className="install-tip__text">
                Tap <ShareGlyph /> Share, then <strong>Add to Home Screen</strong>. One tap to play every day, and you can turn on a daily reminder.
              </p>
            ) : (
              <p className="install-tip__text">One tap to play every day, and you can turn on a daily reminder.</p>
            )}
          </div>
          <div className="install-tip__actions">
            {os === 'android' && prompt && (
              <button type="button" className="install-tip__btn" onClick={install}>Install</button>
            )}
            <button type="button" className="install-tip__later" onClick={dismiss}>Not now</button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default InstallTip

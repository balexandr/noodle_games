import { useEffect, useState } from 'react'
import { readCompletedToday } from '../utils/completedToday'

// Re-reads when the hub becomes visible again, so finishing a game and
// coming back (tab switch, or Done on the installed app's in-app browser)
// updates the checks without a reload.
export function useCompletedToday(gameIds) {
  const [done, setDone] = useState(() => readCompletedToday(gameIds))

  useEffect(() => {
    const refresh = () => setDone(readCompletedToday(gameIds))
    const onVisible = () => { if (document.visibilityState === 'visible') refresh() }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('pageshow', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('pageshow', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [gameIds])

  return done
}

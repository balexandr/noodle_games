import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuthUser } from './useAuthUser'
import { getTodayKey } from '../utils/dateKey'
import { computeStreak, recordSeenDays } from '../utils/streak'

// Cross-game daily streak: the hub's local log, plus game_history dates when
// signed in. `refreshKey` changes when today's finished games change.
export function useStreak(gameIds, refreshKey) {
  const user = useAuthUser()
  const [localDays, setLocalDays] = useState(() => recordSeenDays(gameIds))
  const [serverDays, setServerDays] = useState([])

  useEffect(() => {
    setLocalDays(recordSeenDays(gameIds))
  }, [gameIds, refreshKey])

  useEffect(() => {
    if (!user || !supabase) {
      setServerDays([])
      return undefined
    }
    let live = true
    supabase
      .from('game_history')
      .select('date')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(400)
      .then(({ data, error }) => {
        if (live && !error && data) setServerDays(data.map((row) => row.date))
      })
    return () => { live = false }
  }, [user, refreshKey])

  return computeStreak([...localDays, ...serverDays], getTodayKey())
}

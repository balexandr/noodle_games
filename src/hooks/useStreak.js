import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuthUser } from './useAuthUser'
import { getTodayKey } from '../utils/dateKey'
import { computeStreak, recordSeenDays, mergeDayGames } from '../utils/streak'

// Cross-game daily streak: the hub's local log, plus game_history (date,
// game) rows when signed in. A day counts at STREAK_GOAL different games. `refreshKey` changes when today's finished games change.
export function useStreak(gameIds, refreshKey) {
  const user = useAuthUser()
  const [localDays, setLocalDays] = useState(() => recordSeenDays(gameIds))
  const [serverDays, setServerDays] = useState({})

  useEffect(() => {
    setLocalDays(recordSeenDays(gameIds))
  }, [gameIds, refreshKey])

  useEffect(() => {
    if (!user || !supabase) {
      setServerDays({})
      return undefined
    }
    let live = true
    supabase
      .from('game_history')
      .select('date, game_id')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(4000)
      .then(({ data, error }) => {
        if (!live || error || !data) return
        const days = {}
        for (const { date, game_id: id } of data) (days[date] ||= []).push(id)
        setServerDays(days)
      })
    return () => { live = false }
  }, [user, refreshKey])

  const today = getTodayKey()
  return { ...computeStreak(mergeDayGames(localDays, serverDays), today), serverToday: serverDays[today] || [] }
}

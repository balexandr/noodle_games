import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// undefined = still checking, null = signed out, otherwise the Supabase user.
export function useAuthUser() {
  const [user, setUser] = useState(undefined)

  useEffect(() => {
    if (!supabase) {
      setUser(null)
      return
    }
    supabase.auth.getUser().then(({ data }) => setUser(data?.user ?? null))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  return user
}

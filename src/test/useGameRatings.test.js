import { describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'

const upsert = vi.fn(async () => ({ error: null }))
const statsRows = [
  { game_id: 'knot', avg_rating: '4.25', rating_count: 4 },
  { game_id: 'realm', avg_rating: '3', rating_count: 1 },
]

function statsQuery() {
  const q = {
    select: () => q,
    eq: (_col, id) => {
      q.single = statsRows.find((r) => r.game_id === id)
      return q
    },
    maybeSingle: async () => ({ data: { avg_rating: '4.5', rating_count: q.single.rating_count + 1 }, error: null }),
    then: (resolve) => resolve({ data: statsRows, error: null }),
  }
  return q
}

vi.mock('../lib/supabase', () => ({
  supabase: { from: () => ({ upsert }) },
  publicSupabase: { from: () => statsQuery() },
  getDeviceId: () => 'device-1',
}))

const { useGameRatings } = await import('../hooks/useGameRatings')

describe('useGameRatings', () => {
  it('loads averages as numbers keyed by game id', async () => {
    const { result } = renderHook(() => useGameRatings())
    await waitFor(() => expect(result.current.loaded).toBe(true))
    expect(result.current.stats).toEqual({
      knot: { avg: 4.25, count: 4 },
      realm: { avg: 3, count: 1 },
    })
  })

  it('upserts one rating per device and refreshes that game', async () => {
    const { result } = renderHook(() => useGameRatings())
    await waitFor(() => expect(result.current.loaded).toBe(true))
    await act(() => result.current.submitRating('knot', 5))

    expect(upsert).toHaveBeenCalledWith(
      expect.objectContaining({ game_id: 'knot', device_id: 'device-1', rating: 5 }),
      { onConflict: 'game_id,device_id' },
    )
    expect(result.current.stats.knot).toEqual({ avg: 4.5, count: 5 })
    expect(result.current.stats.realm).toEqual({ avg: 3, count: 1 })
  })
})

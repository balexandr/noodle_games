import { describe, expect, it, vi } from 'vitest'
import { fetchYesterday } from '../components/YesterdayAnswers'

const g = (id) => ({ id, title: id.toUpperCase(), url: `https://${id}.example` })

describe('fetchYesterday', () => {
  it('returns each game\'s answer for the date and skips failures', async () => {
    const fetchImpl = vi.fn(async (url) => {
      if (url.startsWith('https://a.')) return { ok: true, json: async () => ({ '2026-12-08': 'GOAT' }) }
      if (url.startsWith('https://b.')) return { ok: false }
      if (url.startsWith('https://c.')) throw new Error('offline')
      return { ok: true, json: async () => ({ '2026-12-07': 'OLD' }) }
    })
    const rows = await fetchYesterday([g('a'), g('b'), g('c'), g('d')], '2026-12-08', fetchImpl)
    expect(rows).toEqual([{ id: 'a', title: 'A', answer: 'GOAT' }])
    expect(fetchImpl).toHaveBeenCalledWith('https://a.example/answers.json')
  })
})

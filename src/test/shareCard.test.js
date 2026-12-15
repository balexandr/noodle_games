import { describe, it, expect } from 'vitest'
import { summarizeShare } from '../utils/shareCard'
import { shareTiles } from '../utils/shareAll'

describe('summarizeShare', () => {
  it('drops the game name, number and emoji grids', () => {
    expect(summarizeShare('Sequence #5 2/3\n\n🟩🟨⬜\n🟩🟩🟩')).toEqual(['2/3'])
    expect(summarizeShare('Hunch #12 3/5\n🟥🟥🟩⬜⬜')).toEqual(['3/5'])
  })

  it('keeps a detail line with words or numbers', () => {
    expect(summarizeShare('Splice #40 ⭐⭐⭐\n4 words • clean • 01:20')).toEqual(['⭐⭐⭐', '4 words • clean • 01:20'])
    expect(summarizeShare('Tandem #9 🤝\n16 pairs in 5:00')).toEqual(['🤝', '16 pairs in 5:00'])
    expect(summarizeShare('Chain Link #3 01:12')).toEqual(['01:12'])
  })

  it('ignores link lines and empty text', () => {
    expect(summarizeShare('Realm #2 🏰 00:45\nPlay at realm.noodlegames.co today')).toEqual(['🏰 00:45'])
    expect(summarizeShare('')).toEqual([])
  })
})

describe('shareTiles', () => {
  const games = [{ id: 'hunch', title: 'Hunch' }, { id: 'chain-link', title: 'Chain Link' }, { id: 'splice', title: 'Splice' }]
  const cookie = (id, v) => `noodle-share-${id}=${encodeURIComponent(JSON.stringify(v))}`

  it('lists every game in roster order, played or not', () => {
    const c = [cookie('hunch', { date: '2026-12-15', text: 'Hunch #1 2/5' }), cookie('chainlink', { date: '2026-12-14', text: 'old' })].join('; ')
    expect(shareTiles(games, c, '2026-12-15')).toEqual([
      { id: 'chain-link', title: 'Chain Link', text: null },
      { id: 'hunch', title: 'Hunch', text: 'Hunch #1 2/5' },
      { id: 'splice', title: 'Splice', text: null },
    ])
  })
})

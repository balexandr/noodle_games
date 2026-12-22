import { describe, expect, it } from 'vitest'
import { games } from '../data/games'
import { GAME_ICONS } from '../components/GameIcons'

const ACTIVE_IDS = ['sequence', 'chain-link', 'hunch', 'knot', 'pathways', 'quill', 'realm', 'tandem', 'tumble', 'roam', 'taper', 'splice']
const REMOVED_IDS = ['odd-one-out', 'odd_one_out', 'weave', 'mirror', 'squint']
const KNOWN_TAGS = ['Logic', 'Words', 'Trivia', 'Geography', 'Daily']

describe('games data', () => {
  it('lists exactly the active hub games', () => {
    expect(games.map((g) => g.id).sort()).toEqual([...ACTIVE_IDS].sort())
  })

  it('has no removed games', () => {
    for (const id of REMOVED_IDS) expect(games.some((g) => g.id === id)).toBe(false)
  })

  it('has unique ids, titles and urls', () => {
    for (const key of ['id', 'title', 'url']) {
      const values = games.map((g) => g[key])
      expect(new Set(values).size).toBe(values.length)
    }
  })

  it.each(games)('$id has valid fields', (game) => {
    expect(game.id).toMatch(/^[a-z]+(-[a-z]+)*$/)
    expect(game.title.trim()).not.toBe('')
    expect(game.description.trim()).not.toBe('')
    expect(game.description).not.toContain('\u2014')
    expect(['active', 'soon']).toContain(game.status)

    const url = new URL(game.url)
    expect(url.protocol).toBe('https:')
    expect(url.hostname).toMatch(/^[a-z]+\.noodlegames\.co$/)
    expect(url.pathname).toBe('/')

    expect(game.launched).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(new Date(`${game.launched}T00:00:00Z`).toISOString().slice(0, 10)).toBe(game.launched)

    expect(game.tags.length).toBeGreaterThan(0)
    for (const tag of game.tags) expect(KNOWN_TAGS).toContain(tag)
    expect(new Set(game.tags).size).toBe(game.tags.length)
  })

  it('every game has an icon and every icon has a game', () => {
    const ids = games.map((g) => g.id).sort()
    expect(Object.keys(GAME_ICONS).sort()).toEqual(ids)
    for (const id of ids) expect(typeof GAME_ICONS[id]).toBe('function')
  })
})

describe('play-time estimates', () => {
  it('every active game has a whole-minute estimate', () => {
    for (const g of games.filter((x) => x.status === 'active')) {
      expect(Number.isInteger(g.minutes) && g.minutes >= 1, g.id).toBe(true)
    }
  })
})

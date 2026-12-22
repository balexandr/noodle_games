import { describe, it, expect } from 'vitest'
import { bestResults } from '../utils/bestResults'

const row = (game_id, date, score_display, outcome = 'won') => ({ game_id, date, outcome, score_display })
const best = (rows, id) => bestResults(rows, [id])[id].best?.score_display ?? null

describe('bestResults', () => {
  it('time games: fastest wins, including minutes past 99', () => {
    expect(best([row('realm', '2026-12-01', '02:14'), row('realm', '2026-12-02', '01:59'), row('realm', '2026-12-03', '100:00')], 'realm')).toBe('01:59')
  })

  it("Quill's size suffix doesn't break parsing", () => {
    expect(best([row('quill', '2026-12-01', '03:10 · 6x6'), row('quill', '2026-12-02', '02:40 · 5x5')], 'quill')).toBe('02:40 · 5x5')
  })

  it('Sequence: fewer attempts beats a faster time', () => {
    expect(best([row('sequence', '2026-12-01', 'Attempt 2/3 · 00:30'), row('sequence', '2026-12-02', 'Attempt 1/3 · 02:00')], 'sequence')).toBe('Attempt 1/3 · 02:00')
  })

  it('Knot: a perfect run beats any partial win, partials rank by solved count', () => {
    const rows = [row('knot', '2026-12-01', '3/4 solved'), row('knot', '2026-12-02', '11 guesses · 04:00'), row('knot', '2026-12-03', '9 guesses · 05:00')]
    expect(best(rows, 'knot')).toBe('9 guesses · 05:00')
    expect(best([row('knot', '2026-12-01', '2/4 solved'), row('knot', '2026-12-02', '3/4 solved')], 'knot')).toBe('3/4 solved')
  })

  it('Hunch: earliest clue wins, then time', () => {
    expect(best([row('hunch', '2026-12-01', 'Clue 3 · 00:20'), row('hunch', '2026-12-02', 'Clue 1 · 01:00'), row('hunch', '2026-12-03', 'Clue 1 · 00:50')], 'hunch')).toBe('Clue 1 · 00:50')
  })

  it('Roam: fewest guesses, the hint counts as one more, then time', () => {
    expect(best([
      row('roam', '2026-12-01', '2 guesses + hint · 00:20'),
      row('roam', '2026-12-02', '3 guesses · 00:30'),
      row('roam', '2026-12-03', '2 guesses · 01:10'),
    ], 'roam')).toBe('2 guesses · 01:10')
    expect(best([row('roam', '2026-12-01', '1 guess · 00:09'), row('roam', '2026-12-02', '2 guesses · 00:05')], 'roam')).toBe('1 guess · 00:09')
  })

  it('Splice: clean beats misses, then fastest', () => {
    expect(best([row('splice', '2026-12-07', '1 miss · 00:30'), row('splice', '2026-12-08', 'Clean · 02:00'), row('splice', '2026-12-09', 'Clean · 01:10')], 'splice')).toBe('Clean · 01:10')
    expect(best([row('splice', '2026-12-07', '3 misses · 00:30'), row('splice', '2026-12-08', '1 miss · 05:00')], 'splice')).toBe('1 miss · 05:00')
  })

  it('Taper: clean beats slips, then fastest', () => {
    expect(best([row('taper', '2026-12-07', '2 slips · 00:30'), row('taper', '2026-12-08', 'Clean · 02:00'), row('taper', '2026-12-09', 'Clean · 01:10')], 'taper')).toBe('Clean · 01:10')
    expect(best([row('taper', '2026-12-07', '3 slips · 00:30'), row('taper', '2026-12-08', '1 slip · 05:00')], 'taper')).toBe('1 slip · 05:00')
  })

  it('Tumble: fewest moves; Tandem: most pairs', () => {
    expect(best([row('tumble', '2026-12-01', '12 moves · 01:00'), row('tumble', '2026-12-02', '10 moves · 03:00')], 'tumble')).toBe('10 moves · 03:00')
    expect(best([row('tandem', '2026-12-01', '9 pairs · 01:00'), row('tandem', '2026-12-02', '14 pairs · 02:00')], 'tandem')).toBe('14 pairs · 02:00')
  })

  it('ignores losses, counts plays, keeps the earliest date on ties', () => {
    const r = bestResults([
      row('sequence', '2026-12-01', 'Out of guesses', 'lost'),
      row('realm', '2026-12-03', '01:00'),
      row('realm', '2026-12-01', '01:00'),
    ], ['sequence', 'realm', 'roam'])
    expect(r.sequence).toEqual({ best: null, played: 1 })
    expect(r.realm.best.date).toBe('2026-12-01')
    expect(r.roam).toEqual({ best: null, played: 0 })
  })
})

import { describe, it, expect, beforeEach } from 'vitest'
import { computeStreak, recordSeenDays, readLocalLog, mergeDayGames, STREAK_GOAL, GOAL_FROM, GRACE_FROM } from '../utils/streak'
import { streakLine } from '../components/TodayStatus'

const cookie = (id, value) => `noodle-share-${id}=${encodeURIComponent(JSON.stringify(value))}`
const three = ['realm', 'taper', 'splice']

describe('computeStreak', () => {
  const today = '2026-12-12'

  it('needs 3 different games for a day to count', () => {
    expect(STREAK_GOAL).toBe(3)
    const s = computeStreak({ '2026-12-10': three, '2026-12-11': three, '2026-12-12': three }, today)
    expect(s).toEqual({ count: 3, playedToday: true, todayDone: 3, goal: 3, graceUsedThisWeek: false })
    expect(computeStreak({ '2026-12-12': ['realm', 'taper'] }, today)).toMatchObject({ count: 0, playedToday: false, todayDone: 2 })
    expect(computeStreak({ '2026-12-12': ['realm', 'realm', 'realm'] }, today).count).toBe(0) // distinct games only
  })

  it('stays alive from yesterday while today is short of the goal', () => {
    expect(computeStreak({ '2026-12-10': three, '2026-12-11': three, '2026-12-12': ['realm'] }, today))
      .toEqual({ count: 2, playedToday: false, todayDone: 1, goal: 3, graceUsedThisWeek: false })
  })

  it('forgives one short day per week with a grace day, which adds nothing', () => {
    const s = computeStreak({ '2026-12-09': three, '2026-12-10': ['realm', 'taper'], '2026-12-11': three }, today)
    expect(s.count).toBe(2)
    expect(s.graceUsedThisWeek).toBe(true)
  })

  it('still breaks on two missed days in a row', () => {
    expect(computeStreak({ '2026-12-08': three, '2026-12-11': three }, today).count).toBe(1)
  })

  it('allows only one grace day per Monday-Sunday week', () => {
    // 2026-12-14 is a Monday. Misses on Tue 15 and Thu 17: only one is forgiven.
    const log = { '2026-12-14': three, '2026-12-16': three, '2026-12-18': three }
    expect(computeStreak(log, '2026-12-18').count).toBe(2)
    // Misses in different weeks (Sun 13, Tue 15) are both forgiven.
    const log2 = { '2026-12-12': three, '2026-12-14': three, '2026-12-16': three }
    expect(computeStreak(log2, '2026-12-16').count).toBe(3)
  })

  it('keeps a streak alive when yesterday was missed and today is in progress', () => {
    const s = computeStreak({ '2026-12-10': three, '2026-12-12': ['realm'] }, '2026-12-12')
    expect(s).toMatchObject({ count: 1, playedToday: false, graceUsedThisWeek: true })
  })

  it('never forgives days before the grace rule started', () => {
    expect(GRACE_FROM).toBe('2026-12-07')
    expect(computeStreak({ '2026-12-04': three, '2026-12-06': three }, '2026-12-06').count).toBe(1)
  })

  it('counts days before the goal started with a single game', () => {
    expect(GOAL_FROM).toBe('2026-12-08')
    expect(computeStreak({ '2026-12-06': ['realm'], '2026-12-07': ['taper'], '2026-12-08': three }, '2026-12-08').count).toBe(3)
  })

  it('crosses month and year boundaries', () => {
    expect(computeStreak({ '2026-12-31': three, '2027-01-01': three }, '2027-01-01').count).toBe(2)
    expect(computeStreak({ '2028-02-28': three, '2028-02-29': three, '2028-03-01': three }, '2028-03-01').count).toBe(3)
  })
})

describe('recordSeenDays', () => {
  beforeEach(() => localStorage.clear())

  it("logs each game in the shared cookies by date, including yesterday's", () => {
    const jar = [cookie('realm', { date: '2026-12-11', text: 'r' }), cookie('chainlink', { date: '2026-12-12', text: 'c' }), cookie('taper', { date: '2026-12-12', text: 't' })].join('; ')
    expect(recordSeenDays(['realm', 'chain-link', 'taper'], jar)).toEqual({ '2026-12-11': ['realm'], '2026-12-12': ['chain-link', 'taper'] })
  })

  it('keeps earlier games and days across visits', () => {
    recordSeenDays(['realm'], cookie('realm', { date: '2026-12-12', text: 'r' }))
    recordSeenDays(['taper'], cookie('taper', { date: '2026-12-12', text: 't' }))
    expect(readLocalLog()).toEqual({ '2026-12-12': ['realm', 'taper'] })
  })

  it('carries over old date-only logs for days before the goal', () => {
    localStorage.setItem('noodle-days-played', JSON.stringify(['2026-12-06', '2026-12-07', '2026-12-08']))
    expect(readLocalLog()).toEqual({ '2026-12-06': ['legacy'], '2026-12-07': ['legacy'] })
  })

  it('survives junk in storage', () => {
    localStorage.setItem('noodle-days-games', '{oops')
    localStorage.setItem('noodle-days-played', '"nope"')
    expect(readLocalLog()).toEqual({})
  })
})

describe('mergeDayGames', () => {
  it('unions games per day without double counting', () => {
    expect(mergeDayGames({ '2026-12-12': ['realm'] }, { '2026-12-12': ['realm', 'taper'], '2026-12-11': ['sway'] }))
      .toEqual({ '2026-12-12': ['realm', 'taper'], '2026-12-11': ['sway'] })
  })
})

describe('streakLine', () => {
  it('mentions a grace day that saved the streak', () => {
    expect(streakLine({ count: 4, playedToday: true, todayDone: 3, goal: 3, graceUsedThisWeek: true }))
      .toBe("4-day streak (saved by this week's grace day)")
  })

  it('says what today still needs', () => {
    expect(streakLine({ count: 4, playedToday: true, todayDone: 3, goal: 3 })).toBe('4-day streak')
    expect(streakLine({ count: 4, playedToday: false, todayDone: 1, goal: 3 })).toBe('4-day streak, finish 2 more games today to keep it')
    expect(streakLine({ count: 4, playedToday: false, todayDone: 2, goal: 3 })).toBe('4-day streak, finish 1 more game today to keep it')
    expect(streakLine({ count: 0, playedToday: false, todayDone: 1, goal: 3 })).toBe('1 of 3 games toward a streak')
  })
})

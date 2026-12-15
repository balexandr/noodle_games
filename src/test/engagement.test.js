import { describe, it, expect } from 'vitest'
import { milestoneToShow, readSeen, milestoneShareText } from '../utils/milestones'
import { warningBody } from '../../reminders/message.mjs'
import { rateText } from '../pages/Admin'

describe('milestoneToShow', () => {
  it('shows a milestone reached today or in the last 2 days', () => {
    expect(milestoneToShow(7, [])).toBe(7)
    expect(milestoneToShow(9, [])).toBe(7)
    expect(milestoneToShow(10, [])).toBe(null)
  })

  it('never repeats one already shown', () => {
    expect(milestoneToShow(7, [7])).toBe(null)
    expect(milestoneToShow(31, [7, 14])).toBe(30)
  })

  it('ignores small streaks and junk storage', () => {
    expect(milestoneToShow(3, [])).toBe(null)
    expect(readSeen('nope')).toEqual([])
    expect(readSeen('[7,"x",14]')).toEqual([7, 14])
  })

  it('builds a hub share line', () => {
    expect(milestoneShareText(30)).toBe('Noodle Games: 30-day streak 🔥')
  })
})

describe('warningBody', () => {
  it('says how many games are left', () => {
    expect(warningBody({ streak: 12, games_left: 2 })).toBe('Your 12-day streak ends tonight. Finish 2 more games to keep it.')
    expect(warningBody({ streak: 4, games_left: 1 })).toBe('Your 4-day streak ends tonight. Finish 1 more game to keep it.')
  })

  it('falls back when the count is unknown', () => {
    expect(warningBody({ streak: 5, games_left: null })).toBe('Your 5-day streak ends tonight. A few quick games keep it going.')
  })
})

describe('rateText', () => {
  it('shows counts and percent', () => {
    expect(rateText({ cohort: 8, returned: 3 })).toBe('3 of 8 (38%)')
    expect(rateText({ cohort: 0, returned: 0 })).toBe('Not enough data yet')
    expect(rateText(null)).toBe('Not enough data yet')
  })
})

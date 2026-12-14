import { describe, it, expect } from 'vitest'
import { reminderBody } from '../../reminders/message.mjs'
import { recordHubDay, shouldShowInstallTip } from '../utils/installTip'
import { hourLabel } from '../lib/push'

describe('reminderBody', () => {
  it('mentions a live streak (played yesterday)', () => {
    expect(reminderBody({ streak: 6, played_day: '2026-12-13', local_day: '2026-12-14' }))
      .toBe("Keep your 6-day streak going. Today's puzzles are ready.")
  })

  it('falls back to the plain nudge when the streak is stale or zero', () => {
    const plain = "Today's puzzles are ready. 12 quick games, a few minutes each."
    expect(reminderBody({ streak: 6, played_day: '2026-12-10', local_day: '2026-12-14' })).toBe(plain)
    expect(reminderBody({ streak: 0, played_day: '2026-12-13', local_day: '2026-12-14' })).toBe(plain)
    expect(reminderBody({ streak: 3, played_day: null, local_day: '2026-12-14' })).toBe(plain)
  })
})

describe('install tip', () => {
  const base = { installed: false, platform: 'ios', canPrompt: false, dayCount: 2, dismissedOn: null, today: '2026-12-14' }

  it('shows on iPhone from the second day', () => {
    expect(shouldShowInstallTip(base)).toBe(true)
    expect(shouldShowInstallTip({ ...base, dayCount: 1 })).toBe(false)
  })

  it('never shows when installed or on desktop', () => {
    expect(shouldShowInstallTip({ ...base, installed: true })).toBe(false)
    expect(shouldShowInstallTip({ ...base, platform: 'other' })).toBe(false)
  })

  it('needs the native prompt on Android', () => {
    expect(shouldShowInstallTip({ ...base, platform: 'android' })).toBe(false)
    expect(shouldShowInstallTip({ ...base, platform: 'android', canPrompt: true })).toBe(true)
  })

  it('stays hidden for 14 days after Not now', () => {
    expect(shouldShowInstallTip({ ...base, dismissedOn: '2026-12-01' })).toBe(false)
    expect(shouldShowInstallTip({ ...base, dismissedOn: '2026-11-30' })).toBe(true)
  })

  it('counts distinct days, keeping the last 10', () => {
    expect(recordHubDay('2026-12-14', JSON.stringify(['2026-12-13']))).toEqual(['2026-12-13', '2026-12-14'])
    expect(recordHubDay('2026-12-14', JSON.stringify(['2026-12-14']))).toEqual(['2026-12-14'])
    expect(recordHubDay('2026-12-14', 'junk')).toEqual(['2026-12-14'])
    const many = Array.from({ length: 10 }, (_, i) => `2026-12-0${i}`)
    expect(recordHubDay('2026-12-14', JSON.stringify(many))).toHaveLength(10)
  })
})

describe('hourLabel', () => {
  it('formats 12-hour times', () => {
    expect(hourLabel(8)).toBe('8 AM')
    expect(hourLabel(12)).toBe('12 PM')
    expect(hourLabel(19)).toBe('7 PM')
  })
})

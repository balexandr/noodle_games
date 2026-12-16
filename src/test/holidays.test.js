import { describe, it, expect } from 'vitest'
import { holidayFor, easter, nthWeekday, activeHoliday, HOLIDAYS } from '../utils/holidays'

describe('holiday dates', () => {
  it('computes Easter', () => {
    expect(easter(2026)).toBe('2026-04-05')
    expect(easter(2027)).toBe('2027-03-28')
    expect(easter(2028)).toBe('2028-04-16')
  })

  it('computes the nth weekday holidays', () => {
    expect(nthWeekday(2027, 5, 0, 2)).toBe('2027-05-09') // Mother's Day
    expect(nthWeekday(2027, 6, 0, 3)).toBe('2027-06-20') // Father's Day
    expect(nthWeekday(2026, 11, 4, 4)).toBe('2026-11-26') // Thanksgiving
    expect(nthWeekday(2027, 11, 4, 4)).toBe('2027-11-25')
  })
})

describe('holidayFor', () => {
  it('finds each holiday', () => {
    expect(holidayFor('2027-01-01')).toBe('newyear')
    expect(holidayFor('2026-12-31')).toBe('newyear')
    expect(holidayFor('2027-02-14')).toBe('valentines')
    expect(holidayFor('2027-03-17')).toBe('stpatricks')
    expect(holidayFor('2027-03-28')).toBe('easter')
    expect(holidayFor('2027-05-09')).toBe('mothersday')
    expect(holidayFor('2027-06-20')).toBe('fathersday')
    expect(holidayFor('2027-07-04')).toBe('july4')
    expect(holidayFor('2027-10-24')).toBe('halloween')
    expect(holidayFor('2027-10-31')).toBe('halloween')
    expect(holidayFor('2027-11-25')).toBe('thanksgiving')
    expect(holidayFor('2026-12-24')).toBe('christmas')
    expect(holidayFor('2026-12-25')).toBe('christmas')
  })

  it('uses the Hanukkah table, with Christmas and New Year winning overlaps', () => {
    expect(holidayFor('2026-12-04')).toBe('hanukkah')
    expect(holidayFor('2026-12-12')).toBe('hanukkah')
    expect(holidayFor('2026-12-13')).toBe(null)
    expect(holidayFor('2027-12-26')).toBe('hanukkah')
    expect(holidayFor('2027-12-25')).toBe('christmas')
    expect(holidayFor('2028-01-01')).toBe('newyear')
  })

  it('is quiet on ordinary days and bad input', () => {
    expect(holidayFor('2026-12-15')).toBe(null)
    expect(holidayFor('2027-10-23')).toBe(null)
    expect(holidayFor('')).toBe(null)
  })
})

describe('activeHoliday', () => {
  it('lets ?holiday= preview or turn off a theme', () => {
    expect(activeHoliday('2026-12-15', '?holiday=halloween')).toBe('halloween')
    expect(activeHoliday('2026-12-25', '?holiday=none')).toBe(null)
    expect(activeHoliday('2026-12-25', '?holiday=bogus')).toBe('christmas')
  })

  it('has a theme for every id it can return', () => {
    for (const id of ['newyear', 'valentines', 'stpatricks', 'easter', 'mothersday', 'fathersday', 'july4', 'halloween', 'thanksgiving', 'hanukkah', 'christmas']) {
      expect(HOLIDAYS[id]).toBeTruthy()
    }
  })
})

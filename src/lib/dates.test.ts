import { describe, expect, it } from 'vitest'
import { addDays, isCalendarDate, toWallClock, zoneOffsetLabel } from './dates'

const unix = (iso: string) => Date.parse(iso) / 1000

describe('toWallClock', () => {
  it('gives the date and time at the place', () => {
    const instant = unix('2026-12-24T15:20:00Z')
    expect(toWallClock(instant, 'Pacific/Auckland')).toEqual({ date: '2026-12-25', time: '04:20' })
    expect(toWallClock(instant, 'America/Los_Angeles')).toEqual({ date: '2026-12-24', time: '07:20' })
  })

  it('writes midnight as 00:00', () => {
    expect(toWallClock(unix('2026-12-24T00:00:00Z'), 'UTC').time).toBe('00:00')
  })

  it('uses the offset in force on that date', () => {
    expect(toWallClock(unix('2026-07-01T12:00:00Z'), 'Europe/Paris').time).toBe('14:00')
    expect(toWallClock(unix('2026-12-01T12:00:00Z'), 'Europe/Paris').time).toBe('13:00')
  })
})

it('adds days across months, years and leap days', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  expect(addDays('2024-02-28', 1)).toBe('2024-02-29')
  expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
})

it('accepts only real calendar dates', () => {
  expect(isCalendarDate('2024-02-29')).toBe(true)
  expect(isCalendarDate('2026-02-29')).toBe(false)
  expect(isCalendarDate('2026-13-01')).toBe(false)
  expect(isCalendarDate('24/12/2026')).toBe(false)
})

it('labels zone offsets', () => {
  expect(zoneOffsetLabel(unix('2026-12-24T00:00:00Z'), 'Asia/Kolkata')).toBe('GMT+5:30')
})

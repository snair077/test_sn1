import { describe, expect, it } from 'vitest'
import { availableRange, sourceForDate } from './availability'

const TODAY = '2026-12-24'

describe('sourceForDate', () => {
  it.each([
    ['1939-12-31', null],
    ['1940-01-01', 'archive'],
    ['2026-09-22', 'archive'], // today - 93
    ['2026-09-23', 'forecast'], // today - 92
    [TODAY, 'forecast'],
    ['2027-01-08', 'forecast'], // today + 15
    ['2027-01-09', null], // today + 16
  ])('%s → %s', (date, source) => {
    expect(sourceForDate(date, TODAY)).toBe(source)
  })
})

it('reports the first and last available dates', () => {
  expect(availableRange(TODAY)).toEqual({ first: '1940-01-01', last: '2027-01-08' })
})

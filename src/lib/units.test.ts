import { expect, it } from 'vitest'
import { compassPoint, formatPercent, formatPrecipitation, formatTemperature, formatWindSpeed } from './units'

it('formats temperature in either unit', () => {
  expect(formatTemperature(20, 'celsius')).toBe('20°C')
  expect(formatTemperature(20, 'fahrenheit')).toBe('68°F')
  expect(formatTemperature(-40, 'fahrenheit')).toBe('-40°F')
  expect(formatTemperature(-0.3, 'celsius')).toBe('0°C')
})

it('formats wind speed in either unit', () => {
  expect(formatWindSpeed(100, 'kmh')).toBe('100 km/h')
  expect(formatWindSpeed(100, 'mph')).toBe('62 mph')
})

it('shows a dash for missing values', () => {
  expect(formatTemperature(null, 'celsius')).toBe('–')
  expect(formatWindSpeed(null, 'mph')).toBe('–')
  expect(formatPercent(null)).toBe('–')
  expect(formatPrecipitation(null)).toBe('–')
})

it('names compass points, wrapping back to north', () => {
  expect([0, 44, 90, 225, 350, 360].map(compassPoint)).toEqual(['N', 'NE', 'E', 'SW', 'N', 'N'])
})

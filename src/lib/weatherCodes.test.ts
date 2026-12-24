import { expect, it } from 'vitest'
import { describeWeather } from './weatherCodes'

it('picks day and night icons', () => {
  expect(describeWeather(0, true)).toEqual({ label: 'Clear sky', icon: 'sun', tone: 'clear' })
  expect(describeWeather(0, false)).toEqual({ label: 'Clear sky', icon: 'moon', tone: 'night' })
  expect(describeWeather(2, false).icon).toBe('partly-night')
  expect(describeWeather(63, false).icon).toBe('rain')
})

it.each([42, null])('falls back for the unknown code %s', (code) => {
  expect(describeWeather(code)).toEqual({ label: 'Conditions unknown', icon: 'unknown', tone: 'cloud' })
})

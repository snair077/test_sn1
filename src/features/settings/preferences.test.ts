import { act, renderHook } from '@testing-library/react'
import { expect, it } from 'vitest'
import { AUCKLAND } from '../../test/fixtures'
import { loadPreferences, MAX_RECENT_PLACES, usePreferences } from './preferences'

it('saves units and recent places', () => {
  const { result } = renderHook(() => usePreferences())
  act(() => result.current.setUnits({ temperature: 'fahrenheit', wind: 'mph' }))
  act(() => result.current.addRecentPlace(AUCKLAND))
  expect(loadPreferences()).toEqual({
    units: { temperature: 'fahrenheit', wind: 'mph' },
    recentPlaces: [AUCKLAND],
  })
})

it('keeps recent places unique, newest first and limited', () => {
  const { result } = renderHook(() => usePreferences())
  for (let i = 0; i < 7; i++) {
    act(() => result.current.addRecentPlace({ ...AUCKLAND, name: `Place ${i}`, latitude: i }))
  }
  act(() => result.current.addRecentPlace({ ...AUCKLAND, name: 'Place 4', latitude: 4 }))
  const names = result.current.recentPlaces.map((place) => place.name)
  expect(names).toHaveLength(MAX_RECENT_PLACES)
  expect(names).toEqual(['Place 4', 'Place 6', 'Place 5', 'Place 3', 'Place 2'])
})

it.each(['not json', '7', '{"units":"x","recentPlaces":[{"name":1},null]}'])(
  'falls back to defaults when storage holds %s',
  (saved) => {
    localStorage.setItem('weather-app:preferences', saved)
    expect(loadPreferences()).toEqual({
      units: { temperature: 'celsius', wind: 'kmh' },
      recentPlaces: [],
    })
  },
)

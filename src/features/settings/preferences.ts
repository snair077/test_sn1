import { useState } from 'react'
import type { Place } from '../../api/types'
import { DEFAULT_UNITS, type Units } from '../../lib/units'

const STORAGE_KEY = 'weather-app:preferences'
export const MAX_RECENT_PLACES = 5

export interface Preferences {
  units: Units
  recentPlaces: Place[]
}

function isPlace(value: unknown): value is Place {
  if (typeof value !== 'object' || value === null) return false
  const place = value as Record<string, unknown>
  return (
    typeof place.name === 'string' &&
    Number.isFinite(place.latitude) &&
    Number.isFinite(place.longitude) &&
    ['string', 'undefined'].includes(typeof place.region) &&
    ['string', 'undefined'].includes(typeof place.country)
  )
}

/** Reads saved preferences, falling back to defaults for anything missing or damaged. */
export function loadPreferences(): Preferences {
  let saved: { units?: Partial<Units>; recentPlaces?: unknown } | null = null
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
  } catch {
    // Storage is blocked or the value is not JSON.
  }
  return {
    units: {
      temperature: saved?.units?.temperature === 'fahrenheit' ? 'fahrenheit' : DEFAULT_UNITS.temperature,
      wind: saved?.units?.wind === 'mph' ? 'mph' : DEFAULT_UNITS.wind,
    },
    recentPlaces: Array.isArray(saved?.recentPlaces)
      ? saved.recentPlaces.filter(isPlace).slice(0, MAX_RECENT_PLACES)
      : [],
  }
}

function savePreferences(preferences: Preferences) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
  } catch {
    // Storage is blocked or full. Preferences still work until the page closes.
  }
}

export function isSamePlace(a: Place, b: Place): boolean {
  return a.latitude === b.latitude && a.longitude === b.longitude
}

export function usePreferences() {
  const [preferences, setPreferences] = useState(loadPreferences)

  function update(next: Preferences) {
    setPreferences(next)
    savePreferences(next)
  }

  return {
    ...preferences,
    setUnits: (units: Units) => update({ ...preferences, units }),
    addRecentPlace: (place: Place) =>
      update({
        ...preferences,
        recentPlaces: [
          place,
          ...preferences.recentPlaces.filter((recent) => !isSamePlace(recent, place)),
        ].slice(0, MAX_RECENT_PLACES),
      }),
  }
}

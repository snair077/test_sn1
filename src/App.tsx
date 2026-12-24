import { useEffect } from 'react'
import type { Place } from './api/types'
import { WeatherView } from './features/current/WeatherView'
import { LocationButton } from './features/search/LocationButton'
import { PlaceSearch } from './features/search/PlaceSearch'
import { PlaceShortcuts } from './features/search/PlaceShortcuts'
import { usePreferences } from './features/settings/preferences'
import { UnitSettings } from './features/settings/UnitSettings'
import { useViewState } from './viewState'

const EXAMPLE_PLACES: Place[] = [
  { name: 'Tokyo', region: 'Tokyo', country: 'Japan', latitude: 35.6895, longitude: 139.69171 },
  { name: 'Nairobi', region: 'Nairobi County', country: 'Kenya', latitude: -1.28333, longitude: 36.81667 },
  { name: 'London', region: 'England', country: 'United Kingdom', latitude: 51.50853, longitude: -0.12574 },
  { name: 'New York', region: 'New York', country: 'United States', latitude: 40.71427, longitude: -74.00597 },
]

export function App() {
  const { place, selection, selectPlace, select } = useViewState()
  const { units, recentPlaces, setUnits, addRecentPlace } = usePreferences()

  useEffect(() => {
    document.title = place ? `${place.name} weather` : 'Weather'
  }, [place])

  function choosePlace(next: Place) {
    selectPlace(next)
    addRecentPlace(next)
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-6 px-4 py-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Weather</h1>
        <UnitSettings units={units} onChange={setUnits} />
      </header>

      <div className="space-y-3">
        <PlaceSearch onSelect={choosePlace} />
        <LocationButton onLocate={selectPlace} />
        <PlaceShortcuts title="Recent" places={recentPlaces} onSelect={choosePlace} />
      </div>

      <main className="grow">
        {place ? (
          <WeatherView
            key={`${place.latitude},${place.longitude}`}
            place={place}
            selection={selection}
            units={units}
            onSelect={select}
          />
        ) : (
          <div className="space-y-4 rounded-2xl bg-surface p-6">
            <h2 className="text-2xl font-semibold text-balance">What’s the weather like there?</h2>
            <p className="max-w-prose text-muted">
              Search for any place to see its weather now. Then pick a date and time, from 1940 to 15
              days ahead.
            </p>
            <PlaceShortcuts title="Try" places={EXAMPLE_PLACES} onSelect={choosePlace} />
          </div>
        )}
      </main>

      <footer className="border-t border-line pt-4 text-sm text-muted">
        <a className="underline" href="https://open-meteo.com/">
          Weather data by Open-Meteo.com
        </a>{' '}
        (
        <a className="underline" href="https://creativecommons.org/licenses/by/4.0/">
          CC BY 4.0
        </a>
        )
      </footer>
    </div>
  )
}

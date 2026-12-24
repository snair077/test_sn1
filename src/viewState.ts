import { useCallback, useMemo, useSyncExternalStore } from 'react'
import type { Place } from './api/types'
import { hourToTime, isCalendarDate } from './lib/dates'

/** An hour on the clock of the place being viewed. */
export interface Selection {
  date: string
  hour: number
}

/** What is on screen. It lives in the URL. No selection means live weather. */
export interface ViewState {
  place: Place | null
  selection: Selection | null
}

function readCoordinate(value: string | null, limit: number): number | null {
  if (!value?.trim()) return null
  const number = Number(value)
  return Number.isFinite(number) && Math.abs(number) <= limit ? number : null
}

export function parseViewState(search: string): ViewState {
  const params = new URLSearchParams(search)

  const latitude = readCoordinate(params.get('lat'), 90)
  const longitude = readCoordinate(params.get('lon'), 180)
  const place =
    latitude === null || longitude === null
      ? null
      : {
          name: params.get('place') || 'Selected location',
          region: params.get('region') || undefined,
          country: params.get('country') || undefined,
          latitude,
          longitude,
        }

  const date = params.get('date')
  const hour = /^([01]\d|2[0-3]):\d{2}$/.exec(params.get('time') ?? '')?.[1]
  const selection =
    date && isCalendarDate(date) ? { date, hour: hour === undefined ? 12 : Number(hour) } : null

  return { place, selection }
}

export function toSearch({ place, selection }: ViewState): string {
  const params = new URLSearchParams()
  if (place) {
    params.set('place', place.name)
    if (place.region) params.set('region', place.region)
    if (place.country) params.set('country', place.country)
    params.set('lat', String(place.latitude))
    params.set('lon', String(place.longitude))
  }
  if (selection) {
    params.set('date', selection.date)
    params.set('time', hourToTime(selection.hour))
  }
  const search = params.toString()
  return search ? `?${search}` : ''
}

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('popstate', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('popstate', listener)
  }
}

function navigate(view: ViewState, mode: 'push' | 'replace') {
  const url = window.location.pathname + toSearch(view)
  if (mode === 'push') window.history.pushState(null, '', url)
  else window.history.replaceState(null, '', url)
  listeners.forEach((listener) => listener())
}

export function useViewState() {
  const search = useSyncExternalStore(subscribe, () => window.location.search)
  const view = useMemo(() => parseViewState(search), [search])

  /** Changing place adds a history entry, so Back returns to the previous one. */
  const selectPlace = useCallback(
    (place: Place) => navigate({ ...parseViewState(window.location.search), place }, 'push'),
    [],
  )
  const select = useCallback(
    (selection: Selection | null) =>
      navigate({ ...parseViewState(window.location.search), selection }, 'replace'),
    [],
  )
  return { ...view, selectPlace, select }
}

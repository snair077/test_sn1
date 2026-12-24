import { http, HttpResponse } from 'msw'
import type { Place } from '../api/types'
import { server } from './server'

export const SEARCH_URL = 'https://geocoding-api.open-meteo.com/v1/search'
export const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
export const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive'

export const AUCKLAND: Place = {
  name: 'Auckland',
  region: 'Auckland',
  country: 'New Zealand',
  latitude: -36.85,
  longitude: 174.76,
}

/** Thursday 24 December 2026, 15:20 UTC: already 04:20 on Friday 25 December in Auckland. */
export const NOW = new Date('2026-12-24T15:20:00Z')
const AUCKLAND_OFFSET = 13 * 3600

export function unix(iso: string): number {
  return Date.parse(iso) / 1000
}

export function liveResponse(current: Record<string, unknown> = {}) {
  const midnight = unix('2026-12-25T00:00:00Z') - AUCKLAND_OFFSET
  const days = [0, 1, 2, 3, 4, 5, 6]
  return {
    timezone: 'Pacific/Auckland',
    utc_offset_seconds: AUCKLAND_OFFSET,
    current: {
      time: unix('2026-12-24T15:15:00Z'),
      temperature_2m: 20,
      apparent_temperature: 18,
      relative_humidity_2m: 71,
      wind_speed_10m: 16,
      wind_direction_10m: 225,
      precipitation: 0,
      weather_code: 0,
      is_day: 0,
      ...current,
    },
    daily: {
      time: days.map((day) => midnight + day * 86_400),
      weather_code: days.map(() => 61),
      temperature_2m_max: days.map((day) => 24 + day),
      temperature_2m_min: days.map((day) => 14 + day),
      precipitation_probability_max: days.map(() => 40),
    },
  }
}

/** Hourly data laid out as the API does it: days cut at the fixed offset in force now. */
export function hourlyResponse(url: URL, offsetSeconds = AUCKLAND_OFFSET) {
  const start = unix(`${url.searchParams.get('start_date')}T00:00:00Z`) - offsetSeconds
  const end = unix(`${url.searchParams.get('end_date')}T00:00:00Z`) - offsetSeconds + 86_400
  const time = Array.from({ length: (end - start) / 3600 }, (_, i) => start + i * 3600)
  const constants: Record<string, number> = {
    apparent_temperature: 9,
    relative_humidity_2m: 80,
    wind_speed_10m: 10,
    wind_direction_10m: 0,
    precipitation: 1.2,
    weather_code: 63,
    is_day: 1,
    precipitation_probability: 55,
  }
  const hourly: Record<string, number[]> = { time, temperature_2m: time.map((_, i) => i % 24) }
  for (const name of (url.searchParams.get('hourly') ?? '').split(',')) {
    const value = constants[name]
    if (value !== undefined) hourly[name] = time.map(() => value)
  }
  return { hourly }
}

/** Serves working weather and returns the list of requests made. */
export function serveWeather(): URL[] {
  const requests: URL[] = []
  const respond = ({ request }: { request: Request }) => {
    const url = new URL(request.url)
    requests.push(url)
    return HttpResponse.json(url.searchParams.has('current') ? liveResponse() : hourlyResponse(url))
  }
  server.use(http.get(FORECAST_URL, respond), http.get(ARCHIVE_URL, respond))
  return requests
}

import { addDays, toWallClock } from '../lib/dates'
import { availableRange, FORECAST_PAST_DAYS, sourceForDate, type WeatherSource } from '../lib/availability'
import { getJson, type QueryParams } from './http'
import type { Conditions, DaySummary, LiveWeather, Place } from './types'

const ENDPOINTS: Record<WeatherSource, string> = {
  forecast: 'https://api.open-meteo.com/v1/forecast',
  archive: 'https://archive-api.open-meteo.com/v1/archive',
}

const CONDITION_VARIABLES = [
  'temperature_2m',
  'apparent_temperature',
  'relative_humidity_2m',
  'wind_speed_10m',
  'wind_direction_10m',
  'precipitation',
  'weather_code',
  'is_day',
] as const

const DAILY_VARIABLES = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'precipitation_probability_max',
] as const

type RawValue = number | null | undefined
type RawConditions = Partial<
  Record<(typeof CONDITION_VARIABLES)[number] | 'precipitation_probability', RawValue>
>
type RawSeries = { time: number[] } & Record<string, RawValue[] | undefined>

interface RawLiveResponse {
  timezone: string
  utc_offset_seconds: number
  current: RawConditions & { time: number }
  daily: RawSeries
}

interface RawHourlyResponse {
  hourly: RawSeries
}

/**
 * Unix times are requested because Open-Meteo's ISO times use the place's
 * offset at the moment of the request, so they are an hour out for dates on
 * the other side of a daylight saving change.
 */
function baseParams(place: Place): QueryParams {
  return {
    latitude: place.latitude,
    longitude: place.longitude,
    timezone: 'auto',
    timeformat: 'unixtime',
  }
}

function toConditions(at: number, raw: RawConditions): Conditions {
  return {
    at,
    temperature: raw.temperature_2m ?? null,
    feelsLike: raw.apparent_temperature ?? null,
    humidity: raw.relative_humidity_2m ?? null,
    windSpeed: raw.wind_speed_10m ?? null,
    windDirection: raw.wind_direction_10m ?? null,
    precipitation: raw.precipitation ?? null,
    precipitationChance: raw.precipitation_probability ?? null,
    weatherCode: raw.weather_code ?? null,
    isDay: raw.is_day !== 0,
  }
}

export async function fetchLiveWeather(place: Place, signal?: AbortSignal): Promise<LiveWeather> {
  const raw = (await getJson(
    ENDPOINTS.forecast,
    {
      ...baseParams(place),
      current: CONDITION_VARIABLES.join(','),
      daily: DAILY_VARIABLES.join(','),
      forecast_days: 7,
    },
    signal,
  )) as RawLiveResponse

  const days = raw.daily.time.map((time, i): DaySummary => ({
    // Daily times are midnight at the response's own offset, not the zone's offset that day.
    date: toWallClock(time + raw.utc_offset_seconds, 'UTC').date,
    high: raw.daily.temperature_2m_max?.[i] ?? null,
    low: raw.daily.temperature_2m_min?.[i] ?? null,
    precipitationChance: raw.daily.precipitation_probability_max?.[i] ?? null,
    weatherCode: raw.daily.weather_code?.[i] ?? null,
  }))

  return { timeZone: raw.timezone, current: toConditions(raw.current.time, raw.current), days }
}

function later(a: string, b: string): string {
  return a > b ? a : b
}

function earlier(a: string, b: string): string {
  return a < b ? a : b
}

/** Every hour of `date` at the place. `today` is the current date at the place. */
export async function fetchDayHours(
  place: Place,
  date: string,
  today: string,
  timeZone: string,
  signal?: AbortSignal,
): Promise<Conditions[]> {
  const source = sourceForDate(date, today)
  if (!source) throw new RangeError(`No weather data for ${date}`)

  // Ask for a day either side, then keep the hours that fall on the date by the
  // place's own clock. The API cuts days at today's offset, which can differ.
  const { first, last } = availableRange(today)
  const start = source === 'forecast' ? addDays(today, -FORECAST_PAST_DAYS) : first
  const variables: string[] = [...CONDITION_VARIABLES]
  if (source === 'forecast') variables.push('precipitation_probability')

  const { hourly } = (await getJson(
    ENDPOINTS[source],
    {
      ...baseParams(place),
      start_date: later(addDays(date, -1), start),
      end_date: earlier(addDays(date, 1), last),
      hourly: variables.join(','),
    },
    signal,
  )) as RawHourlyResponse

  return hourly.time.flatMap((time, i) => {
    if (toWallClock(time, timeZone).date !== date) return []
    const raw = Object.fromEntries(variables.map((name) => [name, hourly[name]?.[i]]))
    return [toConditions(time, raw)]
  })
}

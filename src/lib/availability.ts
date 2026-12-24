import { addDays } from './dates'

export const EARLIEST_DATE = '1940-01-01'
export const FORECAST_PAST_DAYS = 92
export const FORECAST_FUTURE_DAYS = 15

export type WeatherSource = 'forecast' | 'archive'

/** The first and last dates that have weather data, given the date at the place. */
export function availableRange(today: string): { first: string; last: string } {
  return { first: EARLIEST_DATE, last: addDays(today, FORECAST_FUTURE_DAYS) }
}

/** Which Open-Meteo endpoint covers a date, or null when neither does. */
export function sourceForDate(date: string, today: string): WeatherSource | null {
  const { first, last } = availableRange(today)
  if (date < first || date > last) return null
  return date >= addDays(today, -FORECAST_PAST_DAYS) ? 'forecast' : 'archive'
}

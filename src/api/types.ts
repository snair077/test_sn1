export interface Place {
  name: string
  region?: string
  country?: string
  latitude: number
  longitude: number
}

/** Weather at one instant, in metric units. Null means the source has no value. */
export interface Conditions {
  /** Unix seconds. */
  at: number
  temperature: number | null
  feelsLike: number | null
  humidity: number | null
  windSpeed: number | null
  windDirection: number | null
  precipitation: number | null
  /** Missing from past data, which has no forecast probabilities. */
  precipitationChance: number | null
  weatherCode: number | null
  isDay: boolean
}

export interface DaySummary {
  /** Date at the place, `YYYY-MM-DD`. */
  date: string
  high: number | null
  low: number | null
  precipitationChance: number | null
  weatherCode: number | null
}

export interface LiveWeather {
  timeZone: string
  current: Conditions
  days: DaySummary[]
}

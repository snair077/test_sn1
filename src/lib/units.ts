export type TemperatureUnit = 'celsius' | 'fahrenheit'
export type WindUnit = 'kmh' | 'mph'

export interface Units {
  temperature: TemperatureUnit
  wind: WindUnit
}

export const DEFAULT_UNITS: Units = { temperature: 'celsius', wind: 'kmh' }

const MISSING = '–'

/** Rounds without ever producing "-0". */
function round(value: number): number {
  return Math.round(value) || 0
}

export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32
}

export function kmhToMph(kmh: number): number {
  return kmh / 1.609344
}

export function formatTemperature(celsius: number | null, unit: TemperatureUnit): string {
  if (celsius === null) return MISSING
  return unit === 'fahrenheit'
    ? `${round(celsiusToFahrenheit(celsius))}°F`
    : `${round(celsius)}°C`
}

export function formatWindSpeed(kmh: number | null, unit: WindUnit): string {
  if (kmh === null) return MISSING
  return unit === 'mph' ? `${round(kmhToMph(kmh))} mph` : `${round(kmh)} km/h`
}

export function formatPercent(value: number | null): string {
  return value === null ? MISSING : `${round(value)}%`
}

export function formatPrecipitation(mm: number | null): string {
  return mm === null ? MISSING : `${mm.toFixed(1)} mm`
}

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const

/** The compass point the wind blows from. */
export function compassPoint(degrees: number): string {
  return COMPASS[((Math.round(degrees / 45) % 8) + 8) % 8] ?? 'N'
}

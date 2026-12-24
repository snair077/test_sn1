/** WMO weather codes, as used by Open-Meteo. The only place codes are interpreted. */

export type WeatherIconName =
  | 'sun'
  | 'moon'
  | 'partly-day'
  | 'partly-night'
  | 'cloud'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunder'
  | 'unknown'

export type SkyTone = 'clear' | 'night' | 'cloud' | 'rain' | 'snow' | 'storm'

export interface WeatherDescription {
  label: string
  icon: WeatherIconName
  tone: SkyTone
}

type Kind = 'clear' | 'partly' | Exclude<WeatherIconName, 'sun' | 'moon' | 'partly-day' | 'partly-night'>

const CODES: Record<number, [label: string, kind: Kind]> = {
  0: ['Clear sky', 'clear'],
  1: ['Mainly clear', 'clear'],
  2: ['Partly cloudy', 'partly'],
  3: ['Overcast', 'cloud'],
  45: ['Fog', 'fog'],
  48: ['Freezing fog', 'fog'],
  51: ['Light drizzle', 'drizzle'],
  53: ['Drizzle', 'drizzle'],
  55: ['Heavy drizzle', 'drizzle'],
  56: ['Light freezing drizzle', 'drizzle'],
  57: ['Freezing drizzle', 'drizzle'],
  61: ['Light rain', 'rain'],
  63: ['Rain', 'rain'],
  65: ['Heavy rain', 'rain'],
  66: ['Light freezing rain', 'rain'],
  67: ['Freezing rain', 'rain'],
  71: ['Light snow', 'snow'],
  73: ['Snow', 'snow'],
  75: ['Heavy snow', 'snow'],
  77: ['Snow grains', 'snow'],
  80: ['Light showers', 'rain'],
  81: ['Showers', 'rain'],
  82: ['Violent showers', 'rain'],
  85: ['Light snow showers', 'snow'],
  86: ['Snow showers', 'snow'],
  95: ['Thunderstorm', 'thunder'],
  96: ['Thunderstorm with hail', 'thunder'],
  99: ['Thunderstorm with heavy hail', 'thunder'],
}

const TONES: Record<Kind, SkyTone> = {
  clear: 'clear',
  partly: 'clear',
  cloud: 'cloud',
  fog: 'cloud',
  drizzle: 'rain',
  rain: 'rain',
  snow: 'snow',
  thunder: 'storm',
  unknown: 'cloud',
}

export function describeWeather(code: number | null, isDay = true): WeatherDescription {
  const [label, kind] = (code === null ? undefined : CODES[code]) ?? ['Conditions unknown', 'unknown']
  const icon: WeatherIconName =
    kind === 'clear' ? (isDay ? 'sun' : 'moon')
    : kind === 'partly' ? (isDay ? 'partly-day' : 'partly-night')
    : kind
  const tone = TONES[kind]
  return { label, icon, tone: tone === 'clear' && !isDay ? 'night' : tone }
}

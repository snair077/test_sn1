import type { ReactNode } from 'react'
import type { Conditions, Place } from '../../api/types'
import { WeatherIcon } from '../../components/WeatherIcon'
import { formatLongDate, toWallClock, zoneOffsetLabel } from '../../lib/dates'
import {
  compassPoint,
  formatPercent,
  formatPrecipitation,
  formatTemperature,
  formatWindSpeed,
  type Units,
} from '../../lib/units'
import { describeWeather } from '../../lib/weatherCodes'

export type ReadingKind = 'live' | 'forecast' | 'past'

const KIND_LABELS: Record<ReadingKind, string> = {
  live: 'Live',
  forecast: 'Forecast',
  past: 'Past',
}

interface ConditionsCardProps {
  place: Place
  conditions: Conditions
  kind: ReadingKind
  timeZone: string
  units: Units
  action?: ReactNode
}

export function ConditionsCard({ place, conditions, kind, timeZone, units, action }: ConditionsCardProps) {
  const { label, icon, tone } = describeWeather(conditions.weatherCode, conditions.isDay)
  const { date, time } = toWallClock(conditions.at, timeZone)
  const { windDirection } = conditions
  const wind = formatWindSpeed(conditions.windSpeed, units.wind)

  const details = [
    ['Feels like', formatTemperature(conditions.feelsLike, units.temperature)],
    ['Humidity', formatPercent(conditions.humidity)],
    ['Wind', windDirection === null ? wind : `${wind} ${compassPoint(windDirection)}`],
    ['Precipitation', formatPrecipitation(conditions.precipitation)],
  ]
  if (conditions.precipitationChance !== null) {
    details.push(['Chance of rain or snow', formatPercent(conditions.precipitationChance)])
  }

  return (
    <section aria-label="Conditions" data-tone={tone} className="sky rounded-2xl p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-balance">{place.name}</h2>
          <p>{[place.region, place.country].filter(Boolean).join(', ')}</p>
        </div>
        <span className="rounded-full border border-white px-3 py-1 text-sm font-semibold">
          {KIND_LABELS[kind]}
        </span>
      </div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-7xl font-light tracking-tight tabular-nums sm:text-8xl">
            {formatTemperature(conditions.temperature, units.temperature)}
          </p>
          <p className="mt-1 text-xl">{label}</p>
        </div>
        <WeatherIcon name={icon} className="size-24 shrink-0 sm:size-32" />
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
        {details.map(([term, value]) => (
          <div key={term}>
            <dt className="text-sm">{term}</dt>
            <dd className="text-lg font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/40 pt-4 text-sm">
        <p>
          {kind === 'live' ? 'Model reading for ' : ''}
          <time dateTime={new Date(conditions.at * 1000).toISOString()}>
            {formatLongDate(date)}, {time}
          </time>{' '}
          local time ({zoneOffsetLabel(conditions.at, timeZone)})
        </p>
        {action}
      </div>
    </section>
  )
}

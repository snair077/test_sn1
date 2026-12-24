import { useEffect, useRef } from 'react'
import { failureAdvice } from '../../api/http'
import type { Conditions } from '../../api/types'
import { ErrorNotice } from '../../components/ErrorNotice'
import { Loading } from '../../components/Loading'
import { WeatherIcon } from '../../components/WeatherIcon'
import { formatLongDate, toWallClock } from '../../lib/dates'
import { formatPercent, formatTemperature, type Units } from '../../lib/units'
import { describeWeather } from '../../lib/weatherCodes'

interface HourlyOutlookProps {
  date: string
  hours: {
    data?: Conditions[]
    error: unknown
    isError: boolean
    isFetching: boolean
    refetch: () => unknown
  }
  /** Null when live weather is showing. */
  selectedHour: number | null
  /** The hour it is now at the place, or null when another date is showing. */
  currentHour: number | null
  timeZone: string
  units: Units
  onSelectHour: (hour: number) => void
}

export function HourlyOutlook({
  date,
  hours,
  selectedHour,
  currentHour,
  timeZone,
  units,
  onSelectHour,
}: HourlyOutlookProps) {
  const stripRef = useRef<HTMLUListElement>(null)
  const loaded = hours.data !== undefined
  const focusHour = selectedHour ?? currentHour

  // Scroll only the strip. scrollIntoView would move the whole page too.
  useEffect(() => {
    const strip = stripRef.current
    const target = strip?.querySelector<HTMLElement>(`[data-hour="${focusHour}"]`)
    if (strip && target) {
      strip.scrollLeft = target.offsetLeft - (strip.clientWidth - target.offsetWidth) / 2
    }
  }, [focusHour, date, loaded])

  function renderHours() {
    if (hours.data) {
      const readings = hours.data.filter((hour) => hour.temperature !== null)
      if (readings.length === 0) {
        return <p className="text-muted">There are no hourly readings for this date.</p>
      }
      return (
        <ul ref={stripRef} className="relative flex gap-1 overflow-x-auto rounded-xl bg-surface p-2">
          {readings.map((reading) => {
            const { time } = toWallClock(reading.at, timeZone)
            const hour = Number(time.slice(0, 2))
            const { label, icon } = describeWeather(reading.weatherCode, reading.isDay)
            return (
              <li key={reading.at} data-hour={hour}>
                <button
                  type="button"
                  aria-pressed={hour === selectedHour}
                  onClick={() => onSelectHour(hour)}
                  className="flex w-22 flex-col items-center gap-1 rounded-lg border-2 border-transparent px-1 py-2 hover:bg-raised aria-pressed:border-accent aria-pressed:bg-raised"
                >
                  <span className={`text-sm tabular-nums ${hour === currentHour ? 'font-bold' : ''}`}>
                    {time}
                    {hour === currentHour && ' now'}
                  </span>
                  <WeatherIcon name={icon} className="size-8" />
                  <span className="font-semibold tabular-nums">
                    {formatTemperature(reading.temperature, units.temperature)}
                  </span>
                  <span className="flex min-h-8 items-start text-center text-xs text-muted">{label}</span>
                  {reading.precipitationChance !== null && (
                    <span className="text-xs text-muted tabular-nums">
                      {formatPercent(reading.precipitationChance)}
                      <span className="sr-only"> chance of rain or snow</span>
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )
    }
    if (hours.isError) {
      return (
        <ErrorNotice
          message={`The hourly weather for this date couldn’t be loaded. ${failureAdvice(hours.error)}`}
          onRetry={() => void hours.refetch()}
          retrying={hours.isFetching}
        />
      )
    }
    return <Loading label="Loading hours…" className="h-40" />
  }

  return (
    <section aria-label="Hour by hour">
      <h2 className="mb-2 text-lg font-semibold">
        Hour by hour <span className="font-normal text-muted">{formatLongDate(date)}</span>
      </h2>
      {hours.data && hours.isError && (
        <p role="status" className="mb-2 text-sm text-danger">
          The latest hourly update didn’t load, so these may be out of date.
        </p>
      )}
      {renderHours()}
      {hours.data?.some((hour) => hour.precipitationChance !== null) && (
        <p className="mt-2 text-sm text-muted">Percentages are the chance of rain or snow.</p>
      )}
    </section>
  )
}

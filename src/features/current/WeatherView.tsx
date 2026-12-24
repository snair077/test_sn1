import { failureAdvice } from '../../api/http'
import type { LiveWeather, Place } from '../../api/types'
import { ErrorNotice } from '../../components/ErrorNotice'
import { Loading } from '../../components/Loading'
import { availableRange, sourceForDate } from '../../lib/availability'
import { formatLongDate, hourToTime, toWallClock } from '../../lib/dates'
import type { Units } from '../../lib/units'
import { useNow } from '../../lib/useNow'
import type { Selection } from '../../viewState'
import { DailyOutlook } from '../outlook/DailyOutlook'
import { HourlyOutlook } from '../outlook/HourlyOutlook'
import { TimePicker } from '../timepicker/TimePicker'
import { useDayHours } from '../timepicker/useDayHours'
import { ConditionsCard } from './ConditionsCard'
import { useLiveWeather } from './useLiveWeather'

const CARD_HEIGHT = 'min-h-96'

interface WeatherViewProps {
  place: Place
  selection: Selection | null
  units: Units
  onSelect: (selection: Selection | null) => void
}

export function WeatherView(props: WeatherViewProps) {
  const live = useLiveWeather(props.place)

  // The live response also says which time zone the place is in, so nothing
  // about dates there can be worked out before it arrives.
  if (live.data) {
    return (
      <LoadedWeather
        {...props}
        live={live.data}
        refreshing={live.isFetching}
        refreshFailed={live.isError}
        onRefresh={() => void live.refetch()}
      />
    )
  }
  if (live.isError) {
    return (
      <ErrorNotice
        message={`The weather for ${props.place.name} couldn’t be loaded. ${failureAdvice(live.error)}`}
        onRetry={() => void live.refetch()}
        retrying={live.isFetching}
      />
    )
  }
  return <Loading label={`Loading weather for ${props.place.name}…`} className={CARD_HEIGHT} />
}

interface LoadedWeatherProps extends WeatherViewProps {
  live: LiveWeather
  refreshing: boolean
  refreshFailed: boolean
  onRefresh: () => void
}

function LoadedWeather({
  place,
  selection,
  units,
  onSelect,
  live,
  refreshing,
  refreshFailed,
  onRefresh,
}: LoadedWeatherProps) {
  const { timeZone } = live
  const now = useNow()
  const clock = toWallClock(now, timeZone)
  const today = clock.date
  const currentHour = Number(clock.time.slice(0, 2))
  const shown = selection ?? { date: today, hour: currentHour }
  const available = sourceForDate(shown.date, today) !== null
  const hours = useDayHours(place, shown.date, today, timeZone)

  function renderConditions() {
    if (!selection) {
      return (
        <ConditionsCard
          place={place}
          conditions={live.current}
          kind="live"
          timeZone={timeZone}
          units={units}
          action={
            <button
              type="button"
              onClick={() => {
                onRefresh()
                void hours.refetch()
              }}
              disabled={refreshing}
              className="min-h-11 rounded-lg border border-white px-4 font-medium disabled:opacity-70"
            >
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </button>
          }
        />
      )
    }
    if (!available) {
      const { first, last } = availableRange(today)
      return (
        <p role="status" className="rounded-xl border border-line bg-surface p-5">
          There’s no weather data for {formatLongDate(selection.date)}. Choose a date from{' '}
          {formatLongDate(first)} to {formatLongDate(last)}.
        </p>
      )
    }
    if (hours.data) {
      const time = hourToTime(selection.hour)
      const conditions = hours.data.find((hour) => toWallClock(hour.at, timeZone).time === time)
      if (conditions && conditions.temperature !== null) {
        return (
          <ConditionsCard
            place={place}
            conditions={conditions}
            kind={conditions.at <= now ? 'past' : 'forecast'}
            timeZone={timeZone}
            units={units}
          />
        )
      }
      return (
        <p role="status" className="rounded-xl border border-line bg-surface p-5">
          There’s no reading for {time} on {formatLongDate(selection.date)} in {place.name}. Try
          another hour.
        </p>
      )
    }
    // The hourly section below reports the error and offers the retry.
    if (hours.isError) return null
    return <Loading label="Loading conditions…" className={CARD_HEIGHT} />
  }

  return (
    <div className="space-y-6">
      {refreshFailed && (
        <ErrorNotice
          message="The latest update didn’t load, so this may be out of date."
          onRetry={onRefresh}
          retrying={refreshing}
        />
      )}
      {renderConditions()}
      <TimePicker shown={shown} isLive={selection === null} today={today} onSelect={onSelect} />
      {available && (
        <HourlyOutlook
          date={shown.date}
          hours={hours}
          selectedHour={selection?.hour ?? null}
          currentHour={shown.date === today ? currentHour : null}
          timeZone={timeZone}
          units={units}
          onSelectHour={(hour) => onSelect({ date: shown.date, hour })}
        />
      )}
      <DailyOutlook
        days={live.days}
        today={today}
        selectedDate={shown.date}
        units={units}
        onSelectDate={(date) => onSelect({ date, hour: shown.hour })}
      />
    </div>
  )
}

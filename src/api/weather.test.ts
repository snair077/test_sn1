import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { toWallClock } from '../lib/dates'
import { ARCHIVE_URL, AUCKLAND, FORECAST_URL, hourlyResponse, serveWeather } from '../test/fixtures'
import { server } from '../test/server'
import { searchPlaces } from './geocoding'
import { fetchDayHours, fetchLiveWeather } from './weather'

const TODAY = '2026-12-25'
const ZONE = 'Pacific/Auckland'

describe('fetchLiveWeather', () => {
  it('asks for the place’s own time zone and dates the days there', async () => {
    const requests = serveWeather()
    const live = await fetchLiveWeather(AUCKLAND)
    expect(requests[0]?.searchParams.get('timezone')).toBe('auto')
    expect(live.timeZone).toBe(ZONE)
    expect(live.days.map((day) => day.date)).toEqual([
      '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31',
    ])
  })
})

describe('fetchDayHours', () => {
  it.each([
    ['1940-01-01', ARCHIVE_URL, '1940-01-01', '1940-01-02'],
    ['2026-09-23', ARCHIVE_URL, '2026-09-22', '2026-09-24'], // today - 93
    ['2026-09-24', FORECAST_URL, '2026-09-24', '2026-09-25'], // today - 92
    ['2027-01-09', FORECAST_URL, '2027-01-08', '2027-01-09'], // today + 15
  ])('requests %s from %s', async (date, endpoint, start, end) => {
    const requests = serveWeather()
    await fetchDayHours(AUCKLAND, date, TODAY, ZONE)
    const url = requests[0]
    expect(url && url.origin + url.pathname).toBe(endpoint)
    expect(url?.searchParams.get('start_date')).toBe(start)
    expect(url?.searchParams.get('end_date')).toBe(end)
  })

  it.each(['1939-12-31', '2027-01-10'])('never calls the API for %s', async (date) => {
    const requests = serveWeather()
    await expect(fetchDayHours(AUCKLAND, date, TODAY, ZONE)).rejects.toThrow(RangeError)
    expect(requests).toHaveLength(0)
  })

  it('returns the 24 local hours when the date has a different offset from today', async () => {
    server.use(
      http.get(ARCHIVE_URL, ({ request }) => HttpResponse.json(hourlyResponse(new URL(request.url)))),
    )
    // Auckland is at +13 in December and +12 in July.
    const hours = await fetchDayHours(AUCKLAND, '2026-07-10', TODAY, ZONE)
    expect(hours).toHaveLength(24)
    expect(toWallClock(hours[0]?.at ?? 0, ZONE)).toEqual({ date: '2026-07-10', time: '00:00' })
    expect(hours[0]?.at).toBe(Date.parse('2026-07-09T12:00:00Z') / 1000)
  })

  it('leaves out the chance of rain for archive dates only', async () => {
    const requests = serveWeather()
    const old = await fetchDayHours(AUCKLAND, '2020-01-01', TODAY, ZONE)
    const recent = await fetchDayHours(AUCKLAND, TODAY, TODAY, ZONE)
    expect(requests[0]?.searchParams.get('hourly')).not.toContain('precipitation_probability')
    expect(old[0]?.precipitationChance).toBeNull()
    expect(recent[0]?.precipitationChance).toBe(55)
  })

  it('logs the reason and fails on a bad request', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    server.use(
      http.get(FORECAST_URL, () => HttpResponse.json({ error: true, reason: 'Bad date' }, { status: 400 })),
    )
    await expect(fetchDayHours(AUCKLAND, TODAY, TODAY, ZONE)).rejects.toMatchObject({ status: 400 })
    expect(log).toHaveBeenCalledWith(expect.stringContaining('Bad date'))
  })
})

describe('searchPlaces', () => {
  it('treats a missing results field as no matches', async () => {
    server.use(http.get('https://geocoding-api.open-meteo.com/v1/search', () => HttpResponse.json({})))
    expect(await searchPlaces('zzzz')).toEqual([])
  })

  it('does not call the API for one character', async () => {
    expect(await searchPlaces(' a ')).toEqual([])
  })
})

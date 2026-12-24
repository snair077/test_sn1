import { QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createQueryClient } from './api/queryClient'
import { App } from './App'
import { FORECAST_URL, hourlyResponse, liveResponse, NOW, SEARCH_URL, serveWeather } from './test/fixtures'
import { server } from './test/server'

const AUCKLAND_URL = '/?place=Auckland&country=New+Zealand&lat=-36.85&lon=174.76'

function renderApp(url = '/') {
  window.history.replaceState(null, '', url)
  const client = createQueryClient()
  client.setDefaultOptions({ queries: { ...client.getDefaultOptions().queries, retry: false } })
  render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  )
  return userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
}

const conditions = () => screen.findByRole('region', { name: 'Conditions' })
const params = () => new URLSearchParams(window.location.search)

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, shouldAdvanceTime: true })
})
afterEach(() => {
  vi.useRealTimers()
})

it('searches by keyboard and shows live weather in the place’s own time', async () => {
  serveWeather()
  server.use(
    http.get(SEARCH_URL, () =>
      HttpResponse.json({
        results: [
          { id: 1, name: 'Auckland', admin1: 'California', country: 'United States', latitude: 36.59, longitude: -119.11 },
          { id: 2, name: 'Auckland', admin1: 'Auckland', country: 'New Zealand', latitude: -36.85, longitude: 174.76 },
        ],
      }),
    ),
  )
  const user = renderApp()
  await user.type(screen.getByRole('combobox', { name: 'City or postal code' }), 'auck')
  expect(await screen.findByRole('option', { name: /California, United States/ })).toBeVisible()
  await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')

  const card = await conditions()
  expect(card).toHaveTextContent('Auckland, New Zealand')
  expect(within(card).getByText('Live')).toBeVisible()
  expect(card).toHaveTextContent('20°C')
  // It is still Thursday 24 December, 15:20 in UTC.
  expect(card).toHaveTextContent(/Friday,? 25 December 2026, 04:15 local time \(GMT\+13\)/)
  expect(screen.getByLabelText('Date')).toHaveValue('2026-12-25')
  expect(params().get('lat')).toBe('-36.85')
  expect(screen.getByRole('navigation', { name: 'Recent' })).toHaveTextContent('Auckland')
})

it('sends one search after typing stops', async () => {
  const names: (string | null)[] = []
  server.use(
    http.get(SEARCH_URL, ({ request }) => {
      names.push(new URL(request.url).searchParams.get('name'))
      return HttpResponse.json({})
    }),
  )
  const user = renderApp()
  await user.type(screen.getByRole('combobox'), 'zzzz')
  expect(await screen.findByText(/No places found for “zzzz”/)).toBeVisible()
  expect(names).toEqual(['zzzz'])
})

it('lets the user retry a failed search', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  server.use(http.get(SEARCH_URL, () => new HttpResponse(null, { status: 500 })))
  const user = renderApp()
  await user.type(screen.getByRole('combobox'), 'oslo')
  const alert = await screen.findByRole('alert')
  server.use(
    http.get(SEARCH_URL, () =>
      HttpResponse.json({ results: [{ id: 1, name: 'Oslo', country: 'Norway', latitude: 59.9, longitude: 10.7 }] }),
    ),
  )
  await user.click(within(alert).getByRole('button', { name: 'Try again' }))
  expect(await screen.findByRole('option', { name: /Oslo/ })).toBeVisible()
})

it('labels hours before now as past and later hours as forecast, and returns to live', async () => {
  serveWeather()
  const user = renderApp(AUCKLAND_URL)
  await conditions()

  await user.selectOptions(screen.getByLabelText('Time'), '04:00')
  expect(await within(await conditions()).findByText('Past')).toBeVisible()
  await user.selectOptions(screen.getByLabelText('Time'), '05:00')
  expect(await within(await conditions()).findByText('Forecast')).toBeVisible()
  expect(params().get('date')).toBe('2026-12-25')
  expect(params().get('time')).toBe('05:00')

  await user.click(screen.getByRole('button', { name: 'Back to live' }))
  expect(await within(await conditions()).findByText('Live')).toBeVisible()
  expect(params().has('date')).toBe(false)
})

it('restores a past date from the URL and hides fields the archive lacks', async () => {
  serveWeather()
  renderApp(`${AUCKLAND_URL}&date=2001-07-10&time=09:00`)
  const card = await conditions()
  expect(within(card).getByText('Past')).toBeVisible()
  expect(card).toHaveTextContent(/Tuesday,? 10 July 2001, 09:00 local time \(GMT\+12\)/)
  expect(card).not.toHaveTextContent('Chance of rain or snow')
})

it('says which dates are available instead of requesting others', async () => {
  const requests = serveWeather()
  renderApp(AUCKLAND_URL)
  await conditions()
  await screen.findByRole('button', { name: /^00:00/ })
  const before = requests.length
  fireEvent.change(screen.getByLabelText('Date'), { target: { value: '1939-12-31' } })
  expect(await screen.findByText(/no weather data for Sunday,? 31 December 1939/)).toHaveTextContent(
    /Choose a date from Monday,? 1 January 1940 to Saturday,? 9 January 2027\./,
  )
  expect(requests).toHaveLength(before)
})

it('opens an hour and a day from the outlook', async () => {
  serveWeather()
  const user = renderApp(AUCKLAND_URL)
  await user.click(await screen.findByRole('button', { name: /^18:00/ }))
  expect(await conditions()).toHaveTextContent(/Friday,? 25 December 2026, 18:00/)
  await user.click(screen.getByRole('button', { name: /^Sat 26 Dec/ }))
  await waitFor(async () => expect(await conditions()).toHaveTextContent(/Saturday,? 26 December 2026, 18:00/))
})

it('switches units without another request', async () => {
  const requests = serveWeather()
  const user = renderApp(AUCKLAND_URL)
  await conditions()
  await screen.findByRole('button', { name: /^00:00/ })
  const before = requests.length
  await user.click(screen.getByRole('radio', { name: 'Fahrenheit' }))
  await user.click(screen.getByRole('radio', { name: 'Miles per hour' }))
  const card = await conditions()
  expect(card).toHaveTextContent('68°F')
  expect(card).toHaveTextContent('10 mph SW')
  expect(requests).toHaveLength(before)
})

it('shows a retry when the weather fails to load', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  server.use(http.get(FORECAST_URL, () => HttpResponse.json({ error: true, reason: 'x' }, { status: 400 })))
  const user = renderApp(AUCKLAND_URL)
  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('The weather for Auckland couldn’t be loaded')
  serveWeather()
  await user.click(within(alert).getByRole('button', { name: 'Try again' }))
  expect(await conditions()).toHaveTextContent('20°C')
})

it('explains a reached request limit', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  server.use(http.get(FORECAST_URL, () => HttpResponse.json({ error: true, reason: 'limit' }, { status: 429 })))
  renderApp(AUCKLAND_URL)
  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('The weather service has reached its request limit')
  expect(alert).not.toHaveTextContent('connection')
})

it('refreshes after 15 minutes and keeps the old reading if that fails', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  let temperature = 20
  let failing = false
  server.use(
    http.get(FORECAST_URL, ({ request }) => {
      const url = new URL(request.url)
      if (!url.searchParams.has('current')) return HttpResponse.json(hourlyResponse(url))
      return failing
        ? new HttpResponse(null, { status: 500 })
        : HttpResponse.json(liveResponse({ temperature_2m: temperature }))
    }),
  )
  renderApp(AUCKLAND_URL)
  expect(await conditions()).toHaveTextContent('20°C')

  temperature = 23
  await act(() => vi.advanceTimersByTimeAsync(15 * 60_000))
  await waitFor(async () => expect(await conditions()).toHaveTextContent('23°C'))

  failing = true
  await act(() => vi.advanceTimersByTimeAsync(15 * 60_000))
  expect(await screen.findByText(/The latest update didn’t load/)).toBeVisible()
  expect(await conditions()).toHaveTextContent('23°C')
})

it('asks for location only on request, and search survives a refusal', async () => {
  const getCurrentPosition = vi.fn((_ok: PositionCallback, fail?: PositionErrorCallback | null) =>
    fail?.({ code: 1, PERMISSION_DENIED: 1 } as GeolocationPositionError),
  )
  vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { geolocation: { getCurrentPosition } }))
  const user = renderApp()
  expect(getCurrentPosition).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Use my location' }))
  expect(await screen.findByText(/Location access is off/)).toBeVisible()
  expect(screen.getByRole('combobox')).toBeEnabled()
  vi.unstubAllGlobals()
})

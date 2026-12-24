# Weather app

An interactive web app that shows the weather for any place in the world: live conditions now, or the weather at a date and time the user picks (past or forecast).

**Status:** the first version is built and covers everything under "What the app does". When you change the stack, commands, layout or behaviour, update this file in the same change so it stays true.

## What the app does

1. **Find a place.** Search by city or postal code with suggestions as the user types, or use the browser's location. Show region and country with every suggestion, because many places share a name.
2. **Show live weather.** Temperature, feels-like, conditions, humidity, wind and precipitation, with the time of the reading. Refresh every 15 minutes while the tab is visible, and on demand.
3. **Pick a date and time.** The same details for a chosen hour, in the past or up to 15 days ahead. Label the result as live, forecast or past.
4. **Show the outlook.** Hourly for the selected day, and daily for the next 7 days.
5. **Remember preferences.** Units (°C/°F, km/h/mph) and recent places, saved in the browser.

Not in scope unless asked: accounts, a backend, push notifications, weather map layers.

## Stack

- React and TypeScript (strict), built with Vite
- TanStack Query for fetching, caching and refreshing
- Tailwind CSS for styling
- Vitest, React Testing Library and MSW for tests
- npm, on Node 22.13 or later
- TypeScript stays on 6.0 until typescript-eslint supports 7

The app is static and calls the weather API directly from the browser. Ask before adding a backend or another major dependency.

## Commands

- `npm run dev`: start the local server
- `npm run build`: type-check and build for production
- `npm run preview`: serve the production build
- `npm run lint`: run ESLint
- `npm test -- --run`: run all tests once
- `npm test -- --run path/to/file.test.ts`: run one test file

Before calling a change done, run lint, tests and build, and try the changed flow in a browser.

## Layout

```
src/
  App.tsx      page shell
  viewState.ts selected place, date and time, kept in the URL
  api/         Open-Meteo clients; the only code that calls fetch (ESLint enforces this)
  features/    search, current, timepicker, outlook, settings
  components/  shared UI with no data fetching
  lib/         helpers: dates, date availability, units, weather codes, clock
  test/        MSW server and shared fixtures
```

Keep tests beside the file they cover. Convert API responses to the app's own types in `src/api/`, so components never see raw Open-Meteo field names.

## Weather data: Open-Meteo

No API key is needed for non-commercial use. Docs: https://open-meteo.com/en/docs

| Need | Endpoint |
| --- | --- |
| Place search | `https://geocoding-api.open-meteo.com/v1/search` |
| Live, forecast, last 92 days | `https://api.open-meteo.com/v1/forecast` |
| Older dates, back to 1940 | `https://archive-api.open-meteo.com/v1/archive` |

Choosing an endpoint for a date (`today` is the date **at the place**, not on the user's device):

- Now: forecast endpoint with `current=`
- `today - 92` to `today + 15`: forecast endpoint with `start_date`, `end_date` and `hourly=`
- Before that, from 1940: archive endpoint with the same parameters
- Outside both ranges: don't call the API; tell the user which dates are available

Things that are easy to get wrong:

- **Time zones.** Always send `timezone=auto`. The default is GMT, and daily data requires a time zone. Also send `timeformat=unixtime` and convert with the returned `timezone`: ISO times use the place's offset at the moment of the request, so they are an hour out for dates across a daylight saving change. For the same reason `fetchDayHours` asks for a day either side and keeps the hours that fall on the date locally. Handle dates as `YYYY-MM-DD` strings through `src/lib/dates.ts`, never the device's zone. Show times in the place's zone and say so.
- **Archive differences.** The archive lacks some forecast variables, such as precipitation probability. Treat those fields as optional and hide them when missing.
- **Live means modelled.** `current` values come from 15-minute model data, not a station reading. Show their timestamp, and don't poll more often than that.
- **Search.** One character returns nothing, two match exact names only, three or more match prefixes. Start at two characters and debounce by 300 ms. Treat a missing `results` field as no matches.
- **Errors.** Bad parameters return HTTP 400 with `{"error": true, "reason": "..."}`. Log the reason, and show the user a plain message with a retry button.
- **Weather codes.** `weather_code` is a WMO code. Map codes to labels and icons in one file in `src/lib/`, use `is_day` for day and night icons, and give unknown codes a fallback.
- **Limits.** Going over returns HTTP 429, and the app says so instead of blaming the connection. The free tier allows 600 calls a minute, 5,000 an hour and 10,000 a day. Cache by place and date. Requests are always metric and units are converted in `src/lib/units.ts`, so switching units needs no request.
- **Licence.** Data is CC BY 4.0, so keep a visible "Weather data by Open-Meteo.com" link. Ads, subscriptions or commercial use need a paid plan, and its key must not ship in browser code.

## Interface rules

- Every data view has loading, empty, error and loaded states. Keep old data on screen while refreshing.
- Ask for the user's location only after they press the location button. If they decline, search must still work.
- Keep the selected place, date and time in the URL so a view can be shared or reloaded.
- Design for phones first. All controls work by keyboard and have labels, and colour is never the only signal.

## Tests

- Mock the network with MSW. Tests never call the real API.
- Use a fixed clock for anything that depends on the current time.
- Always cover: the endpoint boundaries above, a place whose date differs from the device's, unit conversion, unknown weather codes, no search results, and a failed request.

## Git

- Work on a branch and open a pull request; don't commit straight to `main`.
- This repository is public. Never commit keys, `.env` files or personal data.

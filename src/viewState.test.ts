import { expect, it } from 'vitest'
import { parseViewState, toSearch } from './viewState'

it('round-trips a place, date and time', () => {
  const view = {
    place: { name: 'São Paulo', region: 'São Paulo', country: 'Brazil', latitude: -23.55, longitude: -46.64 },
    selection: { date: '2026-12-24', hour: 9 },
  }
  expect(parseViewState(toSearch(view))).toEqual(view)
})

it('ignores values that make no sense', () => {
  expect(parseViewState('?lat=&lon=10')).toEqual({ place: null, selection: null })
  expect(parseViewState('?lat=95&lon=10&date=2026-02-30')).toEqual({ place: null, selection: null })
  expect(parseViewState('?date=2026-02-20&time=99:00').selection).toEqual({ date: '2026-02-20', hour: 12 })
})

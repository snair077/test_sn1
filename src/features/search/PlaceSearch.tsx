import { useQuery } from '@tanstack/react-query'
import { useId, useState, type KeyboardEvent } from 'react'
import { MIN_SEARCH_LENGTH, searchPlaces, type PlaceMatch } from '../../api/geocoding'
import type { Place } from '../../api/types'
import { ErrorNotice } from '../../components/ErrorNotice'
import { useDebounced } from './useDebounced'

const DEBOUNCE_MS = 300

function whereabouts(place: Place): string {
  return [place.region, place.country].filter(Boolean).join(', ')
}

export function PlaceSearch({ onSelect }: { onSelect: (place: Place) => void }) {
  const id = useId()
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  const typed = text.trim()
  const query = useDebounced(typed, DEBOUNCE_MS)
  const search = useQuery({
    queryKey: ['places', query.toLowerCase()],
    queryFn: ({ signal }) => searchPlaces(query, signal),
    enabled: query.length >= MIN_SEARCH_LENGTH,
    staleTime: Infinity,
  })

  const showing = open && typed.length >= MIN_SEARCH_LENGTH
  // Until the debounce settles, the results on hand are for an earlier query.
  const settled = query === typed
  const matches = (showing && settled && search.data) || []
  const failed = showing && settled && search.isError

  let status = ''
  if (showing && !failed) {
    if (!settled || search.isPending) status = 'Searching…'
    else if (matches.length === 0) status = `No places found for “${typed}”. Check the spelling or try a nearby city.`
  }

  function choose({ name, region, country, latitude, longitude }: PlaceMatch) {
    onSelect({ name, region, country, latitude, longitude })
    setText('')
    setOpen(false)
    setActive(-1)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      setOpen(false)
      setActive(-1)
      return
    }
    if (matches.length === 0) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((active + 1) % matches.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive(active <= 0 ? matches.length - 1 : active - 1)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const match = matches[Math.max(active, 0)]
      if (match) choose(match)
    }
  }

  const listId = `${id}-list`
  const optionId = (index: number) => `${id}-option-${index}`

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <label htmlFor={`${id}-input`} className="mb-1 block text-sm font-medium">
        City or postal code
      </label>
      <input
        id={`${id}-input`}
        type="text"
        role="combobox"
        autoComplete="off"
        spellCheck={false}
        placeholder="Search for a place"
        aria-autocomplete="list"
        aria-expanded={matches.length > 0}
        aria-controls={listId}
        aria-activedescendant={active >= 0 && active < matches.length ? optionId(active) : undefined}
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        className="h-12 w-full rounded-lg border border-line bg-surface px-4 text-base placeholder:text-muted"
      />

      <div className="absolute inset-x-0 top-full z-10 mt-1">
        <ul
          id={listId}
          role="listbox"
          aria-label="Matching places"
          hidden={matches.length === 0}
          className="max-h-80 overflow-y-auto rounded-lg border border-line bg-surface py-1 shadow-lg"
        >
          {matches.map((match, index) => (
            <li
              key={match.id}
              id={optionId(index)}
              role="option"
              aria-selected={index === active}
              // Keep focus in the input so the list does not close before the click lands.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(match)}
              className="cursor-pointer px-4 py-2 hover:bg-raised aria-selected:bg-raised"
            >
              <span className="block font-medium">{match.name}</span>
              <span className="block text-sm text-muted">{whereabouts(match)}</span>
            </li>
          ))}
        </ul>
        <p
          role="status"
          className={status ? 'rounded-lg border border-line bg-surface px-4 py-3 shadow-lg' : 'sr-only'}
        >
          {status}
        </p>
        {failed && (
          <ErrorNotice
            message="Place search isn’t working right now."
            onRetry={() => void search.refetch()}
            retrying={search.isFetching}
          />
        )}
      </div>
    </div>
  )
}

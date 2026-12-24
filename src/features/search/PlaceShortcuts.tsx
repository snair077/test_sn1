import type { Place } from '../../api/types'

interface PlaceShortcutsProps {
  title: string
  places: Place[]
  onSelect: (place: Place) => void
}

export function PlaceShortcuts({ title, places, onSelect }: PlaceShortcutsProps) {
  if (places.length === 0) return null
  return (
    <nav aria-label={title} className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted">{title}</span>
      {places.map((place) => (
        <button
          key={`${place.latitude},${place.longitude}`}
          type="button"
          onClick={() => onSelect(place)}
          title={[place.name, place.region, place.country].filter(Boolean).join(', ')}
          className="min-h-9 rounded-full bg-raised px-3 text-sm font-medium"
        >
          {place.name}
        </button>
      ))}
    </nav>
  )
}

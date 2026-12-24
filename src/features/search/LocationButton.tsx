import { useState } from 'react'
import type { Place } from '../../api/types'

type Status = 'idle' | 'locating' | 'denied' | 'failed'

const MESSAGES: Record<Status, string> = {
  idle: '',
  locating: 'Finding your location…',
  denied: 'Location access is off for this site. You can still search for a place.',
  failed: 'Your location couldn’t be found. You can still search for a place.',
}

/** Two decimals is about a kilometre: enough for weather, vaguer in shared links. */
function coarse(degrees: number): number {
  return Math.round(degrees * 100) / 100
}

export function LocationButton({ onLocate }: { onLocate: (place: Place) => void }) {
  const [status, setStatus] = useState<Status>('idle')

  function locate() {
    if (!('geolocation' in navigator)) {
      setStatus('failed')
      return
    }
    setStatus('locating')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setStatus('idle')
        onLocate({
          name: 'Your location',
          latitude: coarse(coords.latitude),
          longitude: coarse(coords.longitude),
        })
      },
      (error) => setStatus(error.code === error.PERMISSION_DENIED ? 'denied' : 'failed'),
      { timeout: 10_000, maximumAge: 5 * 60_000 },
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <button
        type="button"
        onClick={locate}
        disabled={status === 'locating'}
        className="min-h-11 rounded-lg border border-line bg-surface px-4 font-medium disabled:opacity-60"
      >
        Use my location
      </button>
      <p role="status" className="text-sm text-muted">
        {MESSAGES[status]}
      </p>
    </div>
  )
}

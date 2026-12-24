import type { ReactNode } from 'react'
import type { WeatherIconName } from '../lib/weatherCodes'

const CLOUD = 'M7 18a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.5 1.3A3.4 3.4 0 0 1 17 18z'
const HIGH_CLOUD = 'M7 15a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.5 1.3A3.4 3.4 0 0 1 17 15z'

const cloud = <path d={CLOUD} />
const highCloud = <path d={HIGH_CLOUD} />

const SHAPES: Record<WeatherIconName, ReactNode> = {
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </>
  ),
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />,
  'partly-day': (
    <>
      <path d="M14.5 3v1.5M20.5 5.5l-1.1 1.1M22.5 11H21M17.7 9.8a3.6 3.6 0 0 0-6.2-2.6" />
      <path d={CLOUD} transform="translate(-1 2)" />
    </>
  ),
  'partly-night': (
    <>
      <path d="M12.5 6.5A5 5 0 0 1 15 2.5a5 5 0 0 0 5.5 8" />
      <path d={CLOUD} transform="translate(-1 2)" />
    </>
  ),
  cloud,
  fog: (
    <>
      <path d={HIGH_CLOUD} transform="translate(0 -2)" />
      <path d="M5 16.5h14M7 20h10" />
    </>
  ),
  drizzle: (
    <>
      {highCloud}
      <path d="M9 18v1M12 20v1M15 18v1" />
    </>
  ),
  rain: (
    <>
      {highCloud}
      <path d="M9 17.5l-1 3M12.5 17.5l-1 3M16 17.5l-1 3" />
    </>
  ),
  snow: (
    <>
      {highCloud}
      <path d="M8 18.5h.01M12 18.5h.01M16 18.5h.01M10 21.3h.01M14 21.3h.01" strokeWidth="2.2" />
    </>
  ),
  thunder: (
    <>
      {highCloud}
      <path d="M12.5 15l-2.5 3.5h3.5L11 22" />
    </>
  ),
  unknown: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.7 9.5a2.4 2.4 0 1 1 3.5 2.1c-.8.5-1.2.9-1.2 1.9M12 16.5h.01" />
    </>
  ),
}

/** Decorative: always show the condition's label next to it. */
export function WeatherIcon({ name, className }: { name: WeatherIconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {SHAPES[name]}
    </svg>
  )
}

import { lazyMeterLabel, lazyMeterUnavailable } from '../lib/copy'
import type { TransportMode } from '../types/transport'

interface LazyMeterProps {
  /** Real duration in seconds from the route data; null when unavailable. */
  durationSeconds?: number | null
  /** The transport mode the duration belongs to. */
  mode?: TransportMode
}

const MODE_NOUNS: Record<TransportMode, string> = {
  WALK: 'walk',
  DRIVE: 'drive',
  TRANSIT: 'ride',
}

/**
 * Lazy Meter — a playful reaction to the REAL route duration.
 *
 * The actual duration always renders next to the label, so the joke never
 * replaces the data. No route means the honest unavailable message: no
 * duration is ever invented and an API error is never treated as a journey.
 */
export default function LazyMeter({ durationSeconds, mode }: LazyMeterProps) {
  if (durationSeconds === null || durationSeconds === undefined) {
    return (
      <span className="ml-lazy-meter ml-lazy-meter--muted" title={lazyMeterUnavailable}>
        <i className="bi bi-cloud-slash" aria-hidden="true"></i>
        {lazyMeterUnavailable}
      </span>
    )
  }

  const minutes = Math.round(durationSeconds / 60)
  const label = lazyMeterLabel(minutes)
  const noun = mode ? MODE_NOUNS[mode] : null

  return (
    <span
      className="ml-lazy-meter"
      title={noun ? `Actual ${noun}: ${minutes} min` : `Actual journey: ${minutes} min`}
    >
      <i className="bi bi-lightning-charge-fill" aria-hidden="true"></i>
      {label}
    </span>
  )
}

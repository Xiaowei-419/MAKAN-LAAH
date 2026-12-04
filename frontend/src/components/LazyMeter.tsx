import { lazyMeterLabel } from '../lib/copy'

interface LazyMeterProps {
  /** Real duration in seconds from the route data; null when unavailable. */
  durationSeconds?: number | null
}

/**
 * Lazy Meter — a playful reaction to the REAL route duration.
 *
 * The actual duration always renders next to the label, so the joke never
 * replaces the data. No route means no label: nothing is invented.
 */
export default function LazyMeter({ durationSeconds }: LazyMeterProps) {
  if (durationSeconds === null || durationSeconds === undefined) {
    return null
  }

  const minutes = Math.round(durationSeconds / 60)
  const label = lazyMeterLabel(minutes)

  return (
    <span className="ml-lazy-meter" title={`Actual journey: ${minutes} min`}>
      <i className="bi bi-lightning-charge-fill" aria-hidden="true"></i>
      {label}
    </span>
  )
}

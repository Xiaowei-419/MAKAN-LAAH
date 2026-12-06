import type { ReactNode } from 'react'
import LazyMeter from './LazyMeter'
import { copy } from '../lib/copy'
import { formatDistance, formatDuration, formatScore } from '../lib/format'
import { TRANSPORT_OPTIONS, transportOption } from '../lib/searchOptions'
import type { RecommendationModeScore } from '../types/recommendation'
import type { TransportMode, TransportRoute } from '../types/transport'

interface TransportComparisonProps {
  routes: TransportRoute[] | null
  finalScores?: RecommendationModeScore[] | null
  loading?: boolean
  error?: string | null
  onRetry?: () => void
  originLabel?: string
  destinationLabel?: string
  pendingMessage?: ReactNode
}

function modeLabel(mode: TransportMode): string {
  return transportOption(mode).label
}

/** Playful one-liner per mode — always shown beside the real duration, never instead of it. */
function modeFlavor(mode: TransportMode): string {
  if (mode === 'WALK') return copy.transportWalk
  if (mode === 'DRIVE') return copy.transportDrive
  return copy.transportTransit
}

export default function TransportComparison({
  routes,
  finalScores,
  loading = false,
  error = null,
  onRetry,
  originLabel,
  destinationLabel,
  pendingMessage,
}: TransportComparisonProps) {
  const byMode = new Map((routes ?? []).map((route) => [route.mode, route]))
  const scoreByMode = new Map((finalScores ?? []).map((score) => [score.mode, score]))
  const showRows = Array.isArray(routes) && !loading && !error

  return (
    <section className="ml-transport-comparison" id="journey" aria-labelledby="journey-heading">
      <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
        <div>
          <p className="ml-eyebrow mb-1">Getting there</p>
          <h2 className="h5 fw-bold mb-0" id="journey-heading">
            Walk, drive or take transit
          </h2>
        </div>
        <span className="ml-transport-badge" aria-hidden="true">
          <i className="bi bi-signpost-split"></i>
        </span>
      </div>

      {(originLabel || destinationLabel) && (
        <p className="small text-muted mb-3">
          {originLabel ?? 'Your start'} <i className="bi bi-arrow-right mx-1" aria-hidden="true"></i>{' '}
          {destinationLabel ?? 'this restaurant'}
        </p>
      )}

      {loading && (
        <div className="ml-route-loading" role="status" aria-live="polite">
          <span className="spinner-border spinner-border-sm text-success" aria-hidden="true"></span>
          <span>Comparing walking, driving and transit…</span>
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-warning mb-0" role="alert">
          <p className="fw-semibold mb-1">Journey comparison unavailable</p>
          <p className="small mb-2">{error}</p>
          {onRetry && (
            <button type="button" className="btn btn-sm btn-outline-dark" onClick={onRetry}>
              Try again
            </button>
          )}
        </div>
      )}

      {!loading && !error && !Array.isArray(routes) && (
        <div className="ml-route-pending">
          {pendingMessage ?? 'Choose a starting point to compare journeys.'}
        </div>
      )}

      {showRows && (
        <ul className="list-unstyled mb-0">
          {TRANSPORT_OPTIONS.map((option) => {
            const route = byMode.get(option.value)
            const available = route?.available === true
            const duration = formatDuration(route?.durationSeconds)
            const distance = formatDistance(route?.distanceMeters)
            const finalScore = formatScore(scoreByMode.get(option.value)?.finalScore)

            return (
              <li
                key={option.value}
                className={`ml-route-row${available ? '' : ' is-unavailable'}`}
              >
                <span className="ml-route-icon" aria-hidden="true">
                  <i className={`bi ${option.icon}`}></i>
                </span>

                <div className="flex-grow-1">
                  <div className="ml-route-line">
                    <span className="fw-semibold">{option.label}</span>
                    <span className="ml-route-time">
                      {available ? (duration ?? 'Time unavailable') : 'Unavailable'}
                    </span>
                  </div>

                  <div className="ml-route-detail">
                    {available ? (
                      <>
                        {distance && <span>{distance}</span>}
                        <LazyMeter durationSeconds={route?.durationSeconds} mode={option.value} />
                        <span className="ml-route-flavor">{modeFlavor(option.value)}</span>
                        {route?.summary && <span>{route.summary}</span>}
                        {finalScore && (
                          <span className="ml-route-score">
                            <i className="bi bi-stars" aria-hidden="true"></i>
                            Overall {finalScore}
                          </span>
                        )}
                        {!distance && !route?.summary && !finalScore && <span>Route found</span>}
                      </>
                    ) : (
                      <span>{route?.message ?? `No ${modeLabel(option.value).toLowerCase()} route found.`}</span>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

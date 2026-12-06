import type { ReactNode } from 'react'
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
        <div className="ml-route-cards">
          {TRANSPORT_OPTIONS.map((option) => {
            const route = byMode.get(option.value)
            const available = route?.available === true
            const duration = formatDuration(route?.durationSeconds)
            const distance = formatDistance(route?.distanceMeters)
            const finalScore = formatScore(scoreByMode.get(option.value)?.finalScore)

            return (
              <div
                key={option.value}
                className={`ml-route-card${available ? '' : ' is-unavailable'}`}
              >
                <p className="ml-route-card-mode mb-0">
                  <i className={`bi ${option.icon}`} aria-hidden="true"></i>
                  {option.label}
                </p>
                {available ? (
                  <>
                    <p className="ml-route-card-duration mb-0">
                      {duration ?? 'Time unavailable'}
                    </p>
                    {finalScore && (
                      <p className="ml-route-card-score mb-0">
                        <i className="bi bi-stars" aria-hidden="true"></i>
                        {finalScore}
                      </p>
                    )}
                    <p className="ml-route-card-meta mb-0">
                      {[distance, route?.summary].filter(Boolean).join(' · ') || 'Route found'}
                    </p>
                  </>
                ) : (
                  <p className="ml-route-card-unavailable mb-0">
                    {route?.message ?? `No ${modeLabel(option.value).toLowerCase()} route found.`}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import PageLoader from '../components/PageLoader'
import SetupNotice from '../components/SetupNotice'
import StatePanel from '../components/StatePanel'
import TransportComparison from '../components/TransportComparison'
import { useAuth } from '../hooks/useAuth'
import { useRecommendation } from '../hooks/useRecommendation'
import { apiErrorCode, apiErrorStatus, friendlyApiError, isColdStartLike } from '../lib/apiError'
import { copy } from '../lib/copy'
import {
  budgetStatusCopy,
  formatOpeningState,
  formatPriceLevel,
  formatRating,
  formatReviewCount,
  formatScore,
  humanizeCategory,
  resolvePhotoUrl,
} from '../lib/format'
import { numberParam } from '../lib/query'
import {
  parseBudgetLevel,
  parseCategoryType,
  parseRadiusMeters,
} from '../lib/searchOptions'
import { listSavedPlaces, removeSavedPlace, savePlace } from '../services/savedService'

const API_DOCS_URL =
  'https://github.com/Xiaowei-419/MAKAN-LAAH/blob/main/docs/api-documentation.md'

export default function RestaurantDetailsPage() {
  const { placeId } = useParams<{ placeId: string }>()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()

  const originLat = numberParam(searchParams.get('originLat'))
  const originLng = numberParam(searchParams.get('originLng'))
  const origin =
    originLat !== null && originLng !== null ? { lat: originLat, lng: originLng } : null

  const budget = parseBudgetLevel(searchParams.get('budget'))
  const categoryFilter = parseCategoryType(searchParams.get('category'))
  const radiusMeters = parseRadiusMeters(searchParams.get('radiusMeters'))

  const { state, retry, isSlowLoading } = useRecommendation(
    placeId ? { placeId, origin, budget, category: categoryFilter, radiusMeters } : null,
  )
  const data = state.status === 'success' ? state.data : null
  const details = data?.place ?? null
  const routes = data?.routes ?? null
  const recommendation = data?.recommendation ?? null

  const { user, accessToken } = useAuth()
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [failedPlaceId, setFailedPlaceId] = useState<string | null>(null)

  const loginHref = `/login?next=${encodeURIComponent(location.pathname + location.search)}`

  useEffect(() => {
    if (!accessToken || !placeId) {
      return
    }

    const controller = new AbortController()
    let active = true

    listSavedPlaces(accessToken, controller.signal)
      .then((response) => {
        if (active) {
          setSaved(response.results.some((item) => item.placeId === placeId))
        }
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === 'AbortError') {
          return
        }
        // Saved places may not be connected yet; the save button explains on click.
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [accessToken, placeId])

  async function handleSaveToggle() {
    if (!accessToken || !details) {
      return
    }

    setSaving(true)
    setSaveError(null)

    try {
      if (saved) {
        await removeSavedPlace(accessToken, details.placeId)
        setSaved(false)
      } else {
        await savePlace(accessToken, { placeId: details.placeId })
        setSaved(true)
      }
    } catch (error) {
      setSaveError(friendlyApiError(error, 'Could not update saved places.'))
    } finally {
      setSaving(false)
    }
  }

  if (!placeId) {
    return (
      <section className="ml-page">
        <div className="container">
          <StatePanel
            tone="error"
            icon="bi-exclamation-triangle"
            title="Restaurant not found"
            message="This link is missing a place id."
            actions={
              <Link to="/discover" className="btn ml-btn-primary">
                Back to discovery
              </Link>
            }
          />
        </div>
      </section>
    )
  }

  if (state.status === 'loading' || state.status === 'idle') {
    return (
      <section className="ml-page">
        <div className="container">
          <PageLoader
            label={isSlowLoading ? copy.coldStart : copy.loading}
          />
          {isSlowLoading && (
            <p className="text-center text-muted small mb-0" role="status" aria-live="polite">
              The backend is starting up after some idle time. This can take up to a minute on
              the free hosting tier — hang tight.
            </p>
          )}
        </div>
      </section>
    )
  }

  if (state.status === 'error') {
    const status = apiErrorStatus(state.error)
    const code = apiErrorCode(state.error)

    return (
      <section className="ml-page">
        <div className="container">
          <button
            type="button"
            className="ml-back-link"
            onClick={() => navigate(-1)}
          >
            <i className="bi bi-arrow-left" aria-hidden="true"></i> Back
          </button>

          {code === 'PROVIDER_NOT_CONFIGURED' ? (
            <SetupNotice
              title="Live restaurant data is not connected yet"
              icon="bi-plug"
              actions={
                <>
                  <Link to="/discover" className="btn ml-btn-primary">
                    Back to discovery
                  </Link>
                  <a
                    href={API_DOCS_URL}
                    className="btn btn-outline-dark"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Read the API contract
                  </a>
                </>
              }
            >
              <p>
                This page calls <code>POST /api/v1/recommendations</code>, but the
                backend has no Google Places key configured. Add{' '}
                <code>GOOGLE_MAPS_API_KEY</code> to the backend environment and restart
                the API.
              </p>
              <p className="small text-muted mb-0">
                No restaurant details are invented when the source is unavailable.
              </p>
            </SetupNotice>
          ) : status === 404 ? (
            <StatePanel
              tone="info"
              icon="bi-search"
              title="Restaurant not found"
              message="The place id may be wrong, or the restaurant is no longer available."
              actions={
                <Link to="/discover" className="btn ml-btn-primary">
                  Search again
                </Link>
              }
            />
          ) : (
            <StatePanel
              tone="error"
              icon="bi-exclamation-triangle"
              title="Could not load this restaurant"
              message={
                isColdStartLike(state.error)
                  ? 'The backend may still be waking up from sleep (up to a minute on the free hosting tier) and was already retried once. Please try again in a moment.'
                  : friendlyApiError(state.error, 'Something went wrong.')
              }
              actions={
                <>
                  <button type="button" className="btn ml-btn-primary" onClick={retry}>
                    Try again
                  </button>
                  <Link to="/discover" className="btn btn-outline-dark">
                    Back to discovery
                  </Link>
                </>
              }
            />
          )}
        </div>
      </section>
    )
  }

  if (!details) {
    return null
  }

  const rating = formatRating(details.rating)
  const reviews = formatReviewCount(details.reviewCount)
  const price = formatPriceLevel(details.priceLevel)
  const score = formatScore(recommendation?.foodMatchScore ?? details.score)
  const category = humanizeCategory(details.category)
  const openingState = formatOpeningState(details.openNow)
  const reasons = (recommendation?.reasons ?? details.reasons ?? []).filter(Boolean)
  const photoSrc = resolvePhotoUrl(details.photoUrl)
  const hasPhoto = Boolean(photoSrc) && failedPlaceId !== details.placeId
  const photoAttribution = details.photoAttributions?.find((item) => item.authorName) ?? null
  const budgetCopy = budgetStatusCopy(details.budgetStatus)
  const mapsUrl =
    details.mapsUrl && details.mapsUrl.length > 0
      ? details.mapsUrl
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(details.name)}&query_place_id=${encodeURIComponent(details.placeId)}`

  const components = recommendation?.components
  const componentRows = [
    { label: 'Cuisine match', value: components?.cuisine },
    { label: 'Budget fit', value: components?.budget },
    { label: 'Rating', value: components?.rating },
    { label: 'Distance', value: components?.distance },
  ]

  return (
    <section className="ml-page">
      <div className="container">
        <button type="button" className="ml-back-link" onClick={() => navigate(-1)}>
          <i className="bi bi-arrow-left" aria-hidden="true"></i> Back
        </button>

        <div className="row g-4 g-lg-5">
          <div className="col-lg-7">
            <article className="ml-detail-card">
              <div className="ml-detail-media">
                <img
                  src={hasPhoto ? (photoSrc as string) : '/images/food-placeholder.svg'}
                  alt={hasPhoto ? `Food or storefront at ${details.name}` : ''}
                  loading="lazy"
                  onError={() => setFailedPlaceId(details.placeId)}
                />

                <div className="ml-detail-media-badges">
                  {openingState && (
                    <span
                      className={`ml-open-badge${
                        details.openNow === true ? ' is-open' : details.openNow === false ? ' is-closed' : ''
                      }`}
                    >
                      {openingState}
                    </span>
                  )}
                  {score !== null && <span className="ml-score-badge">{score}</span>}
                </div>

                {!hasPhoto && <span className="ml-photo-note">No photo available</span>}
                {hasPhoto && photoAttribution && (
                  <span className="ml-photo-attribution">
                    Photo:{' '}
                    {photoAttribution.authorUrl ? (
                      <a href={photoAttribution.authorUrl} target="_blank" rel="noreferrer">
                        {photoAttribution.authorName}
                      </a>
                    ) : (
                      photoAttribution.authorName
                    )}
                  </span>
                )}
              </div>

              <div className="ml-detail-body">
                {category && <p className="ml-restaurant-category mb-1">{category}</p>}
                <h1 className="h2 fw-bold mb-2">{details.name}</h1>

                <div className="ml-meta-row">
                  {rating && (
                    <span className="ml-meta">
                      <i className="bi bi-star-fill" aria-hidden="true"></i>
                      {rating}
                      {reviews && <span className="ml-meta-muted">({reviews} reviews)</span>}
                    </span>
                  )}
                  {price && (
                    <span className="ml-meta">
                      <i className="bi bi-wallet2" aria-hidden="true"></i>
                      {price}
                    </span>
                  )}
                </div>

                {budgetCopy && (
                  <p className={`ml-budget-status tone-${budgetCopy.tone}`}>
                    <i className="bi bi-wallet2" aria-hidden="true"></i> {budgetCopy.label}
                    <span className="ml-budget-detail"> {budgetCopy.detail}</span>
                  </p>
                )}

                {details.address && (
                  <p className="ml-detail-address">
                    <i className="bi bi-map" aria-hidden="true"></i>
                    <span>{details.address}</span>
                  </p>
                )}

                <div className="ml-detail-actions">
                  <a
                    href={mapsUrl}
                    className="btn ml-btn-primary"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <i className="bi bi-geo-alt me-1" aria-hidden="true"></i>
                    Open in Google Maps
                  </a>

                  {user ? (
                    <button
                      type="button"
                      className={`btn ${saved ? 'btn-outline-danger' : 'btn-outline-dark'}`}
                      onClick={handleSaveToggle}
                      disabled={saving}
                    >
                      {saving ? (
                        <>
                          <span
                            className="spinner-border spinner-border-sm me-2"
                            aria-hidden="true"
                          ></span>
                          Keeping…
                        </>
                      ) : saved ? (
                        <>
                          <i className="bi bi-bookmark-check-fill me-1" aria-hidden="true"></i>
                          Makan kept!
                        </>
                      ) : (
                        <>
                          <i className="bi bi-bookmark-plus me-1" aria-hidden="true"></i>
                          {copy.save}
                        </>
                      )}
                    </button>
                  ) : (
                    <Link to={loginHref} className="btn btn-outline-dark">
                      <i className="bi bi-bookmark-plus me-1" aria-hidden="true"></i>
                      Sign in to keep
                    </Link>
                  )}
                </div>

                {saveError && (
                  <div className="alert alert-warning py-2 small mt-3 mb-0" role="alert">
                    {saveError}
                  </div>
                )}

                {!user && (
                  <p className="small text-muted mt-2 mb-0">
                    Saved places need an account. Discovery does not.
                  </p>
                )}
              </div>
            </article>

            <div className="ml-detail-section">
              <p className="ml-eyebrow mb-1">Why this place</p>
              <h2 className="h5 fw-bold mb-2">Recommendation</h2>

              {score ? (
                <p className="mb-2">
                  <span className="ml-score-inline">{score}</span> food match from the real
                  signals below.
                </p>
              ) : (
                <p className="text-muted">
                  Not enough real data to show a food-match score. Missing inputs are never
                  guessed.
                </p>
              )}

              {components && (
                <ul className="ml-component-list">
                  {componentRows.map((row) => {
                    const unknown = row.value === null || row.value === undefined
                    return (
                      <li key={row.label}>
                        <span>{row.label}</span>
                        <span className={unknown ? 'is-unknown' : ''}>
                          {unknown ? 'Not scored' : `${Math.round(row.value as number)}/100`}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              )}

              <p className="small text-muted">
                Food match combines cuisine, budget, rating and straight-line distance.
                Missing data is left out and the remaining weights are renormalised. Travel
                convenience is scored separately for each mode.
              </p>

              {reasons.length > 0 ? (
                <ul className="ml-reason-list">
                  {reasons.map((reason) => (
                    <li key={reason}>
                      <i className="bi bi-check2" aria-hidden="true"></i>
                      {reason}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="small text-muted mb-0">
                  No explanation was provided with this result.
                </p>
              )}
            </div>

            <div className="ml-detail-section">
              <p className="ml-eyebrow mb-1">Opening hours</p>
              <h2 className="h5 fw-bold mb-2">When to go</h2>

              {details.openingHours && details.openingHours.length > 0 ? (
                <ul className="ml-hours-list">
                  {details.openingHours.map((hour, index) => (
                    <li key={`${hour}-${index}`}>{hour}</li>
                  ))}
                </ul>
              ) : (
                <p className="small text-muted mb-0">
                  Opening hours are not available from the data source for this place.
                </p>
              )}
            </div>
          </div>

          <div className="col-lg-5">
            <div className="ml-detail-side">
              <TransportComparison
                routes={routes}
                finalScores={recommendation?.finalScores ?? null}
                loading={false}
                error={null}
                onRetry={retry}
                originLabel={origin ? 'Your starting point' : undefined}
                destinationLabel={details.name}
                pendingMessage={
                  origin ? (
                    'Journey comparison will appear here when the routes API is connected.'
                  ) : (
                    <>
                      Choose a starting point to compare journeys.{' '}
                      <Link to="/discover">Set an area</Link>
                    </>
                  )
                }
              />

              <div className="ml-detail-side-note">
                <i className="bi bi-info-circle" aria-hidden="true"></i>
                <p className="mb-0 small">
                  Travel times come from Google Routes through the backend. Each mode gets
                  its own overall score from food match and travel time. A mode with no route
                  is shown as unavailable, never as zero.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

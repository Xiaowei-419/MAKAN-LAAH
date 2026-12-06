import { useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import CravingDecoder from '../components/CravingDecoder'
import MakanBuddy from '../components/MakanBuddy'
import MakanRoulette from '../components/MakanRoulette'
import RestaurantCard from '../components/RestaurantCard'
import RestaurantCardSkeleton from '../components/RestaurantCardSkeleton'
import SetupNotice from '../components/SetupNotice'
import StatePanel from '../components/StatePanel'
import { useNearbySearch } from '../hooks/useNearbySearch'
import { apiErrorCode, apiErrorStatus, friendlyApiError, isColdStartLike } from '../lib/apiError'
import { copy } from '../lib/copy'
import { cravingHasCategoryData, sortByCraving, type CravingId } from '../lib/craving'
import {
  STUDENT_BUDGET_OPTIONS,
  sortByStudentBudget,
  studentBudgetStatus,
} from '../lib/studentBudget'
import { numberParam } from '../lib/query'
import {
  RADIUS_OPTIONS,
  budgetLabel,
  categoryLabel,
  parseBudgetLevel,
  parseCategoryType,
  parseRadiusMeters,
  parseTransportMode,
  transportOption,
} from '../lib/searchOptions'
import type { NearbySearchParams } from '../services/placesService'

const API_DOCS_URL =
  'https://github.com/Xiaowei-419/MAKAN-LAAH/blob/main/docs/api-documentation.md'

interface ErrorStateProps {
  error: Error
  editHref: string
  onRetry: () => void
}

function ErrorState({ error, editHref, onRetry }: ErrorStateProps) {
  const status = apiErrorStatus(error)
  const code = apiErrorCode(error)

  if (code === 'PROVIDER_NOT_CONFIGURED') {
    return (
      <SetupNotice
        title="Live restaurant data is not connected yet"
        icon="bi-plug"
        actions={
          <>
            <Link to={editHref} className="btn btn-outline-dark">
              Edit search
            </Link>
            <a
              href={API_DOCS_URL}
              className="btn ml-btn-primary"
              target="_blank"
              rel="noreferrer"
            >
              Read the API contract
            </a>
          </>
        }
      >
        <p>
          This page calls <code>GET /api/v1/places/nearby</code>, but the backend has
          no Google Places key configured. Add <code>GOOGLE_MAPS_API_KEY</code> to the
          backend environment and restart the API.
        </p>
        <p className="small text-muted mb-0">
          We have not filled this page with fake restaurants. Real nearby places will
          appear as soon as the server is configured.
        </p>
      </SetupNotice>
    )
  }

  if (status === 0 || isColdStartLike(error)) {
    return (
      <StatePanel
        tone="error"
        icon="bi-wifi-off"
        title="Cannot reach the API yet"
        message="The backend may still be waking up from sleep (this can take up to a minute on the free hosting tier). It was also retried automatically once. Please try again in a moment — your search filters are preserved."
        actions={
          <>
            <button type="button" className="btn ml-btn-primary" onClick={onRetry}>
              Try again
            </button>
            <Link to={editHref} className="btn btn-outline-dark">
              Edit search
            </Link>
          </>
        }
      />
    )
  }

  return (
    <StatePanel
      tone="error"
      icon="bi-exclamation-triangle"
      title="Could not load nearby places"
      message={friendlyApiError(error, 'Something went wrong while searching.')}
      actions={
        <>
          <button type="button" className="btn ml-btn-primary" onClick={onRetry}>
            Try again
          </button>
          <Link to={editHref} className="btn btn-outline-dark">
            Edit search
          </Link>
        </>
      }
    />
  )
}

export default function ResultsPage() {
  const [searchParams] = useSearchParams()

  const lat = numberParam(searchParams.get('lat'))
  const lng = numberParam(searchParams.get('lng'))
  const label = searchParams.get('label') ?? 'your area'
  const source = searchParams.get('source') === 'current' ? 'current' : 'area'
  const radiusMeters = parseRadiusMeters(searchParams.get('radiusMeters'))
  const budget = parseBudgetLevel(searchParams.get('budget'))
  const category = parseCategoryType(searchParams.get('category'))
  const openNow =
    searchParams.get('openNow') === 'true' || searchParams.get('openNow') === '1'
  const transport = parseTransportMode(searchParams.get('transport'))

  const origin = lat !== null && lng !== null ? { lat, lng } : null

  const apiParams = useMemo<NearbySearchParams | null>(() => {
    if (lat === null || lng === null) {
      return null
    }
    return { lat, lng, radiusMeters, budget, category, openNow, transport }
  }, [lat, lng, radiusMeters, budget, category, openNow, transport])

  const { state, retry, isSlowLoading } = useNearbySearch(apiParams)

  // Craving Decoder is a frontend-only reordering of the existing results —
  // no extra API calls. Student Budget Mode comes from the Discover filter
  // form via URL params (studentBudget / strictBudget).
  const [craving, setCraving] = useState<CravingId | null>(null)
  const studentBudgetRm = useMemo<number | null>(() => {
    const parsed = numberParam(searchParams.get('studentBudget'))
    return STUDENT_BUDGET_OPTIONS.some((option) => option.rm === parsed) ? parsed : null
  }, [searchParams])
  const strictBudget = searchParams.get('strictBudget') === 'true'
  // "Surprise me" scrolls to the existing Makan Roulette — same random
  // system, no duplicate picker.
  const rouletteSectionRef = useRef<HTMLDivElement | null>(null)

  function handleCravingSelect(next: CravingId | null) {
    setCraving(next)
    if (next === 'surprise') {
      rouletteSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const results = state.status === 'success' ? state.data.results : []
  const cravingInsufficient = craving !== null && !cravingHasCategoryData(results, craving)

  const visibleResults = useMemo(() => {
    let ordered = results
    if (craving !== null && craving !== 'surprise') {
      ordered = sortByCraving(ordered, craving)
    }
    if (studentBudgetRm !== null) {
      if (strictBudget) {
        // FITS_BUDGET requires verified menu prices, which price-level data
        // can never provide (rule: unknown is never a confirmed match).
        ordered = ordered.filter(
          (place) => studentBudgetStatus(place, studentBudgetRm) === 'FITS_BUDGET',
        )
      } else {
        ordered = sortByStudentBudget(ordered, studentBudgetRm)
      }
    }
    return ordered
  }, [results, craving, studentBudgetRm, strictBudget])

  const editParams = new URLSearchParams()
  if (lat !== null) editParams.set('lat', String(lat))
  if (lng !== null) editParams.set('lng', String(lng))
  editParams.set('label', label)
  editParams.set('source', source)
  editParams.set('radiusMeters', String(radiusMeters))
  if (budget !== null) editParams.set('budget', String(budget))
  if (category) editParams.set('category', category)
  editParams.set('openNow', String(openNow))
  editParams.set('transport', transport)
  if (studentBudgetRm !== null) {
    editParams.set('studentBudget', String(studentBudgetRm))
    if (strictBudget) {
      editParams.set('strictBudget', 'true')
    }
  }
  const editHref = `/discover?${editParams.toString()}`

  const radiusLabel =
    RADIUS_OPTIONS.find((option) => option.value === radiusMeters)?.label ?? `${radiusMeters} m`

  const summaryChips = [
    { icon: 'bi-bullseye', label: radiusLabel },
    { icon: 'bi-wallet2', label: budgetLabel(budget) },
    { icon: 'bi-egg-fried', label: categoryLabel(category) },
    { icon: transportOption(transport).icon, label: `${transportOption(transport).label} preferred` },
    ...(openNow ? [{ icon: 'bi-clock', label: 'Open now' }] : []),
    ...(studentBudgetRm !== null
      ? [
          {
            icon: 'bi-mortarboard',
            label: `RM${studentBudgetRm} budget${strictBudget ? ' (strict)' : ''}`,
          },
        ]
      : []),
  ]

  return (
    <section className="ml-page">
      <div className="container">
        <nav className="ml-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <i className="bi bi-chevron-right" aria-hidden="true"></i>
          <Link to={editHref}>Discover</Link>
          <i className="bi bi-chevron-right" aria-hidden="true"></i>
          <span aria-current="page">Results</span>
        </nav>

        <div className="ml-page-header">
          <div>
            <p className="ml-eyebrow mb-1">Results</p>
            <h1 className="h1 fw-bold mb-2">Makan near {label}</h1>
            <p className="text-muted mb-0">
              Real nearby places from Google, ranked by the explainable recommendation score,
              then by distance. Filters only use data the source actually reports.
            </p>
          </div>

          <Link to={editHref} className="btn btn-outline-dark">
            <i className="bi bi-sliders me-1" aria-hidden="true"></i>
            Edit search
          </Link>
        </div>

        <ul className="ml-chip-row list-unstyled" aria-label="Current search filters">
          {summaryChips.map((chip) => (
            <li className="ml-chip" key={`${chip.icon}-${chip.label}`}>
              <i className={`bi ${chip.icon}`} aria-hidden="true"></i>
              {chip.label}
            </li>
          ))}
        </ul>

        {state.status === 'idle' && (
          <StatePanel
            tone="info"
            icon="bi-geo-alt"
            title="Choose a starting point"
            message="Nearby search needs coordinates. Pick an area or use your current location, then run the search again."
            actions={
              <Link to="/discover" className="btn ml-btn-primary">
                Go to Discover
              </Link>
            }
          />
        )}

        {state.status === 'loading' && (
          <>
            {isSlowLoading && (
              <div className="ml-cold-start-note" role="status" aria-live="polite">
                <MakanBuddy mood="sleepy" size={64} label="" />
                <span>
                  <strong>{copy.coldStart}</strong>
                  <span className="d-block small text-muted">{copy.coldStartDetail}</span>
                </span>
              </div>
            )}
            <div className="row g-4" aria-busy="true" aria-label="Loading nearby restaurants">
              {Array.from({ length: 6 }).map((_, index) => (
                <div className="col-md-6 col-xl-4" key={index}>
                  <RestaurantCardSkeleton />
                </div>
              ))}
            </div>
          </>
        )}

        {state.status === 'error' && (
          <ErrorState error={state.error} editHref={editHref} onRetry={retry} />
        )}

        {state.status === 'success' && (
          <>
            {state.data.results.length === 0 ? (
              <div className="ml-empty-buddy">
                <MakanBuddy mood="disappointed" size={110} label="Makan Buddy looks sad" />
                <StatePanel
                  tone="info"
                  icon="bi-egg-fried"
                  title={copy.noResults}
                  message={copy.noResultsDetail}
                  actions={
                    <>
                      <Link to={editHref} className="btn ml-btn-primary">
                        Adjust search
                      </Link>
                      <Link to="/discover" className="btn btn-outline-dark">
                        Start over
                      </Link>
                    </>
                  }
                />
              </div>
            ) : (
              <>
                <div className="ml-results-tools">
                  <CravingDecoder
                    selected={craving}
                    onSelect={handleCravingSelect}
                    insufficientData={cravingInsufficient}
                  />
                </div>

                {strictBudget && studentBudgetRm !== null && visibleResults.length === 0 ? (
                  <div className="ml-empty-buddy">
                    <MakanBuddy mood="confused" size={110} label="" />
                    <StatePanel
                      tone="info"
                      icon="bi-mortarboard"
                      title="No verified prices within your budget"
                      message="Strict mode only shows restaurants with verified menu prices inside your budget. Google price levels are broad categories, not confirmed RM prices, so nothing qualifies yet. Turn off strict mode to see wallet-friendly suggestions."
                      actions={
                        <Link to={editHref} className="btn ml-btn-primary">
                          Adjust budget
                        </Link>
                      }
                    />
                  </div>
                ) : (
                <>
                <div className="ml-results-bar">
                  <p className="mb-0 small text-muted">
                    <strong>{visibleResults.length}</strong>{' '}
                    {visibleResults.length === 1 ? 'place' : 'places'} found
                    {visibleResults.length !== state.data.results.length && (
                      <span className="text-muted">
                        {' '}
                        of {state.data.results.length}
                      </span>
                    )}
                  </p>
                  <span className="ml-data-note">
                    <i className="bi bi-shield-check me-1" aria-hidden="true"></i>
                    Only available data is shown
                  </span>
                </div>

                {visibleResults.length === 0 && !strictBudget && studentBudgetRm !== null && (
                  <StatePanel
                    tone="info"
                    icon="bi-mortarboard"
                    title="Nothing matches this budget filter"
                    message="No places match the selected budget. Try a higher ceiling or clear the budget filter."
                    actions={
                      <Link to={editHref} className="btn ml-btn-primary">
                        Adjust budget
                      </Link>
                    }
                  />
                )}

                <div className="row g-4">
                  {visibleResults.map((place, index) => (
                    <div className="col-md-6 col-xl-4" key={place.placeId}>
                      <RestaurantCard
                        place={place}
                        origin={origin}
                        rank={index + 1}
                        budget={budget}
                        category={category}
                        radiusMeters={radiusMeters}
                        studentBudget={studentBudgetRm}
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-4" ref={rouletteSectionRef} id="makan-roulette">
                  <MakanRoulette
                    results={visibleResults.length > 0 ? visibleResults : state.data.results}
                    origin={origin}
                    budget={budget}
                    category={category}
                    radiusMeters={radiusMeters}
                  />
                </div>

                <p className="ml-attribution mb-0">
                  <i className="bi bi-google me-1" aria-hidden="true"></i>
                  Restaurant data comes from Google Places through the MAKAN LAAH API.
                  Ratings, photos and hours are displayed only when the source provides them.
                </p>

                <p className="ml-photo-disclaimer">
                  <i className="bi bi-info-circle me-1" aria-hidden="true"></i>
                  {copy.photoDisclaimer}
                </p>
                </>
                )}
              </>
            )}
          </>
        )}
      </div>
    </section>
  )
}

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import LocationSearch from '../components/LocationSearch'
import { useAuth } from '../hooks/useAuth'
import { useUserPreferences } from '../hooks/useUserPreferences'
import { copy } from '../lib/copy'
import { numberParam } from '../lib/query'
import {
  BUDGET_OPTIONS,
  CATEGORY_OPTIONS,
  DEFAULT_RADIUS_METERS,
  RADIUS_OPTIONS,
  TRANSPORT_OPTIONS,
  parseBudgetLevel,
  parseCategoryType,
  parseRadiusMeters,
  parseTransportMode,
} from '../lib/searchOptions'
import { STUDENT_BUDGET_OPTIONS } from '../lib/studentBudget'
import type { SelectedLocation } from '../types/location'
import type { TransportMode } from '../types/transport'

function readInitialLocation(searchParams: URLSearchParams): SelectedLocation | null {
  const lat = numberParam(searchParams.get('lat'))
  const lng = numberParam(searchParams.get('lng'))
  const label = searchParams.get('label')

  if (lat === null || lng === null || !label) {
    return null
  }

  return {
    lat,
    lng,
    label,
    source: searchParams.get('source') === 'current' ? 'current' : 'area',
  }
}

export default function DiscoverPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [location, setLocation] = useState<SelectedLocation | null>(() =>
    readInitialLocation(searchParams),
  )
  const [radiusMeters, setRadiusMeters] = useState<number>(() =>
    parseRadiusMeters(searchParams.get('radiusMeters')),
  )
  const [budget, setBudget] = useState<number | null>(() =>
    parseBudgetLevel(searchParams.get('budget')),
  )
  const [category, setCategory] = useState<string | null>(() =>
    parseCategoryType(searchParams.get('category')),
  )
  const [openNow, setOpenNow] = useState<boolean>(
    () => searchParams.get('openNow') === 'true' || searchParams.get('openNow') === '1',
  )
  const [transport, setTransport] = useState<TransportMode>(() =>
    parseTransportMode(searchParams.get('transport')),
  )
  const [error, setError] = useState<string | null>(null)
  const [saveNotice, setSaveNotice] = useState<string | null>(null)
  // Student Budget Mode lives inside the filter form (not a separate card).
  // RM ceiling; null means off. Strict shows only verified FITS_BUDGET results.
  const [studentBudgetRm, setStudentBudgetRm] = useState<number | null>(() => {
    const parsed = numberParam(searchParams.get('studentBudget'))
    return STUDENT_BUDGET_OPTIONS.some((option) => option.rm === parsed) ? parsed : null
  })
  const [strictBudget, setStrictBudget] = useState<boolean>(
    () => searchParams.get('strictBudget') === 'true',
  )
  const { accessToken, user } = useAuth()
  const { status: prefsStatus, loaded: prefsLoaded, error: prefsError, save, clearError } =
    useUserPreferences(accessToken)
  const hasQueryParams = searchParams.toString().length > 0
  const appliedPrefsRef = useRef(false)

  // Prefill saved preferences for signed-in users. URL params always win — a
  // shared search link must not be silently rewritten by stored defaults.
  useEffect(() => {
    if (hasQueryParams || appliedPrefsRef.current || !prefsLoaded) {
      return
    }
    appliedPrefsRef.current = true
    if (prefsLoaded.maxRadiusM) {
      setRadiusMeters(prefsLoaded.maxRadiusM)
    }
    if (prefsLoaded.defaultBudget) {
      setBudget(prefsLoaded.defaultBudget)
    }
    if (prefsLoaded.preferredFoodTypes.length > 0) {
      setCategory(prefsLoaded.preferredFoodTypes[0])
    }
    const mode = prefsLoaded.preferredModes[0]
    if (mode === 'WALK' || mode === 'DRIVE' || mode === 'TRANSIT') {
      setTransport(mode)
    }
  }, [hasQueryParams, prefsLoaded])

  const radiusLabel = RADIUS_OPTIONS.find((option) => option.value === radiusMeters)?.label ?? '1.5 km'

  function currentFilters() {
    return {
      preferredFoodTypes: category ? [category] : [],
      defaultBudget: budget,
      maxRadiusM: radiusMeters,
      preferredModes: [transport],
    }
  }

  async function handleSavePreferences() {
    const saved = await save(currentFilters())
    if (saved) {
      setSaveNotice('Filters saved. They will be pre-filled next time you sign in.')
      clearError()
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!location) {
      setError('Pick a suggested area or use your current location before searching.')
      return
    }

    setError(null)
    const params = new URLSearchParams({
      lat: String(location.lat),
      lng: String(location.lng),
      label: location.label,
      source: location.source,
      radiusMeters: String(radiusMeters),
      openNow: String(openNow),
      transport,
    })

    if (budget !== null) {
      params.set('budget', String(budget))
    }
    if (category) {
      params.set('category', category)
    }
    if (studentBudgetRm !== null) {
      params.set('studentBudget', String(studentBudgetRm))
      if (strictBudget) {
        params.set('strictBudget', 'true')
      }
    }

    navigate(`/results?${params.toString()}`)
  }

  function handleReset() {
    setLocation(null)
    setRadiusMeters(DEFAULT_RADIUS_METERS)
    setBudget(null)
    setCategory(null)
    setOpenNow(false)
    setTransport('WALK')
    setStudentBudgetRm(null)
    setStrictBudget(false)
    setError(null)
    setSaveNotice(null)
  }

  return (
    <section className="ml-page">
      <div className="container">
        <nav className="ml-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <i className="bi bi-chevron-right" aria-hidden="true"></i>
          <span aria-current="page">Discover</span>
        </nav>

        <div className="ml-page-header">
          <div>
            <p className="ml-eyebrow mb-1">Discover</p>
            <h1 className="h1 fw-bold mb-2">Tell us what you’re craving.</h1>
            <p className="text-muted mb-0">
              Set a starting point and the details that matter. We will search real nearby
              places and never invent a result when the source is unavailable.
            </p>
          </div>
        </div>

        <div className="row g-4 g-lg-5">
          <div className="col-lg-7">
            <form className="ml-form-card" onSubmit={handleSubmit} noValidate>
              <LocationSearch
                value={location}
                onChange={(next) => {
                  setLocation(next)
                  if (next) {
                    setError(null)
                  }
                }}
                label="Starting point"
              />

              <div className="row g-3 mt-1">
                <div className="col-sm-6">
                  <label className="form-label ml-field-label" htmlFor="discover-radius">
                    How far can you go?
                  </label>
                  <select
                    id="discover-radius"
                    className="form-select"
                    value={radiusMeters}
                    onChange={(event) => setRadiusMeters(Number(event.target.value))}
                  >
                    {RADIUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <p className="ml-field-hint mb-0">How far you are willing to go.</p>
                </div>

                <div className="col-sm-6">
                  <label className="form-label ml-field-label" htmlFor="discover-budget">
                    {copy.budget}
                  </label>
                  <select
                    id="discover-budget"
                    className="form-select"
                    value={budget ?? ''}
                    onChange={(event) =>
                      setBudget(event.target.value === '' ? null : Number(event.target.value))
                    }
                  >
                    {BUDGET_OPTIONS.map((option) => (
                      <option key={option.label} value={option.value ?? ''}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <p className="ml-field-hint mb-0">
                    Based on Google price level, not a made-up price.
                  </p>
                </div>

                <div className="col-12">
                  <fieldset className="ml-student-budget-field">
                    <legend className="ml-field-label mb-2">
                      <i className="bi bi-mortarboard me-1" aria-hidden="true"></i>
                      Student budget (RM)
                    </legend>
                    <div
                      className="ml-student-budget-options"
                      role="group"
                      aria-label="Student budget options"
                    >
                      <button
                        type="button"
                        className={`ml-craving-chip${studentBudgetRm === null ? ' is-active' : ''}`}
                        aria-pressed={studentBudgetRm === null}
                        onClick={() => setStudentBudgetRm(null)}
                      >
                        <i className="bi bi-slash-circle" aria-hidden="true"></i>
                        <span>Any</span>
                      </button>
                      {STUDENT_BUDGET_OPTIONS.map((option) => (
                        <button
                          type="button"
                          key={option.rm}
                          className={`ml-craving-chip${studentBudgetRm === option.rm ? ' is-active' : ''}`}
                          aria-pressed={studentBudgetRm === option.rm}
                          onClick={() => setStudentBudgetRm(option.rm)}
                        >
                          <i className="bi bi-wallet2" aria-hidden="true"></i>
                          <span>{`RM${option.rm}`}</span>
                        </button>
                      ))}
                    </div>
                    <div className="d-flex align-items-center gap-2 mt-2 flex-wrap">
                      <div className="form-check form-switch mb-0">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          role="switch"
                          id="discover-strict-budget"
                          checked={strictBudget}
                          onChange={(event) => setStrictBudget(event.target.checked)}
                          disabled={studentBudgetRm === null}
                        />
                        <label
                          className="form-check-label small"
                          htmlFor="discover-strict-budget"
                        >
                          Strict budget only
                        </label>
                      </div>
                      <p className="ml-field-hint mb-0">
                        {studentBudgetRm === null
                          ? 'Optional: cap results by budget category.'
                          : strictBudget
                            ? 'Only verified menu prices within budget are shown.'
                            : 'Wallet labels appear on cards; nothing is hidden.'}
                      </p>
                    </div>
                  </fieldset>
                </div>

                <div className="col-sm-7">
                  <label className="form-label ml-field-label" htmlFor="discover-category">
                    {copy.cuisine}
                  </label>
                  <select
                    id="discover-category"
                    className="form-select"
                    value={category ?? ''}
                    onChange={(event) => setCategory(event.target.value || null)}
                  >
                    {CATEGORY_OPTIONS.map((option) => (
                      <option key={option.label} value={option.value ?? ''}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-sm-5 d-flex align-items-end">
                  <div className="ml-switch w-100">
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        id="discover-open-now"
                        checked={openNow}
                        onChange={(event) => setOpenNow(event.target.checked)}
                      />
                      <label className="form-check-label" htmlFor="discover-open-now">
                        Open now only
                      </label>
                    </div>
                    <p className="ml-field-hint mb-0">When the source reports opening hours.</p>
                  </div>
                </div>
              </div>

              <fieldset className="ml-fieldset mt-4">
                <legend className="ml-field-label mb-2">{copy.transport}</legend>
                <div className="ml-segmented" role="group" aria-label="Preferred transport">
                  {TRANSPORT_OPTIONS.map((option) => (
                    <button
                      type="button"
                      key={option.value}
                      className={`ml-segment${transport === option.value ? ' is-active' : ''}`}
                      aria-pressed={transport === option.value}
                      onClick={() => setTransport(option.value)}
                    >
                      <i className={`bi ${option.icon}`} aria-hidden="true"></i>
                      <span>{option.label}</span>
                    </button>
                  ))}
                </div>
                <p className="ml-field-hint mb-0 mt-2">
                  This shapes the recommendation. All three modes are still compared for each
                  restaurant.
                </p>
              </fieldset>

              {error && (
                <div className="alert alert-warning py-2 small mt-4 mb-0" role="alert">
                  {error}
                </div>
              )}

              {user && (
                <div className="mt-4">
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      className="btn btn-outline-dark"
                      onClick={handleSavePreferences}
                      disabled={prefsStatus === 'saving'}
                    >
                      <i className="bi bi-bookmarks me-2" aria-hidden="true"></i>
                      {prefsStatus === 'saving' ? 'Saving…' : 'Save these filters'}
                    </button>
                    <span className="small text-muted">
                      Signed in — your saved filters pre-fill this page.
                    </span>
                  </div>
                  {saveNotice && (
                    <p className="small text-success mt-2 mb-0" role="status">
                      <i className="bi bi-check-circle me-1" aria-hidden="true"></i>
                      {saveNotice}
                    </p>
                  )}
                  {prefsError && (
                    <div className="alert alert-danger py-2 small mt-2 mb-0" role="alert">
                      {prefsError}
                    </div>
                  )}
                </div>
              )}

              <div className="ml-form-actions">
                <button type="submit" className="btn ml-btn-primary btn-lg">
                  <i className="bi bi-search me-2" aria-hidden="true"></i>
                  {copy.mainSearch}
                </button>
                <button type="button" className="btn btn-outline-dark btn-lg" onClick={handleReset}>
                  Clear filters
                </button>
              </div>

              <p className="ml-search-note mb-0">
                <i className="bi bi-info-circle me-1" aria-hidden="true"></i>
                Searching around <strong>{location?.label ?? 'your chosen area'}</strong> within{' '}
                <strong>{radiusLabel}</strong>.
              </p>
            </form>
          </div>

          <div className="col-lg-5">
            <aside className="ml-side-card">
              <h2 className="h5 fw-bold mb-3">Search tips</h2>
              <ul className="ml-tip-list list-unstyled mb-0">
                <li>
                  <i className="bi bi-geo-alt" aria-hidden="true"></i>
                  <span>
                    <strong>Start specific.</strong> A 1–2 km radius around a town centre
                    usually gives better walking options.
                  </span>
                </li>
                <li>
                  <i className="bi bi-wallet2" aria-hidden="true"></i>
                  <span>
                    <strong>Budget is a preference.</strong> A price level narrows results; it
                    is not an exact ringgit estimate.
                  </span>
                </li>
                <li>
                  <i className="bi bi-signpost-split" aria-hidden="true"></i>
                  <span>
                    <strong>Compare all three.</strong> Walking, car and public transport are
                    shown together, including when a route is unavailable.
                  </span>
                </li>
              </ul>
            </aside>

            <aside className="ml-side-card ml-side-card--accent">
              <span className="ml-side-icon" aria-hidden="true">
                <i className="bi bi-shield-check"></i>
              </span>
              <h2 className="h6 fw-bold mb-2">Honest by design</h2>
              <p className="small mb-0">
                We never invent a restaurant, rating, opening hour or travel time. If the
                backend or Google data is not available, the page says so instead of filling
                the gap with fake results.
              </p>
            </aside>
          </div>
        </div>
      </div>
    </section>
  )
}

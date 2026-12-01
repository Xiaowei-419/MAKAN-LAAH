import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import HealthBadge from '../components/HealthBadge'
import LocationSearch from '../components/LocationSearch'
import type { SelectedLocation } from '../types/location'

const steps = [
  {
    icon: 'bi-geo-alt',
    title: 'Tell us where you are',
    body: 'Use your current location or pick a Malaysian area. We search real nearby places, not a static demo list.',
  },
  {
    icon: 'bi-sliders',
    title: 'Set your budget and taste',
    body: 'Choose a food type, a price level and a radius that still feels walkable. Guest search needs no account.',
  },
  {
    icon: 'bi-signpost-split',
    title: 'Compare the journey',
    body: 'See walking, driving and public transport for the same place, then pick the makan that actually fits your day.',
  },
]

const transports = [
  { icon: 'bi-person-walking', label: 'Walking', hint: 'Duration and distance' },
  { icon: 'bi-car-front-fill', label: 'Car', hint: 'Duration and distance' },
  {
    icon: 'bi-bus-front-fill',
    label: 'Public transport',
    hint: 'Shown when a transit route exists',
  },
]

const promises = [
  { icon: 'bi-phone', text: 'Mobile-first' },
  { icon: 'bi-geo', text: 'Real nearby places' },
  { icon: 'bi-wallet2', text: 'Budget-aware' },
  { icon: 'bi-person-check', text: 'Guest-first' },
]

export default function HomePage() {
  const [location, setLocation] = useState<SelectedLocation | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const navigate = useNavigate()

  function handleFindMakan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!location) {
      setFormError('Pick a suggested area or use your current location first.')
      return
    }

    setFormError(null)
    const params = new URLSearchParams({
      lat: String(location.lat),
      lng: String(location.lng),
      label: location.label,
      source: location.source,
    })
    navigate(`/discover?${params.toString()}`)
  }

  return (
    <>
      <section className="ml-hero">
        <div className="container py-5">
          <div className="row align-items-center g-4 g-lg-5 py-lg-3">
            <div className="col-lg-6">
              <span className="badge rounded-pill ml-kicker mb-3">
                <i className="bi bi-stars me-1" aria-hidden="true"></i>
                Malaysia-first food discovery
              </span>

              <h1 className="fw-bold mb-3">
                Find food.
                <br />
                Compare journeys.
                <br />
                <span className="ml-highlight">Choose your makan.</span>
              </h1>

              <p className="lead ml-lead mb-4">
                MAKAN LAAH! answers one real question: what can I eat near me, within my
                budget, and how easy is it to get there by walking, car or public transport?
              </p>

              <form className="ml-search-card" onSubmit={handleFindMakan} noValidate>
                <LocationSearch
                  value={location}
                  onChange={(next) => {
                    setLocation(next)
                    if (next) {
                      setFormError(null)
                    }
                  }}
                  label="Where are you eating?"
                />

                {formError && (
                  <div className="alert alert-warning py-2 small mb-2" role="alert">
                    {formError}
                  </div>
                )}

                <button type="submit" className="btn ml-btn-primary btn-lg w-100">
                  <i className="bi bi-search me-2" aria-hidden="true"></i>
                  Find Makan
                </button>

                <p className="ml-search-note mb-0">
                  <i className="bi bi-person-check me-1" aria-hidden="true"></i>
                  Guest-first: no account needed to discover and compare.
                </p>
              </form>

              <div className="ml-quick-links">
                <Link to="/discover" className="ml-quick-link">
                  <i className="bi bi-compass" aria-hidden="true"></i>
                  Discover
                </Link>
                <Link to="/saved" className="ml-quick-link">
                  <i className="bi bi-bookmark-heart" aria-hidden="true"></i>
                  Saved places
                </Link>
                <a href="#how-it-works" className="ml-quick-link">
                  <i className="bi bi-question-circle" aria-hidden="true"></i>
                  How it works
                </a>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="ml-hero-visual">
                <img
                  src="/images/makan-hero.svg"
                  alt="Illustration of a Malaysian rice dish on a plate with a location pin"
                  className="ml-hero-art"
                />

                <div className="ml-hero-badges" aria-label="Journey modes compared">
                  {transports.map((transport) => (
                    <span className="ml-hero-badge" key={transport.label}>
                      <i className={`bi ${transport.icon}`} aria-hidden="true"></i>
                      {transport.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-3">
                <HealthBadge />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="ml-section">
        <div className="container">
          <div className="ml-section-heading">
            <p className="ml-eyebrow mb-2">How MAKAN LAAH! works</p>
            <h2 className="h1 fw-bold mb-3">One decision, three answers.</h2>
            <p className="text-muted mb-0">
              Discovery gives you the options. The journey layer tells you whether they are
              actually worth the trip.
            </p>
          </div>

          <div className="row g-4">
            {steps.map((step, index) => (
              <div className="col-md-4" key={step.title}>
                <article className="ml-step-card">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <span className="ml-step-icon" aria-hidden="true">
                      <i className={`bi ${step.icon}`}></i>
                    </span>
                    <span className="ml-step-number">STEP {index + 1}</span>
                  </div>
                  <h3 className="h5 fw-bold mb-2">{step.title}</h3>
                  <p className="text-muted mb-0">{step.body}</p>
                </article>
              </div>
            ))}
          </div>

          <div className="ml-promise-strip mt-4">
            <ul className="list-unstyled d-flex flex-wrap gap-2 justify-content-center mb-0">
              {promises.map((promise) => (
                <li className="ml-promise-chip" key={promise.text}>
                  <i className={`bi ${promise.icon} me-2`} aria-hidden="true"></i>
                  {promise.text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="ml-section ml-section--tint">
        <div className="container">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-6">
              <p className="ml-eyebrow mb-2">The journey layer</p>
              <h2 className="h1 fw-bold mb-3">Same restaurant. Three ways to get there.</h2>
              <p className="text-muted mb-4">
                Most apps stop at “nearby”. MAKAN LAAH! shows the same trip by walking,
                driving and public transport — and says clearly when a route is not
                available.
              </p>
              <Link to="/discover" className="btn ml-btn-primary btn-lg px-4">
                Start discovering
                <i className="bi bi-arrow-right ms-2" aria-hidden="true"></i>
              </Link>
            </div>

            <div className="col-lg-6">
              <div className="ml-transport-card">
                <p className="ml-transport-title mb-2">Your journey, side by side</p>
                <ul className="list-unstyled mb-0">
                  {transports.map((transport) => (
                    <li className="ml-transport-row" key={transport.label}>
                      <span className="ml-transport-icon" aria-hidden="true">
                        <i className={`bi ${transport.icon}`}></i>
                      </span>
                      <span className="flex-grow-1">
                        <span className="d-block fw-semibold">{transport.label}</span>
                        <span className="small ml-transport-hint">{transport.hint}</span>
                      </span>
                      <i className="bi bi-chevron-right ml-transport-hint" aria-hidden="true"></i>
                    </li>
                  ))}
                </ul>
                <p className="small ml-transport-hint mb-0 mt-3">
                  <i className="bi bi-info-circle me-1" aria-hidden="true"></i>
                  Route data comes from Google Routes through the Spring Boot backend. Keys
                  never reach the browser.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

import HealthBadge from '../components/HealthBadge'

const steps = [
  {
    icon: 'bi-geo-alt',
    title: 'Discover what is nearby',
    body: 'Real restaurants and food stalls around you, powered by Google Places — not a static demo list.',
  },
  {
    icon: 'bi-sliders',
    title: 'Filter by budget and taste',
    body: 'Narrow results by price level, food preference and what is open now.',
  },
  {
    icon: 'bi-signpost-split',
    title: 'Compare the journey',
    body: 'See walking, driving and public-transport options for the same place, side by side.',
  },
]

const transports = [
  { icon: 'bi-person-walking', label: 'Walking', hint: 'Is it worth the walk?' },
  { icon: 'bi-car-front-fill', label: 'Car', hint: 'Drive time and distance' },
  { icon: 'bi-bus-front-fill', label: 'Public transport', hint: 'Transit routes and steps' },
]

const promises = [
  { icon: 'bi-phone', text: 'Mobile-first' },
  { icon: 'bi-geo', text: 'Real nearby places' },
  { icon: 'bi-wallet2', text: 'Budget-aware' },
  { icon: 'bi-person-check', text: 'Guest-first' },
]

export default function HomePage() {
  return (
    <>
      <section className="ml-hero">
        <div className="container py-5">
          <div className="row align-items-center g-4 g-lg-5 py-lg-4">
            <div className="col-lg-7">
              <span className="badge rounded-pill ml-kicker mb-3">
                <i className="bi bi-stars me-1" aria-hidden="true"></i>
                IlmuCode Hackathon 2026
              </span>

              <h1 className="fw-bold mb-3">
                Find food.
                <br />
                Compare journeys.
                <br />
                <span className="ml-highlight">Choose your makan.</span>
              </h1>

              <p className="lead ml-lead mb-4">
                Real restaurants near you, filtered by your budget and preferences — then
                compared by walking, car and public transport. Because the best makan is the
                one you can actually get to.
              </p>

              <div className="d-flex flex-wrap gap-2 mb-3">
                <a href="#how-it-works" className="btn ml-btn-primary btn-lg px-4">
                  How it works
                </a>
                <button
                  type="button"
                  className="btn btn-outline-dark btn-lg px-4"
                  disabled
                  title="Discovery arrives in Phase 4"
                >
                  Discover nearby
                </button>
              </div>

              <p className="small text-muted mb-0">
                <i className="bi bi-person-check me-1" aria-hidden="true"></i>
                Guest browsing first — no account needed to explore.
              </p>
            </div>

            <div className="col-lg-5">
              <HealthBadge />

              <div className="ml-transport-card mt-3">
                <p className="ml-transport-title mb-2">Compare the same trip, three ways</p>
                <ul className="list-unstyled mb-0">
                  {transports.map((transport) => (
                    <li className="ml-transport-row" key={transport.label}>
                      <span className="ml-transport-icon" aria-hidden="true">
                        <i className={`bi ${transport.icon}`}></i>
                      </span>
                      <span>
                        <span className="d-block fw-semibold">{transport.label}</span>
                        <span className="small ml-transport-hint">{transport.hint}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="ml-section">
        <div className="container">
          <p className="ml-eyebrow mb-2">How MAKAN LAAH! works</p>
          <h2 className="h1 fw-bold mb-4">One decision, three answers.</h2>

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
    </>
  )
}

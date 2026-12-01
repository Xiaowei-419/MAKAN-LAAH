import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="ml-section">
      <div className="container">
        <div className="ml-not-found">
          <span className="ml-not-found-icon" aria-hidden="true">
            <i className="bi bi-egg-fried"></i>
          </span>
          <p className="ml-eyebrow mb-2">404</p>
          <h1 className="fw-bold mb-3">This table is empty.</h1>
          <p className="text-muted mb-4">
            We could not find that page. Let us get you back to the good stuff.
          </p>
          <div className="d-flex flex-wrap gap-2 justify-content-center">
            <Link to="/" className="btn ml-btn-primary px-4">
              Back to home
            </Link>
            <Link to="/discover" className="btn btn-outline-dark px-4">
              Discover food
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

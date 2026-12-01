import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="ml-section">
      <div className="container text-center py-5">
        <p className="ml-eyebrow mb-2">404</p>
        <h1 className="fw-bold mb-3">This table is empty.</h1>
        <p className="text-muted mb-4">
          We could not find that page. Let us get you back to the good stuff.
        </p>
        <Link to="/" className="btn ml-btn-primary px-4">
          Back to home
        </Link>
      </div>
    </section>
  )
}

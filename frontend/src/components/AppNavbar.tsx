import { Link } from 'react-router-dom'

function BrandMark() {
  return (
    <span className="ml-brand-mark" aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      >
        <path d="M4 11h16a8 8 0 0 1-16 0Z" />
        <path d="M9 7c0-1 .6-1.4.6-2.5M13 7c0-1 .6-1.4.6-2.5M17 7c0-1 .6-1.4.6-2.5" />
      </svg>
    </span>
  )
}

export default function AppNavbar() {
  return (
    <header className="ml-navbar">
      <nav
        className="container d-flex align-items-center justify-content-between py-2"
        aria-label="Main navigation"
      >
        <Link to="/" className="ml-brand d-flex align-items-center gap-2 text-decoration-none">
          <BrandMark />
          <span className="ml-brand-text">
            MAKAN<span className="ml-brand-accent">LAAH!</span>
          </span>
        </Link>

        <span className="badge rounded-pill ml-phase-badge">Phase 4 · Structure</span>
      </nav>
    </header>
  )
}

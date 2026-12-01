import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { displayNameFromEmail } from '../lib/format'

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/discover', label: 'Discover', end: false },
  { to: '/saved', label: 'Saved places', end: false },
]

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
  const [menuOpen, setMenuOpen] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [signingOut, setSigningOut] = useState(false)

  const { loading, user, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const nextPath = `${location.pathname}${location.search}`
  const closeMenu = () => setMenuOpen(false)

  async function handleSignOut() {
    setSigningOut(true)
    setAuthError(null)
    try {
      await signOut()
      navigate('/')
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Could not log out. Try again.')
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="ml-navbar">
      <nav className="container" aria-label="Main navigation">
        <div className="ml-navbar-row">
          <Link
            to="/"
            className="ml-brand d-flex align-items-center gap-2 text-decoration-none"
            onClick={closeMenu}
          >
            <BrandMark />
            <span className="ml-brand-text">
              MAKAN<span className="ml-brand-accent">LAAH!</span>
            </span>
          </Link>

          <button
            type="button"
            className="ml-nav-toggle d-lg-none"
            aria-expanded={menuOpen}
            aria-controls="main-nav-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'}`} aria-hidden="true"></i>
            <span>{menuOpen ? 'Close' : 'Menu'}</span>
          </button>

          <div
            id="main-nav-menu"
            className={`ml-nav-menu${menuOpen ? ' is-open' : ''}`}
          >
            <ul className="ml-nav-links list-unstyled mb-0">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.end}
                    onClick={closeMenu}
                    className={({ isActive }) => `ml-nav-link${isActive ? ' is-active' : ''}`}
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="ml-nav-auth">
              {loading ? (
                <span className="ml-nav-loading" role="status">
                  <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
                  Checking session…
                </span>
              ) : user ? (
                <>
                  <span className="ml-user-pill" title={user.email ?? undefined}>
                    <i className="bi bi-person-circle" aria-hidden="true"></i>
                    <span className="ml-user-name">{displayNameFromEmail(user.email)}</span>
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-dark"
                    onClick={handleSignOut}
                    disabled={signingOut}
                  >
                    {signingOut ? 'Logging out…' : 'Log out'}
                  </button>
                </>
              ) : (
                <>
                  <NavLink
                    to={`/login?next=${encodeURIComponent(nextPath)}`}
                    onClick={closeMenu}
                    className="btn btn-sm btn-outline-dark"
                  >
                    Log in
                  </NavLink>
                  <NavLink
                    to="/signup"
                    onClick={closeMenu}
                    className="btn btn-sm ml-btn-primary"
                  >
                    Sign up
                  </NavLink>
                </>
              )}
            </div>
          </div>
        </div>

        {authError && (
          <div className="alert alert-warning py-2 small mb-2" role="alert">
            {authError}
          </div>
        )}
      </nav>
    </header>
  )
}

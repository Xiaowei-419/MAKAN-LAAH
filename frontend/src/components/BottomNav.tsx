import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Home', icon: 'bi-house-door', end: true },
  { to: '/discover', label: 'Discover', icon: 'bi-compass', end: false },
  { to: '/saved', label: 'Saved', icon: 'bi-bookmark-heart', end: false },
]

/**
 * Mobile bottom navigation: thumb-friendly primary destinations.
 * Desktop keeps the existing top navbar — the bottom bar is mobile-only.
 */
export default function BottomNav() {
  return (
    <nav className="ml-bottom-nav d-lg-none" aria-label="Primary">
      <ul className="list-unstyled d-flex justify-content-around mb-0">
        {links.map((link) => (
          <li key={link.to} className="flex-grow-1">
            <NavLink
              to={link.to}
              end={link.end}
              className={({ isActive }) => `ml-bottom-nav-link${isActive ? ' is-active' : ''}`}
            >
              <i className={`bi ${link.icon}`} aria-hidden="true"></i>
              <span>{link.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

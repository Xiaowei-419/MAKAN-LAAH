import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface AuthShellProps {
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}

export default function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <section className="ml-auth-page">
      <div className="container">
        <div className="row g-4 g-lg-5 align-items-stretch justify-content-center">
          <div className="col-12 col-md-9 col-lg-6">
            <div className="ml-auth-card">
              <p className="ml-eyebrow mb-1">Account</p>
              <h1 className="h2 fw-bold mb-2">{title}</h1>
              <p className="text-muted mb-4">{subtitle}</p>

              {children}

              {footer && <div className="ml-auth-footer">{footer}</div>}
            </div>
          </div>

          <div className="col-lg-5 d-none d-lg-block">
            <aside className="ml-auth-aside">
              <span className="ml-auth-aside-icon" aria-hidden="true">
                <i className="bi bi-bookmark-heart"></i>
              </span>
              <h2 className="h4 fw-bold">Keep your makan shortlist.</h2>
              <p>
                An account is only for persistence. Everything you need to discover food and
                compare journeys works as a guest.
              </p>
              <ul className="ml-auth-benefits list-unstyled mb-0">
                <li>
                  <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
                  Save restaurants you want to try
                </li>
                <li>
                  <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
                  Keep your list across devices
                </li>
                <li>
                  <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
                  Guest discovery stays open
                </li>
              </ul>
              <Link to="/discover" className="ml-auth-aside-link">
                Keep browsing without an account
                <i className="bi bi-arrow-right ms-1" aria-hidden="true"></i>
              </Link>
            </aside>
          </div>
        </div>
      </div>
    </section>
  )
}

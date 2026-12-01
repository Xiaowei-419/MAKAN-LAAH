import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import PageLoader from './PageLoader'
import SetupNotice from './SetupNotice'

/**
 * Route guard for personal pages. Guests are redirected to /login with a safe
 * `next` path; when Supabase is not configured we explain the setup instead of
 * looping on a login page that cannot work.
 */
export default function RequireAuth() {
  const { configured, loading, user } = useAuth()
  const location = useLocation()

  if (!configured) {
    return (
      <section className="ml-section">
        <div className="container">
          <SetupNotice title="Saved places need Supabase Auth">
            <p className="mb-2">
              Add your Supabase project URL and anon key to{' '}
              <code>frontend/.env.local</code>, then restart the dev server.
            </p>
            <p className="small text-muted mb-0">
              Discovery stays available without an account — only saved places require
              sign-in.
            </p>
          </SetupNotice>
        </div>
      </section>
    )
  }

  if (loading) {
    return (
      <section className="ml-section">
        <div className="container">
          <PageLoader label="Checking your session…" />
        </div>
      </section>
    )
  }

  if (!user) {
    const next = `${location.pathname}${location.search}`
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />
  }

  return <Outlet />
}

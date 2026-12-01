import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import PageLoader from '../components/PageLoader'
import SetupNotice from '../components/SetupNotice'
import { useAuth } from '../hooks/useAuth'
import { safeNextPath } from '../lib/redirect'

export default function LoginPage() {
  const { configured, loading, user, signIn } = useAuth()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const next = safeNextPath(searchParams.get('next'))

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (loading) {
    return (
      <section className="ml-section">
        <div className="container">
          <PageLoader label="Checking your session…" />
        </div>
      </section>
    )
  }

  if (user) {
    return <Navigate to={next} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!configured) {
      return
    }

    setBusy(true)
    setError(null)

    try {
      await signIn(email.trim(), password)
      navigate(next, { replace: true })
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Could not log in. Check your email and password.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to save places and keep your makan shortlist in sync."
      footer={
        <>
          New here?{' '}
          <Link to={`/signup?next=${encodeURIComponent(next)}`}>Create an account</Link>
        </>
      }
    >
      {!configured ? (
        <SetupNotice title="Supabase Auth is not configured" icon="bi-shield-lock">
          <p className="mb-2">
            Add your project URL and anon key to <code>frontend/.env.local</code>, then
            restart the dev server:
          </p>
          <pre className="ml-env-snippet mb-0">
            <code>
              VITE_SUPABASE_URL=&quot;https://your-project.supabase.co&quot;{'\n'}
              VITE_SUPABASE_ANON_KEY=&quot;your-anon-key&quot;
            </code>
          </pre>
        </SetupNotice>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label className="form-label ml-field-label" htmlFor="login-email">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              className="form-control"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label ml-field-label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="form-control"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={6}
              required
            />
          </div>

          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="btn ml-btn-primary w-100 py-2" disabled={busy}>
            {busy ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                Logging in…
              </>
            ) : (
              'Log in'
            )}
          </button>

          <p className="small text-muted mt-3 mb-0">
            Guest browsing stays open — you only need an account for saved places.
          </p>
        </form>
      )}
    </AuthShell>
  )
}

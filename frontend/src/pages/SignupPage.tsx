import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import PageLoader from '../components/PageLoader'
import SetupNotice from '../components/SetupNotice'
import StatePanel from '../components/StatePanel'
import { useAuth } from '../hooks/useAuth'
import { safeNextPath } from '../lib/redirect'

export default function SignupPage() {
  const { configured, loading, user, signUp } = useAuth()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const next = safeNextPath(searchParams.get('next'))

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)

  if (loading) {
    return (
      <section className="ml-section">
        <div className="container">
          <PageLoader label="Checking your session…" />
        </div>
      </section>
    )
  }

  if (user && !needsConfirmation) {
    return <Navigate to={next} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!configured) {
      return
    }

    if (password.length < 6) {
      setError('Use a password with at least 6 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('The two passwords do not match.')
      return
    }

    setBusy(true)
    setError(null)

    try {
      const outcome = await signUp(email.trim(), password)
      if (outcome.needsEmailConfirmation) {
        setNeedsConfirmation(true)
      } else {
        navigate(next, { replace: true })
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Could not create your account. Try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  const loginHref = `/login?next=${encodeURIComponent(next)}`

  return (
    <AuthShell
      title="Create your account"
      subtitle="Save the places you want to try. Discovery stays free without an account."
      footer={
        <>
          Already have an account? <Link to={loginHref}>Log in</Link>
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
      ) : needsConfirmation ? (
        <StatePanel
          tone="success"
          icon="bi-envelope-check"
          title="Check your email"
          message={`We sent a confirmation link to ${email}. Confirm your address, then log in.`}
          actions={
            <Link to={loginHref} className="btn ml-btn-primary">
              Go to login
            </Link>
          }
        />
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label className="form-label ml-field-label" htmlFor="signup-email">
              Email
            </label>
            <input
              id="signup-email"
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
            <label className="form-label ml-field-label" htmlFor="signup-password">
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              className="form-control"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={6}
              required
            />
            <p className="ml-field-hint mb-0">At least 6 characters.</p>
          </div>

          <div className="mb-3">
            <label className="form-label ml-field-label" htmlFor="signup-confirm">
              Confirm password
            </label>
            <input
              id="signup-confirm"
              type="password"
              className="form-control"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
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
                Creating account…
              </>
            ) : (
              'Sign up'
            )}
          </button>

          <p className="small text-muted mt-3 mb-0">
            We never see your password. Supabase Auth stores it securely.
          </p>
        </form>
      )}
    </AuthShell>
  )
}

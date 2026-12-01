import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import PageLoader from '../components/PageLoader'
import RestaurantCard from '../components/RestaurantCard'
import SetupNotice from '../components/SetupNotice'
import StatePanel from '../components/StatePanel'
import { useAuth } from '../hooks/useAuth'
import { useSavedPlaces } from '../hooks/useSavedPlaces'
import { apiErrorStatus, friendlyApiError } from '../lib/apiError'
import { displayNameFromEmail } from '../lib/format'
import { removeSavedPlace } from '../services/savedService'

const API_DOCS_URL =
  'https://github.com/Xiaowei-419/MAKAN-LAAH/blob/main/docs/api-documentation.md'

export default function SavedPlacesPage() {
  const { user, accessToken } = useAuth()
  const location = useLocation()
  const { state, retry } = useSavedPlaces(accessToken)

  const [removingId, setRemovingId] = useState<string | null>(null)
  const [removeError, setRemoveError] = useState<string | null>(null)

  const loginHref = `/login?next=${encodeURIComponent(location.pathname + location.search)}`
  const errorStatus = state.status === 'error' ? apiErrorStatus(state.error) : null

  async function handleRemove(placeId: string) {
    if (!accessToken) {
      return
    }

    setRemovingId(placeId)
    setRemoveError(null)

    try {
      await removeSavedPlace(accessToken, placeId)
      retry()
    } catch (error) {
      setRemoveError(friendlyApiError(error, 'Could not remove this place.'))
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <section className="ml-page">
      <div className="container">
        <nav className="ml-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <i className="bi bi-chevron-right" aria-hidden="true"></i>
          <span aria-current="page">Saved places</span>
        </nav>

        <div className="ml-page-header">
          <div>
            <p className="ml-eyebrow mb-1">Saved places</p>
            <h1 className="h1 fw-bold mb-2">Your makan shortlist.</h1>
            <p className="text-muted mb-0">
              {user?.email
                ? `Signed in as ${displayNameFromEmail(user.email)}. Only you can see this list.`
                : 'Only you can see this list.'}
            </p>
          </div>

          <Link to="/discover" className="btn ml-btn-primary">
            <i className="bi bi-compass me-1" aria-hidden="true"></i>
            Find more food
          </Link>
        </div>

        {removeError && (
          <div className="alert alert-warning py-2 small" role="alert">
            {removeError}
          </div>
        )}

        {(!accessToken || state.status === 'idle' || state.status === 'loading') && (
          <PageLoader label="Loading your saved places…" />
        )}

        {state.status === 'error' && errorStatus === 403 && (
          <SetupNotice
            title="Saved places are not connected yet"
            icon="bi-plug"
            actions={
              <>
                <Link to="/discover" className="btn ml-btn-primary">
                  Back to discovery
                </Link>
                <a
                  href={API_DOCS_URL}
                  className="btn btn-outline-dark"
                  target="_blank"
                  rel="noreferrer"
                >
                  Read the API contract
                </a>
              </>
            }
          >
            <p>
              Sign-in works through Supabase Auth, but the personal{' '}
              <code>/api/saved</code> endpoint is scheduled for Phase 9. Your account is
              valid — there is simply no saved-places API to call yet.
            </p>
            <p className="small text-muted mb-0">
              Nothing here is faked. Saved cards will appear once the backend endpoint is
              available.
            </p>
          </SetupNotice>
        )}

        {state.status === 'error' && errorStatus === 401 && (
          <StatePanel
            tone="warning"
            icon="bi-shield-lock"
            title="Please log in again"
            message="Your session is no longer valid. Log in to load your saved places."
            actions={
              <Link to={loginHref} className="btn ml-btn-primary">
                Log in
              </Link>
            }
          />
        )}

        {state.status === 'error' && errorStatus !== 403 && errorStatus !== 401 && (
          <StatePanel
            tone="error"
            icon={errorStatus === 0 ? 'bi-wifi-off' : 'bi-exclamation-triangle'}
            title="Could not load saved places"
            message={friendlyApiError(state.error, 'Something went wrong.')}
            actions={
              <button type="button" className="btn ml-btn-primary" onClick={retry}>
                Try again
              </button>
            }
          />
        )}

        {state.status === 'success' && (
          <>
            {state.data.results.length === 0 ? (
              <StatePanel
                tone="info"
                icon="bi-bookmark-heart"
                title="No saved places yet"
                message="Tap “Save restaurant” on a restaurant you want to remember, and it will appear here."
                actions={
                  <Link to="/discover" className="btn ml-btn-primary">
                    Discover food
                  </Link>
                }
              />
            ) : (
              <>
                <div className="ml-results-bar">
                  <p className="mb-0 small text-muted">
                    <strong>{state.data.results.length}</strong>{' '}
                    {state.data.results.length === 1 ? 'saved place' : 'saved places'}
                  </p>
                  <span className="ml-data-note">
                    <i className="bi bi-lock me-1" aria-hidden="true"></i>
                    Private to your account
                  </span>
                </div>

                <div className="row g-4">
                  {state.data.results.map((place) => (
                    <div className="col-md-6 col-xl-4" key={place.placeId}>
                      <RestaurantCard
                        place={place}
                        actions={
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleRemove(place.placeId)}
                            disabled={removingId === place.placeId}
                          >
                            {removingId === place.placeId ? 'Removing…' : 'Remove'}
                          </button>
                        }
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </section>
  )
}

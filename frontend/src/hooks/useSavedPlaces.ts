import { useEffect, useState } from 'react'
import { listSavedPlaces } from '../services/savedService'
import type { AsyncState } from '../types/async'
import type { SavedPlacesResponse } from '../types/saved'

/** Loads the signed-in user's saved places. `null` token means "not signed in". */
export function useSavedPlaces(accessToken: string | null) {
  const [state, setState] = useState<AsyncState<SavedPlacesResponse>>({ status: 'idle' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!accessToken) {
      return
    }

    const controller = new AbortController()
    let active = true
    setState({ status: 'loading' })

    listSavedPlaces(accessToken, controller.signal)
      .then((data) => {
        if (active) {
          setState({ status: 'success', data })
        }
      })
      .catch((error: unknown) => {
        if (!active || (error instanceof Error && error.name === 'AbortError')) {
          return
        }
        setState({
          status: 'error',
          error: error instanceof Error ? error : new Error('Could not load saved places.'),
        })
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [accessToken, attempt])

  return {
    state: accessToken ? state : ({ status: 'idle' } as AsyncState<SavedPlacesResponse>),
    retry: () => setAttempt((value) => value + 1),
  }
}

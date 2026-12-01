import { useEffect, useState } from 'react'
import { fetchPlaceDetails } from '../services/placesService'
import type { AsyncState } from '../types/async'
import type { PlaceDetails } from '../types/place'

export function usePlaceDetails(placeId: string | undefined) {
  const [state, setState] = useState<AsyncState<PlaceDetails>>({ status: 'idle' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!placeId) {
      return
    }

    const controller = new AbortController()
    let active = true
    setState({ status: 'loading' })

    fetchPlaceDetails(placeId, controller.signal)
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
          error: error instanceof Error ? error : new Error('Could not load this restaurant.'),
        })
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [placeId, attempt])

  return {
    state: placeId ? state : ({ status: 'idle' } as AsyncState<PlaceDetails>),
    retry: () => setAttempt((value) => value + 1),
  }
}

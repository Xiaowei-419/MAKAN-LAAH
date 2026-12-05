import { useEffect, useState } from 'react'
import { useSlowLoading } from './useSlowLoading'
import { searchNearby, type NearbySearchParams } from '../services/placesService'
import type { AsyncState } from '../types/async'
import type { NearbySearchResponse } from '../types/place'

/** Fetches nearby places whenever the search parameters change. */
export function useNearbySearch(params: NearbySearchParams | null) {
  const [state, setState] = useState<AsyncState<NearbySearchResponse>>({ status: 'idle' })
  const [attempt, setAttempt] = useState(0)
  const isLoading = params !== null && state.status === 'loading'
  const isSlow = useSlowLoading(isLoading)

  const enabled = params !== null
  const lat = params?.lat ?? 0
  const lng = params?.lng ?? 0
  const radiusMeters = params?.radiusMeters
  const budget = params?.budget ?? null
  const category = params?.category ?? null
  const openNow = params?.openNow ?? false
  const transport = params?.transport

  useEffect(() => {
    if (!enabled) {
      return
    }

    const controller = new AbortController()
    let active = true
    setState({ status: 'loading' })

    searchNearby(
      { lat, lng, radiusMeters, budget, category, openNow, transport },
      controller.signal,
    )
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
          error: error instanceof Error ? error : new Error('Could not load nearby places.'),
        })
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [enabled, lat, lng, radiusMeters, budget, category, openNow, transport, attempt])

  return {
    state: enabled ? state : ({ status: 'idle' } as AsyncState<NearbySearchResponse>),
    /** True while loading has exceeded a few seconds: likely a cold start. */
    isSlowLoading: enabled && isSlow,
    retry: () => setAttempt((value) => value + 1),
  }
}

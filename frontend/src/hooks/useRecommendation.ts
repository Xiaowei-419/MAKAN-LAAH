import { useEffect, useState } from 'react'
import { useSlowLoading } from './useSlowLoading'
import {
  fetchRecommendation,
  type RecommendationParams,
} from '../services/recommendationService'
import type { AsyncState } from '../types/async'
import type { PlaceRecommendation } from '../types/recommendation'

/**
 * Loads the place, its real routes and the explainable recommendation in one
 * request. Route failures arrive per mode inside the response, so the place
 * still renders when one mode is unavailable.
 */
export function useRecommendation(params: RecommendationParams | null) {
  const [state, setState] = useState<AsyncState<PlaceRecommendation>>({ status: 'idle' })
  const [attempt, setAttempt] = useState(0)
  const isLoading = params !== null && params.placeId.length > 0 && state.status === 'loading'
  const isSlow = useSlowLoading(isLoading)

  const enabled = params !== null && params.placeId.length > 0
  const placeId = params?.placeId ?? ''
  const originLat = params?.origin?.lat
  const originLng = params?.origin?.lng
  const budget = params?.budget ?? null
  const category = params?.category ?? null
  const radiusMeters = params?.radiusMeters ?? null

  useEffect(() => {
    if (!enabled) {
      return
    }

    const controller = new AbortController()
    let active = true
    setState({ status: 'loading' })

    fetchRecommendation(
      {
        placeId,
        origin:
          originLat !== undefined && originLng !== undefined
            ? { lat: originLat, lng: originLng }
            : null,
        budget,
        category,
        radiusMeters,
      },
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
          error: error instanceof Error ? error : new Error('Could not load this restaurant.'),
        })
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [enabled, placeId, originLat, originLng, budget, category, radiusMeters, attempt])

  return {
    state: enabled ? state : ({ status: 'idle' } as AsyncState<PlaceRecommendation>),
    /** True while loading has exceeded a few seconds: likely a cold start. */
    isSlowLoading: enabled && isSlow,
    retry: () => setAttempt((value) => value + 1),
  }
}

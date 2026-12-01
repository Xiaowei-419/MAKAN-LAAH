import { useEffect, useState } from 'react'
import { compareRoutes } from '../services/routesService'
import type { AsyncState } from '../types/async'
import type { Coordinates } from '../types/location'
import type { RouteComparisonResponse } from '../types/transport'

/** Fetches walking / driving / transit summaries for one origin–destination pair. */
export function useRouteComparison(
  origin: Coordinates | null,
  destination: Coordinates | null,
) {
  const [state, setState] = useState<AsyncState<RouteComparisonResponse>>({ status: 'idle' })
  const [attempt, setAttempt] = useState(0)

  const enabled = origin !== null && destination !== null
  const originLat = origin?.lat ?? 0
  const originLng = origin?.lng ?? 0
  const destLat = destination?.lat ?? 0
  const destLng = destination?.lng ?? 0

  useEffect(() => {
    if (!enabled) {
      return
    }

    const controller = new AbortController()
    let active = true
    setState({ status: 'loading' })

    compareRoutes({ originLat, originLng, destLat, destLng }, controller.signal)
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
          error: error instanceof Error ? error : new Error('Could not compare journeys.'),
        })
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [enabled, originLat, originLng, destLat, destLng, attempt])

  return {
    state: enabled ? state : ({ status: 'idle' } as AsyncState<RouteComparisonResponse>),
    retry: () => setAttempt((value) => value + 1),
  }
}

import { useCallback, useState } from 'react'
import type { Coordinates } from '../types/location'

type GeolocationStatus = 'idle' | 'locating' | 'success' | 'error'

interface GeolocationState {
  status: GeolocationStatus
  error: string | null
}

function messageForError(code: number): string {
  if (code === 1) {
    return 'Location permission was denied. Pick a suggested area instead.'
  }
  if (code === 2) {
    return 'Your device could not determine a location. Pick a suggested area instead.'
  }
  if (code === 3) {
    return 'Finding your location took too long. Try again or pick an area.'
  }
  return 'Could not get your location. Pick a suggested area instead.'
}

/**
 * Thin wrapper around the browser Geolocation API with friendly error messages.
 * Nothing is stored server-side; the coordinates only travel with the search.
 */
export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({ status: 'idle', error: null })

  const request = useCallback((): Promise<Coordinates> => {
    if (!('geolocation' in navigator)) {
      const message = 'This browser does not support location access. Pick a suggested area instead.'
      setState({ status: 'error', error: message })
      return Promise.reject(new Error(message))
    }

    setState({ status: 'locating', error: null })

    return new Promise<Coordinates>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coordinates: Coordinates = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }
          setState({ status: 'success', error: null })
          resolve(coordinates)
        },
        (positionError) => {
          const message = messageForError(positionError.code)
          setState({ status: 'error', error: message })
          reject(new Error(message))
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
      )
    })
  }, [])

  return {
    status: state.status,
    error: state.error,
    locating: state.status === 'locating',
    request,
  }
}

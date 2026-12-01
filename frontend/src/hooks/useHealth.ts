import { useEffect, useState } from 'react'
import { fetchHealth } from '../services/healthService'
import type { HealthState } from '../types/health'

const HEALTH_TIMEOUT_MS = 5000

/**
 * Owns the API health state machine: checking → online | offline,
 * with a manual retry. Kept in a hook so the UI stays presentational.
 */
export function useHealth() {
  const [state, setState] = useState<HealthState>({ status: 'checking' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MS)

    fetchHealth(controller.signal)
      .then((data) => {
        if (active) {
          setState({ status: 'online', data })
        }
      })
      .catch((error: unknown) => {
        if (!active) {
          return
        }
        const reason = error instanceof Error ? error.message : 'Unknown error'
        setState({ status: 'offline', reason })
      })
      .finally(() => window.clearTimeout(timeout))

    return () => {
      active = false
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [attempt])

  function retry() {
    setState({ status: 'checking' })
    setAttempt((value) => value + 1)
  }

  return { state, retry }
}

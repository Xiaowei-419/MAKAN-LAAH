import { useCallback, useEffect, useState } from 'react'
import { getPreferences, updatePreferences } from '../services/preferenceService'
import type { SavedFilters, UpdatePreferencesInput } from '../types/preferences'

type Status = 'idle' | 'loading' | 'saving' | 'ready' | 'error'

/**
 * Loads the signed-in user's saved preferences and saves filter changes back.
 * `null` token means "not signed in" — the hook stays idle and never calls the
 * backend. Errors are surfaced so the Discover page can show an inline notice
 * instead of silently ignoring a failed save.
 */
export function useUserPreferences(accessToken: string | null) {
  const [status, setStatus] = useState<Status>('idle')
  const [loaded, setLoaded] = useState<SavedFilters | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!accessToken) {
      setStatus('idle')
      setLoaded(null)
      setError(null)
      return
    }

    const controller = new AbortController()
    let active = true
    setStatus('loading')

    getPreferences(accessToken, controller.signal)
      .then((data) => {
        if (!active) {
          return
        }
        setLoaded({
          preferredFoodTypes: data.preferredFoodTypes ?? [],
          defaultBudget: data.defaultBudget ?? null,
          maxRadiusM: data.maxRadiusM ?? null,
          preferredModes: data.preferredModes ?? [],
        })
        setStatus('ready')
      })
      .catch((loadError: unknown) => {
        if (!active || (loadError instanceof Error && loadError.name === 'AbortError')) {
          return
        }
        setError(
          loadError instanceof Error ? loadError.message : 'Could not load saved filters.',
        )
        setStatus('error')
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [accessToken, attempt])

  const save = useCallback(
    async (input: UpdatePreferencesInput): Promise<boolean> => {
      if (!accessToken) {
        return false
      }
      setStatus('saving')
      setError(null)
      try {
        const saved = await updatePreferences(accessToken, input)
        setLoaded({
          preferredFoodTypes: saved.preferredFoodTypes ?? [],
          defaultBudget: saved.defaultBudget ?? null,
          maxRadiusM: saved.maxRadiusM ?? null,
          preferredModes: saved.preferredModes ?? [],
        })
        setStatus('ready')
        return true
      } catch (saveError: unknown) {
        setError(
          saveError instanceof Error ? saveError.message : 'Could not save filters.',
        )
        setStatus('error')
        return false
      }
    },
    [accessToken],
  )

  const clearError = useCallback(() => setError(null), [])

  return { status, loaded, error, save, clearError, retry: () => setAttempt((v) => v + 1) }
}

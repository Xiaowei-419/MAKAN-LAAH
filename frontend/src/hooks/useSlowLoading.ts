import { useEffect, useState } from 'react'

/**
 * True once a loading state has lasted longer than `thresholdMs`.
 *
 * Render's free tier sleeps after ~15 minutes idle and can take ~50 s to
 * serve the first request again. Instead of looking frozen, the UI switches
 * to a "Waking up our kitchen..." message once a request is clearly slow.
 */
export function useSlowLoading(isLoading: boolean, thresholdMs = 4_000): boolean {
  const [isSlow, setIsSlow] = useState(false)

  useEffect(() => {
    if (!isLoading) {
      setIsSlow(false)
      return
    }

    setIsSlow(false)
    const timer = setTimeout(() => setIsSlow(true), thresholdMs)
    return () => clearTimeout(timer)
  }, [isLoading, thresholdMs])

  return isSlow
}

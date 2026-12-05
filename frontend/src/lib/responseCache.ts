/**
 * A tiny in-memory TTL cache for API responses within the active session.
 *
 * Google bills every Places and Routes call, so re-visiting the same
 * restaurant or repeating the same search within a short window should not
 * re-bill identical requests. Entries expire automatically (default 5
 * minutes), the cache never stores failures, and it is capped so a long
 * browsing session cannot grow it without bound.
 */

interface CacheEntry<T> {
  value: T
  expiresAt: number
}

const DEFAULT_TTL_MS = 5 * 60 * 1000
const MAX_ENTRIES = 50

const store = new Map<string, CacheEntry<unknown>>()

function key(prefix: string, id: string): string {
  return `${prefix}:${id}`
}

export function getCached<T>(prefix: string, id: string): T | null {
  const entry = store.get(key(prefix, id)) as CacheEntry<T> | undefined
  if (!entry) {
    return null
  }
  if (entry.expiresAt <= Date.now()) {
    store.delete(key(prefix, id))
    return null
  }
  return entry.value
}

export function setCached<T>(prefix: string, id: string, value: T, ttlMs = DEFAULT_TTL_MS): void {
  const cacheKey = key(prefix, id)
  // Refresh insertion order so the newest entry is the eviction candidate last.
  store.delete(cacheKey)
  store.set(cacheKey, { value, expiresAt: Date.now() + ttlMs })
  if (store.size > MAX_ENTRIES) {
    const oldest = store.keys().next().value
    if (oldest !== undefined) {
      store.delete(oldest)
    }
  }
}

/** Test hook: clears every entry. */
export function clearResponseCache(): void {
  store.clear()
}

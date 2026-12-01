export type QueryValue = string | number | boolean | null | undefined

/** Builds a query string, skipping empty values, with a leading `?` when needed. */
export function buildQuery(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === '') {
      continue
    }
    search.set(key, String(value))
  }

  const query = search.toString()
  return query ? `?${query}` : ''
}

/** Reads a finite number from a URL search param, or null when missing/invalid. */
export function numberParam(value: string | null): number | null {
  if (value === null || value.trim() === '') {
    return null
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function booleanParam(value: string | null): boolean {
  return value === 'true' || value === '1'
}

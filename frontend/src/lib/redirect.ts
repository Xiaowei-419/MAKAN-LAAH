/**
 * Only allow same-origin, absolute-path redirects after auth.
 * Prevents `?next=https://evil.example` open-redirects.
 */
export function safeNextPath(next: string | null, fallback = '/discover'): string {
  if (!next) {
    return fallback
  }
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) {
    return fallback
  }
  return next
}

const DEFAULT_API_BASE_URL = 'http://localhost:8080'

/**
 * Base URL of the Spring Boot API.
 * Vite only exposes variables prefixed with `VITE_`, and this one is safe
 * to ship to the browser (it is just an origin, never a secret).
 */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL).replace(
  /\/+$/,
  '',
)

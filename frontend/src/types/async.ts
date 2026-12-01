/**
 * Small async state machine shared by data-fetching hooks.
 * `error` is always an `Error`; services throw `ApiError` so pages can inspect
 * `status` to tell "backend not connected" apart from a network failure.
 */
export type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: Error }

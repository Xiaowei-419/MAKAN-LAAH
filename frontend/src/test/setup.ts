import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Testing Library's automatic cleanup relies on a global afterEach. This
// project imports Vitest helpers explicitly, so clean up the DOM ourselves.
afterEach(() => {
  cleanup()
})

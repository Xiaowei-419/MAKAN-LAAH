import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DiscoverPage from './DiscoverPage'
import { useAuth } from '../hooks/useAuth'
import { useUserPreferences } from '../hooks/useUserPreferences'

vi.mock('../hooks/useAuth', () => ({
  useAuth: vi.fn(),
}))
vi.mock('../hooks/useUserPreferences', () => ({
  useUserPreferences: vi.fn(),
}))
vi.mock('../components/LocationSearch', () => ({
  default: () => <div data-testid="location-search" />,
}))

const mockedAuth = vi.mocked(useAuth)
const mockedPrefs = vi.mocked(useUserPreferences)

beforeEach(() => {
  mockedAuth.mockReset()
  mockedPrefs.mockReset()
})

function renderPage(initialEntry = '/discover') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <DiscoverPage />
    </MemoryRouter>,
  )
}

describe('DiscoverPage preferences', () => {
  it('does not show the save control for guests', () => {
    mockedAuth.mockReturnValue({
      configured: false,
      loading: false,
      session: null,
      user: null,
      accessToken: null,
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
    })
    mockedPrefs.mockReturnValue({
      status: 'idle',
      loaded: null,
      error: null,
      save: vi.fn(),
      clearError: vi.fn(),
      retry: vi.fn(),
    })

    renderPage()
    expect(screen.queryByRole('button', { name: /save these filters/i })).toBeNull()
  })

  it('saves the current filters via the preferences hook', async () => {
    const save = vi.fn().mockResolvedValue(true)
    mockedAuth.mockReturnValue({
      configured: true,
      loading: false,
      session: {} as never,
      user: { id: 'u1' } as never,
      accessToken: 'token',
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
    })
    mockedPrefs.mockReturnValue({
      status: 'ready',
      loaded: null,
      error: null,
      save,
      clearError: vi.fn(),
      retry: vi.fn(),
    })

    renderPage()
    await userEvent.click(screen.getByRole('button', { name: /save these filters/i }))

    await waitFor(() => {
      expect(save).toHaveBeenCalledWith({
        preferredFoodTypes: [],
        defaultBudget: null,
        maxRadiusM: 1500,
        preferredModes: ['WALK'],
      })
    })
    expect(
      await screen.findByText(/filters saved/i, {}, { timeout: 2000 }),
    ).toBeInTheDocument()
  })

  it('shows an error notice when saving fails', async () => {
    const save = vi.fn().mockResolvedValue(false)
    mockedAuth.mockReturnValue({
      configured: true,
      loading: false,
      session: {} as never,
      user: { id: 'u1' } as never,
      accessToken: 'token',
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
    })
    mockedPrefs.mockReturnValue({
      status: 'error',
      loaded: null,
      error: 'Could not save filters.',
      save,
      clearError: vi.fn(),
      retry: vi.fn(),
    })

    renderPage()
    await userEvent.click(screen.getByRole('button', { name: /save these filters/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save filters.')
  })

  it('prefers URL params over saved preferences when pre-filling', () => {
    mockedAuth.mockReturnValue({
      configured: true,
      loading: false,
      session: {} as never,
      user: { id: 'u1' } as never,
      accessToken: 'token',
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
    })
    mockedPrefs.mockReturnValue({
      status: 'ready',
      loaded: {
        preferredFoodTypes: ['cafe'],
        defaultBudget: 2,
        maxRadiusM: 3000,
        preferredModes: ['TRANSIT'],
      },
      error: null,
      save: vi.fn(),
      clearError: vi.fn(),
      retry: vi.fn(),
    })

    renderPage('/discover?radiusMeters=500')
    const radius = screen.getByLabelText(/how far can you go/i) as HTMLSelectElement
    expect(radius.value).toBe('500')
  })
})

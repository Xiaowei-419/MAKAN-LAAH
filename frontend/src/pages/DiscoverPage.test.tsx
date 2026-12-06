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

function guestAuth() {
  return {
    configured: false,
    loading: false,
    session: null,
    user: null,
    accessToken: null,
    signIn: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
  }
}

function idlePrefs() {
  return {
    status: 'idle' as const,
    loaded: null,
    error: null,
    save: vi.fn(),
    clearError: vi.fn(),
    retry: vi.fn(),
  }
}

// Navigate is spied per-test so search URL assertions can inspect it.
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()
  return { ...actual, useNavigate: () => mockNavigate }
})

beforeEach(() => {
  mockedAuth.mockReset()
  mockedPrefs.mockReset()
  mockNavigate.mockReset()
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

  it('renders the four student budget chips plus Any', () => {
    mockedAuth.mockReturnValue(guestAuth())
    mockedPrefs.mockReturnValue(idlePrefs())

    renderPage()
    expect(screen.getByRole('button', { name: /any/i })).toBeInTheDocument()
    ;['RM10', 'RM15', 'RM20', 'RM30'].forEach((label) => {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument()
    })
  })

  it('toggles the strict budget switch only when a budget is selected', async () => {
    mockedAuth.mockReturnValue(guestAuth())
    mockedPrefs.mockReturnValue(idlePrefs())

    renderPage()
    const strict = screen.getByRole('switch', { name: /strict budget only/i })
    expect(strict).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: 'RM20' }))
    expect(strict).toBeEnabled()
    await userEvent.click(strict)
    expect(strict).toBeChecked()
  })

  it('includes studentBudget and strictBudget in the search URL', async () => {
    mockedAuth.mockReturnValue(guestAuth())
    mockedPrefs.mockReturnValue(idlePrefs())

    // A location is required to submit; prefill one via URL params.
    renderPage('/discover?lat=3.1&lng=101.6&label=Bangsar')
    await userEvent.click(screen.getByRole('button', { name: 'RM15' }))
    await userEvent.click(screen.getByRole('switch', { name: /strict budget only/i }))
    await userEvent.click(screen.getByRole('button', { name: /find my makan!/i }))

    expect(mockNavigate).toHaveBeenCalledTimes(1)
    const url = mockNavigate.mock.calls[0][0] as string
    expect(url).toContain('studentBudget=15')
    expect(url).toContain('strictBudget=true')
  })

  it('pre-fills the student budget from URL params', () => {
    mockedAuth.mockReturnValue(guestAuth())
    mockedPrefs.mockReturnValue(idlePrefs())

    renderPage('/discover?studentBudget=30&strictBudget=true')
    const rm30 = screen.getByRole('button', { name: 'RM30' })
    expect(rm30).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('switch', { name: /strict budget only/i })).toBeChecked()
  })
})

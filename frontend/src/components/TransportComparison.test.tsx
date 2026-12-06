import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { RecommendationModeScore } from '../types/recommendation'
import type { TransportRoute } from '../types/transport'
import TransportComparison from './TransportComparison'

const routes: TransportRoute[] = [
  {
    mode: 'WALK',
    available: true,
    durationSeconds: 480,
    distanceMeters: 445,
    summary: null,
    message: null,
  },
  {
    mode: 'DRIVE',
    available: true,
    durationSeconds: 540,
    distanceMeters: 3200,
    summary: null,
    message: null,
  },
  {
    mode: 'TRANSIT',
    available: false,
    durationSeconds: null,
    distanceMeters: null,
    summary: null,
    message: 'No transit route found.',
  },
]

const finalScores: RecommendationModeScore[] = [
  { mode: 'WALK', accessibilityScore: 73.3, finalScore: 90.1 },
  { mode: 'DRIVE', accessibilityScore: 77.5, finalScore: 91.2 },
  { mode: 'TRANSIT', accessibilityScore: null, finalScore: null },
]

describe('TransportComparison', () => {
  it('shows real durations, distances and per-mode overall scores', () => {
    render(<TransportComparison routes={routes} finalScores={finalScores} />)

    expect(screen.getByText('8 min')).toBeInTheDocument()
    expect(screen.getByText('445 m')).toBeInTheDocument()
    expect(screen.getByText('9 min')).toBeInTheDocument()
    expect(screen.getByText('3.2 km')).toBeInTheDocument()
    // Compact score chips: "90%" and "91%".
    expect(screen.getByText('90% match')).toBeInTheDocument()
    expect(screen.getByText('91% match')).toBeInTheDocument()
    expect(screen.getAllByText(/walking|car|public transport/i)).toHaveLength(3)
  })

  it('marks an unavailable mode and never shows a fabricated score', () => {
    render(<TransportComparison routes={routes} finalScores={finalScores} />)

    expect(screen.getByText('No transit route found.')).toBeInTheDocument()
    // Only the two available modes get score chips.
    expect(screen.getAllByText(/[%] match/)).toHaveLength(2)
    const unavailableCard = screen
      .getAllByText('Public transport')
      .find((el) => el.closest('.ml-route-card.is-unavailable'))
    expect(unavailableCard).toBeDefined()
  })

  it('explains why there are no routes yet', () => {
    render(
      <TransportComparison
        routes={null}
        pendingMessage="Choose a starting point to compare journeys."
      />,
    )

    expect(
      screen.getByText('Choose a starting point to compare journeys.'),
    ).toBeInTheDocument()
  })

  it('shows a retry action when the comparison fails', () => {
    let retried = false
    render(
      <TransportComparison
        routes={null}
        error="The route provider is unavailable right now."
        onRetry={() => {
          retried = true
        }}
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Journey comparison unavailable')
    screen.getByRole('button', { name: /try again/i }).click()
    expect(retried).toBe(true)
  })
})

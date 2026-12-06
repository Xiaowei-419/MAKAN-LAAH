import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import LazyMeter from './LazyMeter'

describe('LazyMeter', () => {
  it.each([
    [5 * 60, 'Your food is practically next door!'],
    [15 * 60, 'Easy trip. Let\u2019s go!'],
    [30 * 60, 'A little effort for good food.'],
    [45 * 60, 'Dedicated foodie behaviour.'],
    [90 * 60, 'You REALLY want this, huh?'],
  ])('shows the right reaction for %d seconds', (seconds, expected) => {
    render(<LazyMeter durationSeconds={seconds} />)
    expect(screen.getByText(expected)).toBeInTheDocument()
  })

  it('shows the honest unavailable message when there is no duration', () => {
    const container = render(<LazyMeter durationSeconds={null} />).container
    expect(container.querySelector('.ml-lazy-meter')?.textContent ?? '').toBe(
      'Can\u2019t judge this journey yet. Route unavailable.',
    )
  })

  it('renders nothing invented for an API-error journey (null duration)', () => {
    const { container } = render(<LazyMeter durationSeconds={undefined} />)
    expect(container.querySelector('.ml-lazy-meter')).not.toBeNull()
    expect(container.querySelector('.ml-lazy-meter')?.textContent ?? '').not.toMatch(/\d+ min/)
  })

  it('includes the mode noun in the tooltip for a walking route', () => {
    render(<LazyMeter durationSeconds={12 * 60} mode="WALK" />)
    expect(screen.getByTitle('Actual walk: 12 min')).toBeInTheDocument()
  })

  it('includes the mode noun in the tooltip for a driving route', () => {
    render(<LazyMeter durationSeconds={18 * 60} mode="DRIVE" />)
    expect(screen.getByTitle('Actual drive: 18 min')).toBeInTheDocument()
  })

  it('includes the mode noun in the tooltip for a transit route', () => {
    render(<LazyMeter durationSeconds={22 * 60} mode="TRANSIT" />)
    expect(screen.getByTitle('Actual ride: 22 min')).toBeInTheDocument()
  })
})

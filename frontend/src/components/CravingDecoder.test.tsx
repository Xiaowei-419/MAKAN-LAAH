import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import CravingDecoder from './CravingDecoder'
import { CRAVING_OPTIONS } from '../lib/craving'

describe('CravingDecoder', () => {
  it('renders all six craving options', () => {
    render(<CravingDecoder selected={null} onSelect={vi.fn()} insufficientData={false} />)
    CRAVING_OPTIONS.forEach((option) => {
      expect(screen.getByRole('button', { name: option.label })).toBeInTheDocument()
    })
  })

  it('selects a craving and clears it on a second tap', async () => {
    const onSelect = vi.fn()
    const { unmount } = render(
      <CravingDecoder selected={null} onSelect={onSelect} insufficientData={false} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Rice please' }))
    expect(onSelect).toHaveBeenCalledWith('rice')
    unmount()

    // Second tap on the already-selected chip clears it.
    const onSelectTwo = vi.fn()
    render(
      <CravingDecoder selected="rice" onSelect={onSelectTwo} insufficientData={false} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Rice please' }))
    expect(onSelectTwo).toHaveBeenCalledWith(null)
  })

  it('shows the honest insufficient-data note when nothing matches', () => {
    render(
      <CravingDecoder selected="spicy" onSelect={vi.fn()} insufficientData={true} />,
    )
    expect(screen.getByText(/no reliable category match/i)).toBeInTheDocument()
  })

  it('shows the matches-first note when data is available', () => {
    render(
      <CravingDecoder selected="noodles" onSelect={vi.fn()} insufficientData={false} />,
    )
    expect(screen.getByText(/matches first/i)).toBeInTheDocument()
  })

  it('offers a clear button when a craving is selected', async () => {
    const onSelect = vi.fn()
    render(<CravingDecoder selected="light" onSelect={onSelect} insufficientData={false} />)
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onSelect).toHaveBeenCalledWith(null)
  })
})

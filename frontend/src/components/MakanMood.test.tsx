import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import MakanMood from './MakanMood'

describe('MakanMood', () => {
  it('shows the exact heading and the four mood cards', () => {
    render(<MakanMood selected={null} onSelect={vi.fn()} />)
    expect(screen.getByRole('heading', { name: /what's your makan mood today\?/i })).toBeInTheDocument()
    ;['Broke but hungry', 'Too lazy to travel', 'Want a proper meal', 'Anything lah!'].forEach(
      (label) => {
        expect(screen.getByRole('button', { name: new RegExp(label, 'i') })).toBeInTheDocument()
      },
    )
  })

  it('selects a mood and clears it on a second tap', async () => {
    const onSelect = vi.fn()
    const { unmount } = render(<MakanMood selected={null} onSelect={onSelect} />)
    await userEvent.click(screen.getByRole('button', { name: /too lazy to travel/i }))
    expect(onSelect).toHaveBeenCalledWith('lazy')
    unmount()

    const onSelectTwo = vi.fn()
    render(<MakanMood selected="lazy" onSelect={onSelectTwo} />)
    await userEvent.click(screen.getByRole('button', { name: /too lazy to travel/i }))
    expect(onSelectTwo).toHaveBeenCalledWith(null)
  })

  it('offers a clear button that restores normal ranking', async () => {
    const onSelect = vi.fn()
    render(<MakanMood selected="proper" onSelect={onSelect} />)
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onSelect).toHaveBeenCalledWith(null)
  })

  it('marks the selected mood with an active state', () => {
    render(<MakanMood selected="broke" onSelect={vi.fn()} />)
    const broke = screen.getByRole('button', { name: /broke but hungry/i })
    expect(broke).toHaveAttribute('aria-pressed', 'true')
    const lazy = screen.getByRole('button', { name: /too lazy to travel/i })
    expect(lazy).toHaveAttribute('aria-pressed', 'false')
  })
})

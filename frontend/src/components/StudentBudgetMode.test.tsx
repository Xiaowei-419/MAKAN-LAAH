import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import StudentBudgetMode from './StudentBudgetMode'
import { STUDENT_BUDGET_OPTIONS } from '../lib/studentBudget'

describe('StudentBudgetMode', () => {
  it('hides the budget options when inactive', () => {
    render(
      <StudentBudgetMode
        active={false}
        rm={10}
        hideUnknown={false}
        onToggle={vi.fn()}
        onSelect={vi.fn()}
        onHideUnknown={vi.fn()}
      />,
    )
    expect(screen.queryByRole('button', { name: 'RM10 & below' })).toBeNull()
  })

  it('renders all four RM options when active', () => {
    render(
      <StudentBudgetMode
        active={true}
        rm={10}
        hideUnknown={false}
        onToggle={vi.fn()}
        onSelect={vi.fn()}
        onHideUnknown={vi.fn()}
      />,
    )
    STUDENT_BUDGET_OPTIONS.forEach((option) => {
      expect(screen.getByRole('button', { name: option.label })).toBeInTheDocument()
    })
  })

  it('toggles the mode via the switch', async () => {
    const onToggle = vi.fn()
    render(
      <StudentBudgetMode
        active={false}
        rm={10}
        hideUnknown={false}
        onToggle={onToggle}
        onSelect={vi.fn()}
        onHideUnknown={vi.fn()}
      />,
    )
    await userEvent.click(screen.getByRole('switch', { name: 'Toggle student budget mode' }))
    expect(onToggle).toHaveBeenCalledWith(true)
  })

  it('selects a budget option', async () => {
    const onSelect = vi.fn()
    render(
      <StudentBudgetMode
        active={true}
        rm={10}
        hideUnknown={false}
        onToggle={vi.fn()}
        onSelect={onSelect}
        onHideUnknown={vi.fn()}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'RM20 & below' }))
    expect(onSelect).toHaveBeenCalledWith(20)
  })

  it('explicitly opts in to hiding unknown prices', async () => {
    const onHideUnknown = vi.fn()
    render(
      <StudentBudgetMode
        active={true}
        rm={10}
        hideUnknown={false}
        onToggle={vi.fn()}
        onSelect={vi.fn()}
        onHideUnknown={onHideUnknown}
      />,
    )
    await userEvent.click(screen.getByLabelText('Hide places with unknown prices'))
    expect(onHideUnknown).toHaveBeenCalledWith(true)
  })
})

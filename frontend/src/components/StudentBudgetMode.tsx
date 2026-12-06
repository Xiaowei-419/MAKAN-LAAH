import { STUDENT_BUDGET_OPTIONS } from '../lib/studentBudget'

interface StudentBudgetModeProps {
  active: boolean
  rm: number
  hideUnknown: boolean
  onToggle: (active: boolean) => void
  onSelect: (rm: number) => void
  onHideUnknown: (hide: boolean) => void
}

/**
 * Student Budget Mode — pick an RM ceiling, see wallet-friendliness labels.
 *
 * Frontend-only: classification uses the Google price levels already in the
 * results. Price levels are categories, so a match is only ever "maybe
 * fits" — the label says so. Unknown prices stay visible unless the user
 * explicitly chooses to hide them.
 */
export default function StudentBudgetMode({
  active,
  rm,
  hideUnknown,
  onToggle,
  onSelect,
  onHideUnknown,
}: StudentBudgetModeProps) {
  return (
    <section className="ml-student-budget" aria-labelledby="student-budget-heading">
      <div className="d-flex align-items-center justify-content-between gap-2">
        <div>
          <p className="ml-eyebrow mb-1">Student budget mode</p>
          <h2 className="h6 fw-bold mb-0" id="student-budget-heading">
            Wallet on a budget?
          </h2>
        </div>
        <div className="form-check form-switch mb-0">
          <input
            className="form-check-input"
            type="checkbox"
            role="switch"
            id="student-budget-toggle"
            checked={active}
            onChange={(event) => onToggle(event.target.checked)}
            aria-label="Toggle student budget mode"
          />
        </div>
      </div>

      {active && (
        <>
          <div className="ml-student-budget-options mt-2" role="group" aria-label="Budget options">
            {STUDENT_BUDGET_OPTIONS.map((option) => (
              <button
                type="button"
                key={option.rm}
                className={`ml-craving-chip${rm === option.rm ? ' is-active' : ''}`}
                aria-pressed={rm === option.rm}
                onClick={() => onSelect(option.rm)}
              >
                <i className="bi bi-wallet2" aria-hidden="true"></i>
                <span>{option.label}</span>
              </button>
            ))}
          </div>
          <p className="small text-muted mb-0 mt-2">
            <i className="bi bi-info-circle me-1" aria-hidden="true"></i>
            Based on Google price categories, not exact menu prices. "Maybe fits" means
            check the menu first.
          </p>
          <div className="form-check mt-2 mb-0">
            <input
              className="form-check-input"
              type="checkbox"
              id="student-budget-hide-unknown"
              checked={hideUnknown}
              onChange={(event) => onHideUnknown(event.target.checked)}
            />
            <label className="form-check-label small" htmlFor="student-budget-hide-unknown">
              Hide places with unknown prices
            </label>
          </div>
        </>
      )}
    </section>
  )
}

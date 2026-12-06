import { MAKAN_MOOD_OPTIONS, type MakanMoodId } from '../lib/makanMood'

interface MakanMoodProps {
  selected: MakanMoodId | null
  onSelect: (mood: MakanMoodId | null) => void
}

/**
 * Makan Mood — "What's your makan mood today?"
 *
 * Frontend-only: each mood reorders the existing results; nothing is
 * re-searched, nothing is removed. "Anything lah!" scrolls to the existing
 * Makan Roulette (the parent handles that) — no second random picker.
 */
export default function MakanMood({ selected, onSelect }: MakanMoodProps) {
  return (
    <section className="ml-makan-mood" aria-labelledby="makan-mood-heading">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
        <div>
          <p className="ml-eyebrow mb-1">Makan mood</p>
          <h2 className="h6 fw-bold mb-0" id="makan-mood-heading">
            What's your makan mood today?
          </h2>
        </div>
        {selected && (
          <button
            type="button"
            className="btn btn-sm btn-outline-dark"
            onClick={() => onSelect(null)}
          >
            Clear
          </button>
        )}
      </div>

      <div className="ml-makan-mood-cards" role="group" aria-label="Makan mood options">
        {MAKAN_MOOD_OPTIONS.map((option) => (
          <button
            type="button"
            key={option.id}
            className={`ml-mood-card${selected === option.id ? ' is-active' : ''}`}
            aria-pressed={selected === option.id}
            onClick={() => onSelect(selected === option.id ? null : option.id)}
          >
            <span className="ml-mood-emoji" aria-hidden="true">
              {option.emoji}
            </span>
            <span className="ml-mood-label">{option.label}</span>
            <span className="ml-mood-hint">{option.hint}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

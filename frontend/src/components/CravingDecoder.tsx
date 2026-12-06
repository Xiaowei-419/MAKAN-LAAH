import { CRAVING_OPTIONS, type CravingId } from '../lib/craving'

interface CravingDecoderProps {
  selected: CravingId | null
  onSelect: (craving: CravingId | null) => void
  /** When true, no result carries a category the craving can match. */
  insufficientData: boolean
}

/**
 * Craving Decoder — pick a vibe, see matching places first.
 *
 * Frontend-only: it reorders the existing results by the categories the
 * provider returned; it never searches again and never invents cuisines.
 * "Surprise me" is signalled to the parent, which reuses Makan Roulette.
 */
export default function CravingDecoder({ selected, onSelect, insufficientData }: CravingDecoderProps) {
  return (
    <section className="ml-craving" aria-labelledby="craving-heading">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
        <div>
          <p className="ml-eyebrow mb-1">Craving decoder</p>
          <h2 className="h6 fw-bold mb-0" id="craving-heading">
            Not sure what you want?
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

      <div className="ml-craving-options" role="group" aria-label="Craving options">
        {CRAVING_OPTIONS.map((option) => (
          <button
            type="button"
            key={option.id}
            className={`ml-craving-chip${selected === option.id ? ' is-active' : ''}`}
            aria-pressed={selected === option.id}
            onClick={() => onSelect(selected === option.id ? null : option.id)}
          >
            <i className={`bi ${option.icon}`} aria-hidden="true"></i>
            <span>{option.label}</span>
          </button>
        ))}
      </div>

      {selected && selected !== 'surprise' && insufficientData && (
        <p className="small text-muted mb-0 mt-2" role="status">
          <i className="bi bi-info-circle me-1" aria-hidden="true"></i>
          No reliable category match for this craving in your current results. Try another
          craving or a new search.
        </p>
      )}
      {selected && selected !== 'surprise' && !insufficientData && (
        <p className="small text-muted mb-0 mt-2" role="status">
          <i className="bi bi-info-circle me-1" aria-hidden="true"></i>
          Matches first, based on the cuisine categories Google reported. The rest stay
          below — nothing is hidden.
        </p>
      )}
    </section>
  )
}

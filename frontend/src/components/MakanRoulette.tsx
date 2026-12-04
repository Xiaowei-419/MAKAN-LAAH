import { useState } from 'react'
import MakanBuddy from './MakanBuddy'
import RestaurantCard from './RestaurantCard'
import { copy } from '../lib/copy'
import type { NearbyPlace } from '../types/place'
import type { Coordinates } from '../types/location'

interface MakanRouletteProps {
  /** The real search results — the roulette only picks from these. */
  results: NearbyPlace[]
  origin?: Coordinates | null
  budget?: number | null
  category?: string | null
  radiusMeters?: number | null
}

/**
 * Makan Roulette — a playful random pick from the CURRENT search results.
 *
 * No new API calls: the winner is always one of the places already found.
 * The full card keeps real ratings, distance, price and links visible.
 */
export default function MakanRoulette({
  results,
  origin,
  budget,
  category,
  radiusMeters,
}: MakanRouletteProps) {
  const [winner, setWinner] = useState<NearbyPlace | null>(null)
  const [spinning, setSpinning] = useState(false)

  if (results.length === 0) {
    return null
  }

  function spin() {
    setSpinning(true)
    setWinner(null)
    // A short shuffle so the pick feels like a spin, then settle.
    window.setTimeout(() => {
      const pick = results[Math.floor(Math.random() * results.length)]
      setWinner(pick)
      setSpinning(false)
    }, 900)
  }

  return (
    <div className="ml-roulette">
      <div className="ml-roulette-header">
        <MakanBuddy
          mood={spinning ? 'confused' : winner ? 'happy' : 'sleepy'}
          size={56}
          label=""
        />
        <div className="flex-grow-1">
          <h2 className="h5 fw-bold mb-0">Can't decide?</h2>
          <p className="small text-muted mb-0">
            We pick from your {results.length} real results — no new search, no fake data.
          </p>
        </div>
      </div>

      <button
        type="button"
        className="btn ml-btn-roulette btn-lg w-100"
        onClick={spin}
        disabled={spinning}
      >
        {spinning ? (
          <>
            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
            Finding your makan...
          </>
        ) : (
          <>
            <i className="bi bi-dice-5 me-2" aria-hidden="true"></i>
            {winner ? copy.rouletteAgain : copy.roulette}
          </>
        )}
      </button>

      {winner && (
        <div className="ml-roulette-winner">
          <RestaurantCard
            place={winner}
            origin={origin}
            budget={budget}
            category={category}
            radiusMeters={radiusMeters}
          />
        </div>
      )}
    </div>
  )
}

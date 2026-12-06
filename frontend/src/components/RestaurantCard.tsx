import { type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  budgetStatusCopy,
  formatDistance,
  formatPriceLevel,
  formatRating,
  formatReviewCount,
  formatScore,
  humanizeCategory,
} from '../lib/format'
import RestaurantImage from './RestaurantImage'
import { studentBudgetStatus } from '../lib/studentBudget'
import type { Coordinates } from '../types/location'
import type { NearbyPlace } from '../types/place'

interface RestaurantCardProps {
  place: NearbyPlace
  origin?: Coordinates | null
  rank?: number
  actions?: ReactNode
  budget?: number | null
  category?: string | null
  radiusMeters?: number | null
  /** Student Budget Mode RM ceiling; null when the mode is off. */
  studentBudget?: number | null
}

function buildDetailsHref(
  place: NearbyPlace,
  origin?: Coordinates | null,
  budget?: number | null,
  category?: string | null,
  radiusMeters?: number | null,
): string {
  const params = new URLSearchParams()
  if (origin) {
    params.set('originLat', String(origin.lat))
    params.set('originLng', String(origin.lng))
  }
  if (place.lat !== null && place.lat !== undefined) {
    params.set('destLat', String(place.lat))
  }
  if (place.lng !== null && place.lng !== undefined) {
    params.set('destLng', String(place.lng))
  }
  if (budget !== null && budget !== undefined) {
    params.set('budget', String(budget))
  }
  if (category) {
    params.set('category', category)
  }
  if (radiusMeters !== null && radiusMeters !== undefined) {
    params.set('radiusMeters', String(radiusMeters))
  }
  const query = params.toString()
  return `/restaurants/${encodeURIComponent(place.placeId)}${query ? `?${query}` : ''}`
}

export default function RestaurantCard({
  place,
  origin,
  rank,
  actions,
  budget,
  category,
  radiusMeters,
  studentBudget = null,
}: RestaurantCardProps) {
  const rating = formatRating(place.rating)
  const reviews = formatReviewCount(place.reviewCount)
  const distance = formatDistance(place.distanceMeters)
  const price = formatPriceLevel(place.priceLevel)
  const score = formatScore(place.score)
  const categoryName = humanizeCategory(place.category)
  const reasons = (place.reasons ?? []).filter(Boolean)
  const hasPhoto = Boolean(place.photoUrl)
  const attribution = place.photoAttributions?.find((item) => item.authorName) ?? null
  const budgetCopy = budgetStatusCopy(place.budgetStatus)
  const studentBudgetCopy =
    studentBudget !== null
      ? budgetStatusCopy(studentBudgetStatus(place, studentBudget))
      : null
  const detailsHref = buildDetailsHref(place, origin, budget, category, radiusMeters)

  return (
    <article className="ml-restaurant-card h-100">
      <div className="ml-restaurant-media">
        <RestaurantImage
          photoUrl={place.photoUrl}
          category={place.category}
          alt={`Food or storefront at ${place.name}`}
        />

        <div className="ml-restaurant-media-top">
          {rank !== undefined && <span className="ml-rank-badge">#{rank}</span>}
          {place.openNow !== null && place.openNow !== undefined && (
            <span className={`ml-open-badge ${place.openNow ? 'is-open' : 'is-closed'}`}>
              {place.openNow ? 'Open now' : 'Closed'}
            </span>
          )}
        </div>

        {score !== null && <span className="ml-score-badge">{score}</span>}
        {hasPhoto && attribution && (
          <span className="ml-photo-attribution">
            Photo:{' '}
            {attribution.authorUrl ? (
              <a href={attribution.authorUrl} target="_blank" rel="noreferrer">
                {attribution.authorName}
              </a>
            ) : (
              attribution.authorName
            )}
          </span>
        )}
      </div>

      <div className="ml-restaurant-body">
        {categoryName && <p className="ml-restaurant-category mb-1">{categoryName}</p>}
        <h2 className="h5 fw-bold mb-2">{place.name}</h2>

        <div className="ml-meta-row">
          {rating && (
            <span className="ml-meta">
              <i className="bi bi-star-fill" aria-hidden="true"></i>
              {rating}
              {reviews && <span className="ml-meta-muted">({reviews})</span>}
            </span>
          )}
          {price && (
            <span className="ml-meta">
              <i className="bi bi-wallet2" aria-hidden="true"></i>
              {price}
            </span>
          )}
          {distance && (
            <span className="ml-meta">
              <i className="bi bi-geo-alt" aria-hidden="true"></i>
              {distance}
            </span>
          )}
        </div>

        {budgetCopy && (
          <p className={`ml-budget-status tone-${budgetCopy.tone}`} title={budgetCopy.detail}>
            <i className="bi bi-wallet2" aria-hidden="true"></i> {budgetCopy.label}
          </p>
        )}

        {!budgetCopy && studentBudgetCopy && (
          <p
            className={`ml-budget-status tone-${studentBudgetCopy.tone}`}
            title={studentBudgetCopy.detail}
          >
            <i className="bi bi-wallet2" aria-hidden="true"></i> {studentBudgetCopy.label}
          </p>
        )}

        {place.address && (
          <p className="ml-restaurant-address">
            <i className="bi bi-map" aria-hidden="true"></i>
            <span>{place.address}</span>
          </p>
        )}

        {reasons.length > 0 && (
          <ul className="ml-reason-list">
            {reasons.slice(0, 3).map((reason) => (
              <li key={reason}>
                <i className="bi bi-check2" aria-hidden="true"></i>
                {reason}
              </li>
            ))}
          </ul>
        )}

        <div className="ml-card-actions">
          <Link to={detailsHref} className="btn ml-btn-primary btn-sm">
            View details
          </Link>
          <Link to={detailsHref} className="btn btn-outline-dark btn-sm">
            <i className="bi bi-signpost-split me-1" aria-hidden="true"></i>
            Compare journey
          </Link>
          {actions}
        </div>
      </div>
    </article>
  )
}

export default function RestaurantCardSkeleton() {
  return (
    <article className="ml-restaurant-card h-100" aria-hidden="true">
      <div className="ml-restaurant-media ml-skeleton-block" />
      <div className="ml-restaurant-body">
        <div className="ml-skeleton-line ml-skeleton-line--short" />
        <div className="ml-skeleton-line ml-skeleton-line--title" />
        <div className="ml-skeleton-line" />
        <div className="ml-skeleton-line ml-skeleton-line--medium" />
        <div className="ml-card-actions">
          <div className="ml-skeleton-pill" />
          <div className="ml-skeleton-pill" />
        </div>
      </div>
    </article>
  )
}

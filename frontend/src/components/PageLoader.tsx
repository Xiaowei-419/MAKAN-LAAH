interface PageLoaderProps {
  label?: string
  compact?: boolean
}

export default function PageLoader({ label = 'Loading…', compact = false }: PageLoaderProps) {
  return (
    <div
      className={`ml-page-loader${compact ? ' ml-page-loader--compact' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="spinner-border text-success" aria-hidden="true"></span>
      <span className="ml-page-loader-label">{label}</span>
    </div>
  )
}

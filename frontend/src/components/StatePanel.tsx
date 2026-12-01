import type { ReactNode } from 'react'

type StateTone = 'neutral' | 'info' | 'warning' | 'error' | 'success'

interface StatePanelProps {
  title: string
  icon?: string
  message?: ReactNode
  tone?: StateTone
  actions?: ReactNode
  children?: ReactNode
  compact?: boolean
}

export default function StatePanel({
  title,
  icon = 'bi-info-circle',
  message,
  tone = 'neutral',
  actions,
  children,
  compact = false,
}: StatePanelProps) {
  return (
    <div
      className={`ml-state-panel ml-state-panel--${tone}${compact ? ' ml-state-panel--compact' : ''}`}
      role={tone === 'error' ? 'alert' : undefined}
    >
      <span className="ml-state-icon" aria-hidden="true">
        <i className={`bi ${icon}`}></i>
      </span>
      <h2 className="h5 fw-bold mb-2">{title}</h2>
      {message && <div className="ml-state-message">{message}</div>}
      {children}
      {actions && <div className="ml-state-actions">{actions}</div>}
    </div>
  )
}

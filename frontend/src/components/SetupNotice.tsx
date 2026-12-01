import type { ReactNode } from 'react'
import StatePanel from './StatePanel'

interface SetupNoticeProps {
  title: string
  icon?: string
  children: ReactNode
  actions?: ReactNode
  compact?: boolean
}

/** Consistent "this feature needs configuration/another phase" state. */
export default function SetupNotice({
  title,
  icon = 'bi-plug',
  children,
  actions,
  compact = false,
}: SetupNoticeProps) {
  return (
    <StatePanel
      tone="info"
      icon={icon}
      title={title}
      actions={actions}
      compact={compact}
    >
      <div className="ml-setup-notice">{children}</div>
    </StatePanel>
  )
}

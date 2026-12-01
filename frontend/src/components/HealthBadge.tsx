import { useHealth } from '../hooks/useHealth'

export default function HealthBadge() {
  const { state, retry } = useHealth()

  return (
    <div className="ml-status-card" role="status" aria-live="polite">
      <div className="d-flex align-items-start gap-3">
        <span className={`ml-status-dot ml-status-dot--${state.status}`} aria-hidden="true" />

        <div className="flex-grow-1">
          {state.status === 'checking' && (
            <>
              <h2 className="h6 mb-1">Checking the kitchen…</h2>
              <p className="small mb-0">Contacting the MAKAN LAAH API.</p>
            </>
          )}

          {state.status === 'online' && (
            <>
              <h2 className="h6 mb-1">API connected</h2>
              <p className="small mb-0">
                {state.data.service} · v{state.data.version}
              </p>
            </>
          )}

          {state.status === 'offline' && (
            <>
              <h2 className="h6 mb-1">API offline</h2>
              <p className="small mb-2">
                Start the backend with <code>./mvnw spring-boot:run</code>.
              </p>
              <button type="button" className="btn btn-sm btn-outline-dark" onClick={retry}>
                Retry
              </button>
            </>
          )}
        </div>
      </div>

      {state.status === 'offline' && <p className="visually-hidden">{state.reason}</p>}
    </div>
  )
}

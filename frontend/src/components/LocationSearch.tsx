import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useGeolocation } from '../hooks/useGeolocation'
import { areaToLocation, formatAreaLabel, MALAYSIAN_AREAS } from '../lib/locations'
import type { AreaOption, SelectedLocation } from '../types/location'

interface LocationSearchProps {
  value: SelectedLocation | null
  onChange: (location: SelectedLocation | null) => void
  id?: string
  label?: string
  autoFocus?: boolean
  describedBy?: string
}

const MAX_SUGGESTIONS = 8

/**
 * Combobox for choosing a Malaysian area, plus a browser-geolocation shortcut.
 * Search needs coordinates, so free text that does not match a suggestion is not
 * silently sent anywhere — the user gets a clear hint instead.
 */
export default function LocationSearch({
  value,
  onChange,
  id,
  label = 'Where are you eating?',
  autoFocus = false,
  describedBy,
}: LocationSearchProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const listId = `${inputId}-suggestions`
  const hintId = `${inputId}-hint`

  const [query, setQuery] = useState(value?.label ?? '')
  const [previousValueLabel, setPreviousValueLabel] = useState(value?.label ?? '')
  const [open, setOpen] = useState(false)
  const [highlighted, setHighlighted] = useState(0)

  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const { request, locating, error: geoError } = useGeolocation()

  // Adjust local draft when the parent resets or replaces the selection
  // (for example the "Clear filters" button). React supports setState during
  // render for this documented "derive from previous props" pattern.
  if ((value?.label ?? '') !== previousValueLabel) {
    setPreviousValueLabel(value?.label ?? '')
    setQuery(value?.label ?? '')
  }

  const valueLabel = value?.label.toLowerCase() ?? ''

  const suggestions = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle || needle === valueLabel) {
      return MALAYSIAN_AREAS.slice(0, MAX_SUGGESTIONS)
    }
    return MALAYSIAN_AREAS.filter((area) => {
      const full = formatAreaLabel(area).toLowerCase()
      return (
        full.includes(needle) ||
        area.label.toLowerCase().includes(needle) ||
        area.state.toLowerCase().includes(needle)
      )
    }).slice(0, MAX_SUGGESTIONS)
  }, [query, valueLabel])

  useEffect(() => {
    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('touchstart', handlePointerDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('touchstart', handlePointerDown)
    }
  }, [])

  function selectArea(area: AreaOption) {
    const location = areaToLocation(area)
    setQuery(location.label)
    onChange(location)
    setOpen(false)
    setHighlighted(0)
    inputRef.current?.focus()
  }

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    const next = event.target.value
    setQuery(next)
    setOpen(true)
    setHighlighted(0)
    if (value && next !== value.label) {
      onChange(null)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setHighlighted((index) => Math.min(index + 1, suggestions.length - 1))
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlighted((index) => Math.max(index - 1, 0))
      return
    }
    if (event.key === 'Enter' && open) {
      const area = suggestions[highlighted]
      if (area) {
        event.preventDefault()
        selectArea(area)
      }
      return
    }
    if (event.key === 'Escape') {
      setOpen(false)
      return
    }
    if (event.key === 'Tab') {
      setOpen(false)
    }
  }

  async function handleCurrentLocation() {
    try {
      const coordinates = await request()
      const location: SelectedLocation = {
        ...coordinates,
        label: 'Current location',
        source: 'current',
      }
      setQuery(location.label)
      onChange(location)
      setOpen(false)
    } catch {
      // useGeolocation exposes the friendly error message via `geoError`.
    }
  }

  return (
    <div className="ml-location" ref={containerRef}>
      <label className="form-label ml-field-label" htmlFor={inputId}>
        {label}
      </label>

      <div className="ml-location-input">
        <i className="bi bi-geo-alt ml-location-icon" aria-hidden="true"></i>
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          className="form-control ml-location-field"
          placeholder="Search an area, e.g. Bangsar"
          value={query}
          onChange={handleInputChange}
          onFocus={() => {
            setOpen(true)
            setHighlighted(0)
          }}
          onBlur={() => setOpen(false)}
          onKeyDown={handleKeyDown}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            open && suggestions[highlighted]
              ? `${listId}-${suggestions[highlighted].id}`
              : undefined
          }
          aria-describedby={[hintId, describedBy].filter(Boolean).join(' ') || undefined}
          autoComplete="off"
          autoFocus={autoFocus}
        />

        <button
          type="button"
          className="btn ml-location-button"
          onClick={handleCurrentLocation}
          disabled={locating}
        >
          {locating ? (
            <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
          ) : (
            <i className="bi bi-crosshair" aria-hidden="true"></i>
          )}
          <span>{locating ? 'Locating…' : 'Use my location'}</span>
        </button>
      </div>

      {open && (
        <ul
          className="ml-suggestion-list"
          id={listId}
          role="listbox"
          aria-label="Suggested Malaysian areas"
        >
          {suggestions.map((area, index) => (
            <li
              key={area.id}
              id={`${listId}-${area.id}`}
              role="option"
              aria-selected={index === highlighted}
            >
              <button
                type="button"
                className={`ml-suggestion${index === highlighted ? ' is-active' : ''}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectArea(area)}
                onMouseEnter={() => setHighlighted(index)}
              >
                <span className="ml-suggestion-name">{area.label}</span>
                <span className="ml-suggestion-state">{area.state}</span>
              </button>
            </li>
          ))}

          {suggestions.length === 0 && (
            <li className="ml-suggestion-empty">
              No suggested area matches “{query}”. Try a nearby town, or use my location.
            </li>
          )}
        </ul>
      )}

      <p className="ml-field-hint" id={hintId}>
        {value ? (
          <>
            <i className="bi bi-check-circle-fill me-1 text-success" aria-hidden="true"></i>
            Searching around <strong>{value.label}</strong>.
          </>
        ) : (
          'Pick a suggested area, or use your current location for exact nearby results.'
        )}
      </p>

      {geoError && (
        <div className="alert alert-warning py-2 small mb-0 mt-2" role="alert">
          {geoError}
        </div>
      )}
    </div>
  )
}

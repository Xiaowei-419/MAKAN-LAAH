import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Resets scroll on navigation, or jumps to an in-page anchor when present. */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      try {
        const target = document.querySelector(hash)
        if (target) {
          target.scrollIntoView()
          return
        }
      } catch {
        // Invalid selector in the hash: fall through to the top of the page.
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  return null
}

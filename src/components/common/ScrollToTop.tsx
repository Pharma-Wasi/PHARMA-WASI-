import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function ScrollToTop() {
  const { pathname, search, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1)
      const tryScroll = () => {
        const element = document.getElementById(targetId)
        if (!element) return false
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return true
      }

      if (!tryScroll()) {
        const timerId = window.setTimeout(() => {
          tryScroll()
        }, 80)
        return () => window.clearTimeout(timerId)
      }
      return undefined
    }

    window.scrollTo({ top: 0, behavior: 'auto' })
    return undefined
  }, [pathname, search, hash])

  return null
}

"use client"

import { useEffect } from "react"
import { useLocation } from "react-router-dom"

const ScrollToTop = () => {
  const { pathname } = useLocation()

  useEffect(() => {
    // Force immediate scroll to top on route change
    const scrollToTop = () => {
      window.scrollTo(0, 0)
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0

      // Also handle any custom scroll containers
      const scrollContainers = document.querySelectorAll("[data-scroll-container]")
      scrollContainers.forEach((container) => {
        if (container instanceof HTMLElement) {
          container.scrollTop = 0
        }
      })
    }

    // Execute immediately
    scrollToTop()

    // Also execute after a small delay to ensure DOM is ready
    const timeoutId = setTimeout(scrollToTop, 0)

    // Execute after any potential animations
    const timeoutId2 = setTimeout(scrollToTop, 100)

    return () => {
      clearTimeout(timeoutId)
      clearTimeout(timeoutId2)
    }
  }, [pathname])

  return null
}

export default ScrollToTop

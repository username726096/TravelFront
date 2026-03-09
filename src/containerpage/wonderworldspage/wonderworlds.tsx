"use client"

import { useEffect } from "react"
import { WonderWorld } from "../../components/webpages/wonderworldpage/wonderworldpage"

import "./wonderworlds.css"

export const WonderWorlds = () => {
  // Force scroll to top when this component mounts
  useEffect(() => {
    const forceScrollToTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" })
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0

      // Handle Lenis if it exists
      if (window.lenis) {
        window.lenis.scrollTo(0, { immediate: true })
      }
    }

    forceScrollToTop()

    // Multiple attempts to ensure it works
    const timeouts = [0, 50, 100, 200].map((delay) => setTimeout(forceScrollToTop, delay))

    return () => {
      timeouts.forEach(clearTimeout)
    }
  }, [])

  return (
    <div className="wonderworlds-container">
   
      <section id="wonderworlds1" className="wonderworlds-section">
      <WonderWorld />
      </section>
    </div>
  )
}

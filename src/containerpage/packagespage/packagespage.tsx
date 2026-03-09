"use client"

import { useEffect } from "react"
import { PackagesPage } from "../../components/webpages/packagespage/packagepage"
import "./packagepage.css"

export const Packages = () => {
  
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
    <div className="packages-container">
      <section id="packages1" className="packages-section">
        <PackagesPage />
      </section>
    </div>
  )
}

"use client"

import { useEffect } from "react"
import { Navbar } from "../../components/sectionpage/navigationpage/navbar"
import { TourHero } from "../../components/webpages/tour/tourpage"
import { TourContentSection } from "../../components/webpages/tour/tourcontentpage/tourcontent"
import { TourStorySection } from "../../components/webpages/tour/tourarticlepage/tourarticle"
import { ScrollMenu } from "../../components/scrollmenu/menu"
import { Footer } from "../../components/sectionpage/footer/footer"
import { Whatsapp } from "../../components/whatsapp/whatapps"
import "./tourpage.css"

export const Tour = () => {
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
    <div className="Tour-container">
      <Navbar />
      <section id="Tour1" className="Tour-section">
        <TourHero />
      </section>
      <section id="Tour2" className="Tour-section">
        <TourContentSection />
      </section>
      <section id="Tour3" className="Tour-section">
        <TourStorySection />
      </section>
      <section id="Tour4" className="Tour-section">
        <ScrollMenu />
      </section>
       <section id="Tour5" className="Tour-section">
        <Whatsapp />
      </section>
      <Footer />
    </div>
  )
}

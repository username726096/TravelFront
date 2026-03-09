"use client"

import { useEffect } from "react"
import { Navbar } from "../../components/sectionpage/navigationpage/navbar"
import { DestinationPage } from "../../components/webpages/destinationspage/destinationpage"
import { ScrollMenu } from "../../components/scrollmenu/menu"
import { Footer } from "../../components/sectionpage/footer/footer"
import {Whatsapp} from "../../components/whatsapp/whatapps"
import "./destinationspage.css"

export const Destination = () => {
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
    <div className="destination-container">
      <Navbar />
      <section id="destination1" className="destination-section">
        <DestinationPage />
      </section>
      <section id="destination2" className="destination-section">
        <ScrollMenu />
      </section>
        <section id="wander-words" className="homepage-section">
        <Whatsapp />
      </section>
      
      <Footer />
    </div>
  )
}

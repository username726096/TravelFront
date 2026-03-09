"use client"

import { useEffect } from "react"
import { Navbar } from "../../components/sectionpage/navigationpage/navbar"
import { BikingHero } from "../../components/webpages/mountainbiking/bikingpage"
import { BikingContentSection } from "../../components/webpages/mountainbiking/bikingcontentpage/bikingcontent"
import { BikingStorySection } from "../../components/webpages/mountainbiking/bikingarticlecontextpage/bikingarticle"
import { ScrollMenu } from "../../components/scrollmenu/menu"
import { Footer } from "../../components/sectionpage/footer/footer"
import { Whatsapp } from "../../components/whatsapp/whatapps"
import "./mtbikingpage.css"

export const Biking = () => {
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
    <div className="Biking-container">
      <Navbar />
      <section id="Biking1" className="Biking-section">
        <BikingHero />
      </section>
      <section id="Biking2" className="Biking-section">
        <BikingContentSection />
      </section>
      <section id="Biking3" className="Biking-section">
        <BikingStorySection />
      </section>
      <section id="Biking4" className="Biking-section">
        <ScrollMenu />
      </section>
       <section id="Biking5" className="Biking-section">
        <Whatsapp />
      </section>
      <Footer />
    </div>
  )
}

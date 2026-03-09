"use client"

import { useEffect } from "react"
import { Navbar } from "../../components/sectionpage/navigationpage/navbar"
import { CulineryHero } from "../../components/webpages/culinery/culinerypage"
import { CulineryContentSection } from "../../components/webpages/culinery/culinerycontent/culinerycontent"
import { CulineryStorySection } from "../../components/webpages/culinery/culineryarticle/culineryarticle"
import { ScrollMenu } from "../../components/scrollmenu/menu"
import { Footer } from "../../components/sectionpage/footer/footer"
import { Whatsapp } from "../../components/whatsapp/whatapps"
import "./culinerypage.css"

export const Culinery = () => {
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
    <div className="Culinery-container">
      <Navbar />
      <section id="Culinery1" className="Culinery-section">
        <CulineryHero />
      </section>
      <section id="Culinery2" className="Culinery-section">
        <CulineryContentSection />
      </section>
      <section id="Culinery3" className="Culinery-section">
        <CulineryStorySection />
      </section>
      <section id="Culinery4" className="Culinery-section">
        <ScrollMenu />
      </section>
       <section id="Culinery5" className="Culinery-section">
        <Whatsapp />
      </section>
      <Footer />
    </div>
  )
}

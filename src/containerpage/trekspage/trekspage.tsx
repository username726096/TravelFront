"use client"

import { useEffect } from "react"
import { Navbar } from "../../components/sectionpage/navigationpage/navbar"
import { TreklHero } from "../../components/webpages/trekpage/trekpage"
import { ArticleContentSection } from "../../components/webpages/trekpage/contextpage/contextpage"
import { TrekStorySection } from "../../components/webpages/trekpage/articlecontextpage/articlecontext"
import { ScrollMenu } from "../../components/scrollmenu/menu"
import { Footer } from "../../components/sectionpage/footer/footer"
import { Whatsapp } from "../../components/whatsapp/whatapps"
import "./treakspage.css"

export const TrekPages = () => {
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
    <div className="Trekpages-container">
      <Navbar />
      <section id="Trekpages1" className="Trekpages-section">
        <TreklHero />
      </section>
      <section id="Trekpages2" className="Trekpages-section">
        <ArticleContentSection />
      </section>
      <section id="Trekpages3" className="Trekpages-section">
        <TrekStorySection />
      </section>
      <section id="Trekpages4" className="Trekpages-section">
        <ScrollMenu />
      </section>
       <section id="Trekpages5" className="Trekpages-section">
        <Whatsapp />
      </section>
      <Footer />
    </div>
  )
}

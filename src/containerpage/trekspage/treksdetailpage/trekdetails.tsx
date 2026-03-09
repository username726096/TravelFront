"use client"

import { useEffect } from "react"
import { Navbar } from "../../../components/sectionpage/navigationpage/navbar"
import { TreklDetail } from "../../../components/webpages/trekpage/trekdetailpage/trekdetail/trekdetail"
import { TrekPackage } from "../../../components/webpages/trekpage/trekdetailpage/relatedpackagepage/trekpackage"
import { ScrollMenu } from "../../../components/scrollmenu/menu"
import { Whatsapp } from "../../../components/whatsapp/whatapps"
import { Footer } from "../../../components/sectionpage/footer/footer"
import "./trekdetails.css"

export const TrekDetails = () => {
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
    <div className="trekdetails-container">
      <Navbar />
      <section id="trekdetails1" className="trekdetails-section">
        <TreklDetail />
      </section>
      <section id="trekdetails2" className="trekdetails-section">
        <TrekPackage />
        
      </section>
      <section id="trekdetails3" className="trekdetails-section">
        <ScrollMenu />
           </section>
      <section id="trekdetails4" className="trekdetails-section">
        <Whatsapp />
        
      </section>
      <Footer />
    </div>
  )
}

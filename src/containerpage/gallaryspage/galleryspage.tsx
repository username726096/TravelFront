"use client"

import { useEffect } from "react"
import { GalleryHero } from "../../components/webpages/gallerypage/galleryhero/galleryhero"
import { MasonryGallery } from "../../components/webpages/gallerypage/gallery/gallery"

import "./galleryspage.css"

export const Gallery = () => {
  useEffect(() => {
    // Only reset if navigating into this page (not during modal/lenis animations)
    const scrollToTop = () => {
      if (window.lenis) {
        window.lenis.scrollTo(0, { immediate: true }) // ✅ works with Lenis
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior })
      }
    }

    // Run once on mount
    scrollToTop()
  }, [])

  return (
    <div className="gallerys-container">

      <section id="gallerys1" className="gallerys-section">
        <GalleryHero />
      </section>

      <section id="gallerys2" className="gallerys-section">
        <MasonryGallery />
      </section>


    </div>
  )
}

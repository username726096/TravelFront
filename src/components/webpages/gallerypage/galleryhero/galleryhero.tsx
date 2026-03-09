"use client"
import { useState, useEffect, useRef } from "react"
import "./galleryhero.css"
import frame from "../../../../assets/image/GallaryPage/galleryhero.png"
import { useAppSelector } from "../../../../Query/Store/Store"
import { ImageURL } from "../../../../Query/Url/baseURL"
import { GalleryForm } from "../../../../Admin/Modals/Gallery/GalleryModal"

export const GalleryHero = () => {
  const [isVisible, setIsVisible] = useState(false)
  const [showAddImageModal, setShowAddImageModal] = useState(false)
  const [showAddVideoModal, setShowAddVideoModal] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)

  const Data = useAppSelector((state) => state.sections)
  const GalleryData = Data?.sections?.find((x) => x.name === "Gallery")

  const heroSrc = GalleryData?.imageUrl
    ? `${ImageURL}/${GalleryData?.imageUrl}`
    : frame

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true) },
      { threshold: 0.2 }
    )
    if (heroRef.current) observer.observe(heroRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <section
        className={`GH1-hero-section ${isVisible ? "GH1-visible" : ""}`}
        ref={heroRef}
        style={{ position: "relative" }}
      >

        <div className="GH1-hero-image-wrapper">
          <div className="GH1-hero-image-container">
            <img src={heroSrc} alt="Gallery hero" className="GH1-hero-image" />
            <div className="GH1-hero-overlay"></div>
          </div>
        </div>

        <div className="GH1-tour-details">
          <div className="GH1-tour-info">
            <h2 className="GH1-tour-title">{GalleryData?.text ?? "Lorem"}</h2>
          </div>
        </div>
      </section>

      {showAddImageModal && (
        <GalleryForm
          onClose={() => setShowAddImageModal(false)}
        />
      )}

      {showAddVideoModal && (
        <GalleryForm
          onClose={() => setShowAddVideoModal(false)}
        />
      )}
    </>
  )
}
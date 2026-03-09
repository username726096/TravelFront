"use client"
import type React from "react"
import { useState, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "./limitededition.css"
import type { PackageResponse } from "../../../Query/Slice/Package/PackageSlice"

import mustang from "../../../assets/image/mustang.png"
import janakpur from "../../../assets/image/janakpur.png"
import ktmvalley from "../../../assets/image/ktmvalley.png"
import everest from "../../../assets/image/mountaintop.png"
import annapurna from "../../../assets/image/annapurna.jpg"
import begnas from "../../../assets/image/begnastal.jpg"
import rightarrow from "../../../assets/icon/blackrightarrow.png"
import leftarrow from "../../../assets/icon/blackleftarrow.png"
import { useAppSelector } from "../../../Query/Store/Store"
import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton"
import { SectionForm } from "../../../Admin/Modals/Section/SectionModal"
import { ImageURL } from "../../../Query/Url/baseURL"

const fallbackImages = [mustang, janakpur, ktmvalley, everest, annapurna, begnas]

interface LimitedEditionsProps {
  packages: PackageResponse[]
}

export const LimitedEditions: React.FC<LimitedEditionsProps> = ({ packages }) => {
  const navigate = useNavigate()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [itemsPerView, setItemsPerView] = useState(3)
  const [showEditModal, setShowEditModal] = useState(false)
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)
  const sectionRef = useRef<HTMLElement>(null)

  const Data = useAppSelector((state) => state.sections)
  const limitedData = Data?.sections?.find((x) => x.name === "LimitedEditions")

  const isEmpty = packages.length === 0

  useEffect(() => {
    const updateItemsPerView = () => {
      const width = window.innerWidth
      if (width <= 480) setItemsPerView(1)
      else if (width <= 765) setItemsPerView(1)
      else if (width <= 1024) setItemsPerView(2)
      else setItemsPerView(3)
    }
    updateItemsPerView()
    window.addEventListener("resize", updateItemsPerView)
    return () => window.removeEventListener("resize", updateItemsPerView)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true) },
      { threshold: 0.3 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (isEmpty) return
    const interval = setInterval(() => {
      if (!isTransitioning) goToNext()
    }, 3000)
    return () => clearInterval(interval)
  }, [isTransitioning, itemsPerView, packages.length])

  const preventDragHandler = (e: React.DragEvent<HTMLImageElement>) => e.preventDefault()

  const goToPrevious = () => {
    if (isTransitioning || isEmpty) return
    setIsTransitioning(true)
    setCurrentIndex((prev) => (prev === 0 ? Math.max(0, packages.length - itemsPerView) : prev - 1))
    setTimeout(() => setIsTransitioning(false), 500)
  }

  const goToNext = () => {
    if (isTransitioning || isEmpty) return
    setIsTransitioning(true)
    setCurrentIndex((prev) => (prev >= packages.length - itemsPerView ? 0 : prev + 1))
    setTimeout(() => setIsTransitioning(false), 500)
  }

  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.targetTouches[0].clientX }
  const handleTouchMove = (e: React.TouchEvent) => { touchEndX.current = e.targetTouches[0].clientX }
  const handleTouchEnd = () => {
    const distance = touchStartX.current - touchEndX.current
    if (distance > 50) goToNext()
    else if (distance < -50) goToPrevious()
  }
  const handleMouseDown = (e: React.MouseEvent) => { touchStartX.current = e.clientX }
  const handleMouseMove = (e: React.MouseEvent) => { if (touchStartX.current === 0) return; touchEndX.current = e.clientX }
  const handleMouseUp = () => {
    const distance = touchStartX.current - touchEndX.current
    if (distance > 50) goToNext()
    else if (distance < -50) goToPrevious()
    touchStartX.current = 0
    touchEndX.current = 0
  }

  const handleDiscoverMoreClick = () => navigate("/packages?filter=Limited%20Editions")
  const handlePackageClick = (packageId: number) => navigate(`/packages/${packageId}`)

  const getImageUrl = (featureImage: string, index: number) =>
    featureImage ? featureImage : fallbackImages[index % fallbackImages.length]

  return (
    <>
      <section ref={sectionRef} className={`L-limited-editions ${isVisible ? "L-visible" : ""}`}>
        <div className="L-admin-controls">
          {limitedData && (
            <UpdateButton onClick={() => setShowEditModal(true)} />
          )}
        </div>

        <div className="L-container">
          <div className="L-content">
            <div className="L-text-content">
              <h2 className="L-title">{limitedData?.text || "Limited Editions"}</h2>
              <p className="L-description">
                {limitedData?.altText || "Discover our exclusive limited edition tours"}
              </p>
              <div className="L-button-container">
                <button className="L-discover-btn" onClick={handleDiscoverMoreClick}>
                  DISCOVER MORE
                </button>
                {!isEmpty && (
                  <div className="L-navigation">
                    <img
                      src={leftarrow || "/placeholder.svg"}
                      alt="Previous"
                      className="L-nav-arrow L-nav-left"
                      onClick={goToPrevious}
                    />
                    <img
                      src={rightarrow || "/placeholder.svg"}
                      alt="Next"
                      className="L-nav-arrow L-nav-right"
                      onClick={goToNext}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="L-slider-section">
              <div
                className="L-cards-container"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              >
                <div
                  className="L-cards-wrapper"
                  style={{
                    transform: isEmpty ? "none" : `translateX(-${currentIndex * (100 / itemsPerView)}%)`,
                  }}
                >
                  {isEmpty ? (
                    // Fallback card — no onClick, centered message
                    <div
                      className="L-tour-card"
                      style={{ minWidth: "100%", cursor: "default", pointerEvents: "none" }}
                    >
                      <div
                        className="L-card-content"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: "4rem 2rem",
                        }}
                      >
                        <p style={{ textAlign: "center", color: "#888", fontSize: "1.1rem", fontWeight: 500 }}>
                          No Current Limited Editions
                        </p>
                      </div>
                    </div>
                  ) : (
                    packages.map((pkg, index) => (
                      <div
                        key={pkg.id}
                        className={`L-tour-card L-card-${index}`}
                        onClick={() => handlePackageClick(pkg.id)}
                        style={{ cursor: "pointer" }}
                      >
                        <div className="L-card-image">
                          <div className="L-image-wrapper">
                            <img
                              src={getImageUrl(`${ImageURL}/${pkg.featureImage}`, index)}
                              alt={pkg.name}
                              draggable={false}
                              onDragStart={preventDragHandler}
                            />
                          </div>
                        </div>
                        <div className="L-card-content">
                          <h3 className="L-card-title">{pkg.name}</h3>
                          <div className="L-card-pricing">
                            <span className="L-current-price">${pkg.discount || pkg.price}</span>
                            {pkg.discount && pkg.discount < pkg.price && (
                              <span className="L-original-price">${pkg.price}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="L-button-container-mobile">
            <button className="L-discover-btn" onClick={handleDiscoverMoreClick}>
              DISCOVER MORE
            </button>
          </div>
        </div>
      </section>

      {showEditModal && limitedData && (
        <SectionForm
          item={limitedData}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </>
  )
}
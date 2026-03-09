"use client"
import type React from "react"
import { useState, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "./safaricontext.css"

import rightarrow from "../../../../assets/icon/blackrightarrow.png"
import leftarrow from "../../../../assets/icon/blackleftarrow.png"
import type { PackageResponse } from "../../../../Query/Slice/Package/PackageSlice"

interface SafariStorySectionProps {
  packages:PackageResponse[]
}
export const SafariStorySection = ({
  packages,
}: SafariStorySectionProps) => {
  const navigate = useNavigate()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [itemsPerView, setItemsPerView] = useState(4)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const touchStartX = useRef<number | null>(null)
  const touchEndX = useRef<number | null>(null)

  const totalItems = packages.length

  // --- Update itemsPerView based on screen width ---
  useEffect(() => {
    const updateItemsPerView = () => {
      const width = window.innerWidth
      if (width <= 480) setItemsPerView(1)
      else if (width <= 768) setItemsPerView(2)
      else if (width <= 1024) setItemsPerView(3)
      else setItemsPerView(4)

      setTimeout(() => {
        const maxIndex = totalItems - itemsPerView
        setCurrentIndex((prev) => Math.min(prev, maxIndex))
        scrollToIndex(Math.min(currentIndex, maxIndex))
      }, 50)
    }

    updateItemsPerView()
    window.addEventListener("resize", updateItemsPerView)
    return () => window.removeEventListener("resize", updateItemsPerView)
  }, [currentIndex, itemsPerView])

  // --- Intersection observer for animation ---
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setIsVisible(true)
    }, { threshold: 0.3 })

    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  // --- Scroll to exact index ---
  const scrollToIndex = (index: number) => {
    if (!wrapperRef.current) return
    const container = wrapperRef.current
    const card = container.querySelector(".SAA-tour-card") as HTMLElement
    if (!card) return

    const gap = parseFloat(getComputedStyle(container).gap || "0")
    const cardWidth = card.offsetWidth
    const scrollX = index * (cardWidth + gap)

    setIsTransitioning(true)
    container.style.transform = `translateX(-${scrollX}px)`
    setTimeout(() => setIsTransitioning(false), 500)
  }

  // --- Navigation ---
  const goToPrevious = () => {
    if (isTransitioning) return
    const maxIndex = totalItems - itemsPerView
    const newIndex = currentIndex - 1 < 0 ? maxIndex : currentIndex - 1
    setCurrentIndex(newIndex)
    scrollToIndex(newIndex)
  }

  const goToNext = () => {
    if (isTransitioning) return
    const maxIndex = totalItems - itemsPerView
    const newIndex = currentIndex + 1 > maxIndex ? 0 : currentIndex + 1
    setCurrentIndex(newIndex)
    scrollToIndex(newIndex)
  }

  // --- Auto slide ---
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isTransitioning) goToNext()
    }, 4000)
    return () => clearInterval(interval)
  }, [isTransitioning, itemsPerView])

  // --- Drag/Swipe handlers ---
  const preventDragHandler = (e: React.DragEvent<HTMLImageElement>) => e.preventDefault()

  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX }
  const handleTouchMove = (e: React.TouchEvent) => { touchEndX.current = e.touches[0].clientX }
  const handleTouchEnd = () => {
    if (touchStartX.current !== null && touchEndX.current !== null) {
      const diff = touchStartX.current - touchEndX.current
      if (Math.abs(diff) > 50) diff > 0 ? goToNext() : goToPrevious()
    }
    touchStartX.current = null
    touchEndX.current = null
  }

  const handleMouseDown = (e: React.MouseEvent) => { touchStartX.current = e.clientX }
  const handleMouseMove = (e: React.MouseEvent) => { if (touchStartX.current !== null) touchEndX.current = e.clientX }
  const handleMouseUp = () => {
    if (touchStartX.current !== null && touchEndX.current !== null) {
      const diff = touchStartX.current - touchEndX.current
      if (Math.abs(diff) > 50) diff > 0 ? goToNext() : goToPrevious()
    }
    touchStartX.current = null
    touchEndX.current = null
  }

  const handleDiscoverMoreClick = () => navigate("/packages?filter=Similar%20Tours")

  return (
    <section ref={sectionRef} className={`SAA-similar-others ${isVisible ? "SAA-visible" : ""}`}>
      <div className="SAA-container">
        <div className="SAA-header"><h2 className="SAA-title">Begin Your Safary Story</h2></div>

        <div className="SAA-slider-section">
          <div
            className="SAA-cards-container"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <div className="SAA-cards-wrapper" ref={wrapperRef}>
              {packages.map((tour, index) => (
                <div key={tour.id} className={`SAA-tour-card SAA-card-${index}`}>
                  <div className="SAA-card-image">
                    <div className="SAA-image-wrapper">
                      <img src={tour.featureImage || "/placeholder.svg"} alt={tour.name} draggable={false} onDragStart={preventDragHandler} />
                    </div>
                  </div>
                  <div className="SAA-card-content">
                    <h3 className="SAA-card-title">{tour.name} {tour.duration_details}</h3>
                    <p className="SAA-card-subtitle">{tour.duration_details_with_location}</p>
                    <div className="SAA-card-footer">
                      <span className="SAA-price">{tour.price}</span>
                      <span className="SAA-duration">{tour.duration}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="SAA-controls-container">
          <img src={leftarrow || "/placeholder.svg"} alt="Previous" className="SAA-nav-arrow SAA-nav-left" onClick={goToPrevious} />
          <button className="SAA-discover-btn" onClick={handleDiscoverMoreClick}>DISCOVER MORE</button>
          <img src={rightarrow || "/placeholder.svg"} alt="Next" className="SAA-nav-arrow SAA-nav-right" onClick={goToNext} />
        </div>
      </div>
    </section>
  )
}

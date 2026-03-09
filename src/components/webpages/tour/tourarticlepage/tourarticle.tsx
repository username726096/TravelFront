"use client"
import type React from "react"
import { useState, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "./tourarticle.css"
import mustang from "../../../../assets/image/mustang.png"
import janakpur from "../../../../assets/image/janakpur.png"
import ktmvalley from "../../../../assets/image/ktmvalley.png"
import everest from "../../../../assets/image/mountaintop.png"
import annapurna from "../../../../assets/image/annapurna.jpg"
import begnas from "../../../../assets/image/begnastal.jpg"
import rightarrow from "../../../../assets/icon/blackrightarrow.png"
import leftarrow from "../../../../assets/icon/blackleftarrow.png"

const tourPackages = [
  { id: 1, title: "Thailand Tour (4N/5D)", subtitle: "[2N Pattaya + 2N Bangkok]", price: "$400", duration: "5 Days", image: mustang },
  { id: 2, title: "Thailand Tour (4N/5D)", subtitle: "[2N Pattaya + 2N Bangkok]", price: "$400", duration: "5 Days", image: janakpur },
  { id: 3, title: "Thailand Tour (4N/5D)", subtitle: "[2N Pattaya + 2N Bangkok]", price: "$400", duration: "5 Days", image: ktmvalley },
  { id: 4, title: "Thailand Tour (4N/5D)", subtitle: "[2N Pattaya + 2N Bangkok]", price: "$400", duration: "5 Days", image: everest },
  { id: 5, title: "Thailand Tour (4N/5D)", subtitle: "[2N Pattaya + 2N Bangkok]", price: "$400", duration: "5 Days", image: annapurna },
  { id: 6, title: "Thailand Tour (4N/5D)", subtitle: "[2N Pattaya + 2N Bangkok]", price: "$400", duration: "5 Days", image: begnas },
]

export const TourStorySection = () => {
  const navigate = useNavigate()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [itemsPerView, setItemsPerView] = useState(4)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const touchStartX = useRef<number | null>(null)
  const touchEndX = useRef<number | null>(null)

  const totalItems = tourPackages.length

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
    const card = container.querySelector(".TAA-tour-card") as HTMLElement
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
    <section ref={sectionRef} className={`TAA-similar-others ${isVisible ? "TAA-visible" : ""}`}>
      <div className="TAA-container">
        <div className="TAA-header"><h2 className="TAA-title">Begin Your Tour Story</h2></div>

        <div className="TAA-slider-section">
          <div
            className="TAA-cards-container"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <div className="TAA-cards-wrapper" ref={wrapperRef}>
              {tourPackages.map((tour, index) => (
                <div key={tour.id} className={`TAA-tour-card TAA-card-${index}`}>
                  <div className="TAA-card-image">
                    <div className="TAA-image-wrapper">
                      <img src={tour.image || "/placeholder.svg"} alt={tour.title} draggable={false} onDragStart={preventDragHandler} />
                    </div>
                  </div>
                  <div className="TAA-card-content">
                    <h3 className="TAA-card-title">{tour.title}</h3>
                    <p className="TAA-card-subtitle">{tour.subtitle}</p>
                    <div className="TAA-card-footer">
                      <span className="TAA-price">{tour.price}</span>
                      <span className="TAA-duration">{tour.duration}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="TAA-controls-container">
          <img src={leftarrow || "/placeholder.svg"} alt="Previous" className="TAA-nav-arrow TAA-nav-left" onClick={goToPrevious} />
          <button className="TAA-discover-btn" onClick={handleDiscoverMoreClick}>DISCOVER MORE</button>
          <img src={rightarrow || "/placeholder.svg"} alt="Next" className="TAA-nav-arrow TAA-nav-right" onClick={goToNext} />
        </div>
      </div>
    </section>
  )
}

"use client"
import type React from "react"
import { useRef, useEffect, useState, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import "./culineryarticle.css"
import wander1 from "../../../../assets/image/wonderwordsSection/wanderwords.png"
import wander2 from "../../../../assets/image/wonderwordsSection/wanderwords2.png"
import wander3 from "../../../../assets/image/wonderwordsSection/wanderwords3.png"
import nepal from "../../../../assets/image/destination/nepal.jpg"
import norway from "../../../../assets/image/destination/norway.jpg"
import tibbet from "../../../../assets/image/destination/tibbet.jpg"
import leftarrow from "../../../../assets/icon/blackleftarrow.png"
import rightarrow from "../../../../assets/icon/blackrightarrow.png"

interface TrekStoryPackage {
  id: number
  image: string
  title: string
  location: string
  price: string
  duration: string
  alt: string
}

const trekStoryPackages: TrekStoryPackage[] = [
  { id: 1, image: wander1, title: "Thailand Tour (4N/5D)", location: "[2N Pattaya + 2N Bangkok]", price: "$400", duration: "5 Days", alt: "Person trekking up a rocky mountain path" },
  { id: 2, image: wander2, title: "Thailand Tour (4N/5D)", location: "[2N Pattaya + 2N Bangkok]", price: "$400", duration: "5 Days", alt: "Group of trekkers on a mountain trail" },
  { id: 3, image: wander3, title: "Thailand Tour (4N/5D)", location: "[2N Pattaya + 2N Bangkok]", price: "$400", duration: "5 Days", alt: "Group of people standing on a mountain ridge" },
  { id: 4, image: wander1, title: "Thailand Tour (4N/5D)", location: "[2N Pattaya + 2N Bangkok]", price: "$400", duration: "5 Days", alt: "Trekkers on a rocky misty mountain path" },
  { id: 5, image: nepal, title: "Nepal Trek (7N/8D)", location: "[Kathmandu + Pokhara]", price: "$750", duration: "8 Days", alt: "Scenic view of Nepal mountains" },
  { id: 6, image: tibbet, title: "Bhutan Cultural Journey (6N/7D)", location: "[Paro + Thimphu]", price: "$900", duration: "7 Days", alt: "Cultural site in Bhutan" },
  { id: 7, image: norway, title: "Norway Fjords (5N/6D)", location: "[Oslo + Bergen]", price: "$1100", duration: "6 Days", alt: "Fjords in Norway" },
  { id: 8, image: nepal, title: "Norway Fjords (5N/6D)", location: "[Oslo + Bergen]", price: "$1100", duration: "6 Days", alt: "Fjords in Norway" },
]

export const CulineryStorySection = () => {
  
  const navigate = useNavigate()
  const sectionRef = useRef<HTMLElement>(null)
  const carouselWrapperRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [itemsPerView, setItemsPerView] = useState(4)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const touchEndX = useRef<number | null>(null)
  const totalItems = trekStoryPackages.length

  const maxIndex = useMemo(() => Math.max(0, totalItems - itemsPerView), [totalItems, itemsPerView])

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true)
      },
      { threshold: 0.3 },
    )
    const section = sectionRef.current
    if (section) observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth
      if (width <= 768) setItemsPerView(1)
      else if (width <= 1024) setItemsPerView(2)
      else if (width <= 1400) setItemsPerView(3)
      else setItemsPerView(4)
    }
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  // Reset index when itemsPerView changes
  useEffect(() => {
    const clampedIndex = Math.min(currentIndex, maxIndex)
    if (clampedIndex !== currentIndex) {
      setCurrentIndex(clampedIndex)
    }
  }, [maxIndex, currentIndex])

  // Apply transform whenever currentIndex changes
  useEffect(() => {
    scrollToIndex(currentIndex)
  }, [currentIndex, itemsPerView])

  const scrollToIndex = (index: number) => {
    if (!carouselWrapperRef.current) return
    const container = carouselWrapperRef.current
    const parentContainer = container.parentElement
    if (!parentContainer) return

    const card = container.querySelector(".CAA-article-card") as HTMLElement
    if (!card) return

    const gap = Number.parseFloat(getComputedStyle(container).gap || "0")
    const cardWidth = card.offsetWidth

    const totalContentWidth = totalItems * cardWidth + (totalItems - 1) * gap
    const visibleContainerWidth = parentContainer.offsetWidth

    let targetScrollX = 0
    if (totalContentWidth > visibleContainerWidth) {
      const standardScroll = index * (cardWidth + gap)
      const maxScroll = totalContentWidth - visibleContainerWidth
      targetScrollX = Math.min(standardScroll, maxScroll)
    }

    container.style.transform = `translateX(-${targetScrollX}px)`
  }

  const handlePrev = () => {
    if (isTransitioning) return
    setIsTransitioning(true)
    const newIndex = currentIndex - 1
    setCurrentIndex(newIndex < 0 ? maxIndex : newIndex)
    setTimeout(() => setIsTransitioning(false), 500)
  }

  const handleNext = () => {
    if (isTransitioning) return
    setIsTransitioning(true)
    const newIndex = currentIndex + 1
    setCurrentIndex(newIndex > maxIndex ? 0 : newIndex)
    setTimeout(() => setIsTransitioning(false), 500)
  }

  const preventDragHandler = (e: React.DragEvent<HTMLImageElement>) => e.preventDefault()
  
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }
  
  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX
  }
  
  const handleTouchEnd = () => {
    if (touchStartX.current !== null && touchEndX.current !== null) {
      const diff = touchStartX.current - touchEndX.current
      if (Math.abs(diff) > 50) {
        if (diff > 0) handleNext()
        else handlePrev()
      }
    }
    touchStartX.current = null
    touchEndX.current = null
  }

  const handleDiscoverMoreClick = () => {
    navigate("/trek-details")
  }

  return (
    <section ref={sectionRef} className={`CAA-trek-story ${isVisible ? "CAA-visible" : ""}`}>
      <div className="CAA-container">
        {/* Header */}
        <div className="CAA-header">
          <h2 className="CAA-title">Begin Your Tour Journey</h2>
        </div>

        {/* Carousel Section */}
        <div className="CAA-carousel-section">
          <div className="CAA-carousel-container">
            <div
              className="CAA-carousel-wrapper"
              ref={carouselWrapperRef}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              style={{ transition: 'transform 0.5s ease-in-out' }}
            >
              {trekStoryPackages.map((pkg, index) => (
                <div
                  key={pkg.id}
                  className={`CAA-article-card CAA-card-${index} CAA-clickable`}
                  onClick={() => navigate(`/trek-details`)}
                >
                  <div className="CAA-image-container">
                    <div className="CAA-image-wrapper">
                      <img
                        src={pkg.image || "/placeholder.svg"}
                        alt={pkg.alt}
                        draggable={false}
                        onDragStart={preventDragHandler}
                      />
                    </div>
                  </div>
                  <div className="CAA-card-content">
                    <h3 className="CAA-article-title">{pkg.title}</h3>
                    <p className="CAA-card-location">{pkg.location}</p>
                    <div className="CAA-card-details">
                      <span className="CAA-card-price">{pkg.price}</span>
                      <span className="CAA-card-duration">{pkg.duration}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Navigation Section */}
        <div className="CAA-navigation-section">
          <img
            src={leftarrow || "/placeholder.svg"}
            alt="Previous"
            className="CAA-nav-arrow CAA-nav-left"
            onClick={handlePrev}
            aria-label="Previous articles"
          />
          <button className="CAA-discover-btn" onClick={handleDiscoverMoreClick}>
            DISCOVER MORE
          </button>
          <img
            src={rightarrow || "/placeholder.svg"}
            alt="Next"
            className="CAA-nav-arrow CAA-nav-right"
            onClick={handleNext}
            aria-label="Next articles"
          />
        </div>
      </div>
    </section>
  )
}
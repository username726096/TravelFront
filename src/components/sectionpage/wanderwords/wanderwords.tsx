import type React from "react"
import { useRef, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import "./wanderwords.css"

import leftarrow from "../../../assets/icon/blackleftarrow.png"
import rightarrow from "../../../assets/icon/blackrightarrow.png"
import calender from "../../../assets/image/wonderwordsSection/callenderWW.png"
import user from "../../../assets/image/wonderwordsSection/userWW.png"
import type { BlogResponse } from "../../../Query/Slice/Blog/Blogs/BlogSlice"
import { useAppSelector } from "../../../Query/Store/Store"
import { ImageURL } from "../../../Query/Url/baseURL"
import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton"
import { SectionForm } from "../../../Admin/Modals/Section/SectionModal"

interface WanderWordProp {
  Blogs: BlogResponse[];
}

export const WanderWords: React.FC<WanderWordProp> = ({ Blogs }) => {
  const navigate = useNavigate()

  const sectionRef = useRef<HTMLElement>(null)
  const carouselWrapperRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [itemsPerView, setItemsPerView] = useState(3)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)

  const touchStartX = useRef<number | null>(null)
  const touchEndX = useRef<number | null>(null)

  const totalItems = Blogs.length
  const maxIndex = totalItems - itemsPerView

  const Data = useAppSelector((state) => state.sections)
  const GalleryData = Data?.sections?.find((x) => x.name === "WanderWords")

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true)
      },
      { threshold: 0.3 }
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
      else setItemsPerView(3)

      setTimeout(() => {
        const newMaxIndex = totalItems - itemsPerView
        const clampedIndex = Math.min(currentIndex, newMaxIndex)
        setCurrentIndex(clampedIndex)
        scrollToIndex(clampedIndex)
      }, 100)
    }

    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [currentIndex, itemsPerView])

  const scrollToIndex = (index: number) => {
    if (!carouselWrapperRef.current) return
    const container = carouselWrapperRef.current
    const card = container.querySelector(".WW-article-card") as HTMLElement
    if (!card) return

    const gap = parseFloat(getComputedStyle(container).gap || "0")
    const cardWidth = card.offsetWidth
    const scrollX = index * (cardWidth + gap)

    setIsTransitioning(true)
    container.style.transform = `translateX(-${scrollX}px)`
    setTimeout(() => setIsTransitioning(false), 500)
  }

  const handlePrev = () => {
    if (isTransitioning) return
    const newIndex = currentIndex - 1
    if (newIndex < 0) {
      setCurrentIndex(maxIndex)
      scrollToIndex(maxIndex)
    } else {
      setCurrentIndex(newIndex)
      scrollToIndex(newIndex)
    }
  }

  const handleNext = () => {
    if (isTransitioning) return
    const newIndex = currentIndex + 1
    if (newIndex > maxIndex) {
      setCurrentIndex(0)
      scrollToIndex(0)
    } else {
      setCurrentIndex(newIndex)
      scrollToIndex(newIndex)
    }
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

  const handleDiscoverMoreClick = () => navigate("/blog")

  return (
    <>
      <section ref={sectionRef} className={`WW-wanderwords ${isVisible ? "WW-visible" : ""}`}>

        {/* Admin Controls */}
        <div className="L-admin-controls">
          {GalleryData && (
            <UpdateButton onClick={() => setShowEditModal(true)} />
          )}
        </div>

        <div className="WW-container">
          <div className="WW-header">
            <h2 className="WW-title">{GalleryData?.text ?? "No Text"}</h2>
            <p className="WW-description">{GalleryData?.altText ?? "No Text"}</p>
          </div>

          <div className="WW-carousel-section">
            <div className="WW-carousel-container">
              <div
                className="WW-carousel-wrapper"
                ref={carouselWrapperRef}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                {Blogs.map((article, index) => (
                  <div
                    key={article.id}
                    className={`WW-article-card WW-card-${index}`}
                    onClick={() => navigate(`/blog-details/${article.id}`)}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="WW-image-container">
                      <div className="WW-image-wrapper">
                        <img
                          src={`${ImageURL}/${article.featured_Image}`}
                          alt={""}
                          draggable={false}
                          onDragStart={preventDragHandler}
                        />
                      </div>
                    </div>
                    <div className="WW-card-content">
                      <div className="WW-article-meta">
                        <div className="WW-date-info">
                          <span className="WW-calendar-icon">
                            <img className="WW-calender" src={calender} alt="calendar icon" />
                          </span>
                          <span className="WW-date">{article.createdAt ?? "NO Date"}</span>
                        </div>
                        <div className="WW-author-info">
                          <span className="WW-user-icon">
                            <img className="WW-person" src={user} alt="user icon" />
                          </span>
                          <span className="WW-author">{article.writer ?? "NO WRITER"}</span>
                        </div>
                      </div>
                      <h3 className="WW-article-title">{article.title}</h3>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="WW-navigation-section">
            <img
              src={leftarrow}
              alt="Previous"
              className="WW-nav-arrow WW-nav-left"
              onClick={handlePrev}
              aria-label="Previous articles"
            />
            <button className="WW-discover-btn" onClick={handleDiscoverMoreClick}>DISCOVER MORE</button>
            <img
              src={rightarrow}
              alt="Next"
              className="WW-nav-arrow WW-nav-right"
              onClick={handleNext}
              aria-label="Next articles"
            />
          </div>
        </div>
      </section>

      {showEditModal && GalleryData && (
        <SectionForm
          item={GalleryData as any}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </>
  )
}
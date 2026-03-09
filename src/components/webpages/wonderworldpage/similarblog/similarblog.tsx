import type React from "react"
import { useRef, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import "./similarblog.css"
import fallbackImg from "../../../../assets/image/wonderwordsSection/wanderwords.png"
import leftarrow from "../../../../assets/icon/blackleftarrow.png"
import rightarrow from "../../../../assets/icon/blackrightarrow.png"
import calender from "../../../../assets/image/wonderwordsSection/callenderWW.png"
import user from "../../../../assets/image/wonderwordsSection/userWW.png"
import { useAppSelector } from "../../../../Query/Store/Store"
import { ImageURL } from "../../../../Query/Url/baseURL"
import type { BlogResponse } from "../../../../Query/Slice/Blog/Blogs/BlogSlice"

const FALLBACK_BLOG: BlogResponse = {
  id: -1,
  title: "Trekking Through Time: Exploring the Annapurna Circuit",
  featured_Image: "",
  writer: "Alex Pandey",
  subText: "",
  createdAt: "Nov 15, 2025",
  blogTypeTitle: null,
  blogTypeID: null,
}

export const SimilarBlog = () => {
  const navigate = useNavigate()

  const Blogs = useAppSelector((state) => state.Blog.Blogs)
  const articles = Blogs.length > 0 ? Blogs : [FALLBACK_BLOG]

  const sectionRef = useRef<HTMLElement>(null)
  const carouselWrapperRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [itemsPerView, setItemsPerView] = useState(3)
  const [isTransitioning, setIsTransitioning] = useState(false)

  const touchStartX = useRef<number | null>(null)
  const touchEndX = useRef<number | null>(null)

  const totalItems = articles.length
  const maxIndex = Math.max(0, totalItems - itemsPerView)

  const getImage = (blog: BlogResponse) =>
    blog.featured_Image ? `${ImageURL}/${blog.featured_Image}` : fallbackImg

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short", day: "numeric", year: "numeric",
      })
    } catch {
      return dateStr
    }
  }

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true) },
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
    const card = container.querySelector(".SB1-article-card") as HTMLElement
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
    if (newIndex < 0) { setCurrentIndex(maxIndex); scrollToIndex(maxIndex) }
    else { setCurrentIndex(newIndex); scrollToIndex(newIndex) }
  }

  const handleNext = () => {
    if (isTransitioning) return
    const newIndex = currentIndex + 1
    if (newIndex > maxIndex) { setCurrentIndex(0); scrollToIndex(0) }
    else { setCurrentIndex(newIndex); scrollToIndex(newIndex) }
  }

  const preventDragHandler = (e: React.DragEvent<HTMLImageElement>) => e.preventDefault()

  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX }
  const handleTouchMove = (e: React.TouchEvent) => { touchEndX.current = e.touches[0].clientX }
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

  return (
    <section ref={sectionRef} className={`SB1-wanderwords ${isVisible ? "SB1-visible" : ""}`}>
      <div className="SB1-container">
        <div className="SB1-header">
          <h2 className="SB1-title">Similar Blogs/News/Articles</h2>
        </div>

        <div className="SB1-carousel-section">
          <div className="SB1-carousel-container">
            <div
              className="SB1-carousel-wrapper"
              ref={carouselWrapperRef}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              {articles.map((blog, index) => (
                <div
                  key={blog.id}
                  className={`SB1-article-card SB1-card-${index}`}
                  onClick={() => blog.id !== -1 && navigate(`/blog-details/${blog.id}`)}
                  style={{ cursor: blog.id !== -1 ? "pointer" : "default" }}
                >
                  <div className="SB1-image-container">
                    <div className="SB1-image-wrapper">
                      <img
                        src={getImage(blog)}
                        alt={blog.title}
                        draggable={false}
                        onDragStart={preventDragHandler}
                      />
                    </div>
                  </div>
                  <div className="SB1-card-content">
                    <div className="SB1-article-meta">
                      <div className="SB1-date-info">
                        <span className="SB1-calendar-icon">
                          <img className="SB1-calender" src={calender} alt="calendar icon" />
                        </span>
                        <span className="SB1-date">{formatDate(blog.createdAt)}</span>
                      </div>
                      <div className="SB1-author-info">
                        <span className="SB1-user-icon">
                          <img className="SB1-person" src={user} alt="user icon" />
                        </span>
                        <span className="SB1-author">{blog.writer}</span>
                      </div>
                    </div>
                    <h3 className="SB1-article-title">{blog.title}</h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="SB1-navigation-section">
          <img src={leftarrow} alt="Previous" className="SB1-nav-arrow SB1-nav-left" onClick={handlePrev} />
          <button className="SB1-discover-btn" onClick={() => navigate("/blog")}>DISCOVER MORE</button>
          <img src={rightarrow} alt="Next" className="SB1-nav-arrow SB1-nav-right" onClick={handleNext} />
        </div>
      </div>
    </section>
  )
}
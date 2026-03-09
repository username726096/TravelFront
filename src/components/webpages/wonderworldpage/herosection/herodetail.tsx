"use client"
import { useState, useEffect, useRef } from "react"
import "./herodetail.css"
import calendarIcon from "../../../../assets/icon/callender.png"
import userIcon from "../../../../assets/icon/user.png"
import { useAppSelector } from "../../../../Query/Store/Store"
import { ImageURL } from "../../../../Query/Url/baseURL"
import fallbackImg from "../../../../assets/image/frame.png"

interface Props {
  blogId: number
}

export const ArticleHeroSection = ({ blogId }: Props) => {
  const [isVisible, setIsVisible] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)
  const heroImageRef = useRef<HTMLDivElement>(null)

  const blog = useAppSelector((state) =>
    state.Blog.Blogs.find((b) => b.id === blogId)
  )

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short", day: "numeric", year: "numeric",
      })
    } catch {
      return dateStr
    }
  }

  const heroImage = blog?.featured_Image
    ? `${ImageURL}/${blog.featured_Image}`
    : fallbackImg

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true) },
      { threshold: 0.2 }
    )
    if (heroRef.current) observer.observe(heroRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    function adjustHeroHeight() {
      const navbar = document.querySelector("nav") as HTMLElement
      const navbarHeight = navbar ? navbar.offsetHeight : 0
      const headerContent = document.querySelector(".AH-header-content") as HTMLElement
      const headerHeight = headerContent ? headerContent.offsetHeight : 0
      if (heroImageRef.current) {
        heroImageRef.current.style.height = `${window.innerHeight - navbarHeight - headerHeight}px`
      }
    }
    adjustHeroHeight()
    window.addEventListener("resize", adjustHeroHeight)
    return () => window.removeEventListener("resize", adjustHeroHeight)
  }, [])

  return (
    <section
      className={`AH-article-section ${isVisible ? "AH-visible" : ""}`}
      ref={heroRef}
    >
      <div className="AH-container">
        <div className="AH-header-content">
          <h1 className="AH-article-title">{blog?.title ?? ""}</h1>
          <div className="AH-article-meta">
            <div className="AH-meta-item">
              <img src={userIcon} alt="Author" className="AH-meta-icon" />
              <span className="AH-meta-text">{blog?.writer ?? ""}</span>
            </div>
            <div className="AH-meta-item">
              <img src={calendarIcon} alt="Date" className="AH-meta-icon" />
              <span className="AH-meta-text">{blog ? formatDate(blog.createdAt) : ""}</span>
            </div>
          </div>
        </div>

        <div className="AH-hero-image-wrapper">
          <div className="AH-hero-image-container" ref={heroImageRef}>
            <img
              src={heroImage}
              alt={blog?.title ?? "Article hero image"}
              className="AH-hero-image"
            />
            <div className="AH-hero-overlay"></div>
          </div>
        </div>

        <div className="AH-content-section">
          <div className="AH-article-content">
            <p className="AH-article-text">{blog?.subText ?? ""}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
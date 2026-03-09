"use client"
import { useState, useEffect, useRef } from "react"
import "./tourpage.css"
import frame from "../../../assets/image/tourpage/tour.jpg"


export const TourHero = () => {
  const [isVisible, setIsVisible] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)

  // Hero images array
  const heroImages = [frame]    
  

  // Intersection Observer for entrance animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.2 },
    )
    if (heroRef.current) {
      observer.observe(heroRef.current)
    }
    return () => observer.disconnect()
  }, [])

  

  return (
    <section className={`TPP1-hero-section ${isVisible ? "TPP1-visible" : ""}`} ref={heroRef}>
      <div className="TPP1-hero-image-wrapper">
        <div className="TPP1-hero-image-container">
          <img src={heroImages[0] || "/placeholder.svg"} alt="Himalayan landscape" className="TPP1-hero-image" />
          <div className="TPP1-hero-overlay"></div>
        </div>
      </div>
     

      {/* Tour Details Form Section */}
      <div className="TPP1-tour-details">
        <div className="TPP1-tour-info">
          
          <h2 className="TPP1-tour-title">Tour</h2>
          
          <p className="TPP1-description">
            A 6-day tour filled with scenic landscapes, cultural stops, and memorable experiences. Explore cities, villages, and natural beauty before returning refreshed and inspired.
          </p>
        
          
        </div>
      </div>
    </section>
  )
}

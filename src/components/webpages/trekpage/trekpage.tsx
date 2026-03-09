"use client"
import { useState, useEffect, useRef } from "react"
import "./trekpage.css"
import frame from "../../../assets/image/packagesSection/Details/detials.png"


export const TreklHero = () => {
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
    <section className={`TP1-hero-section ${isVisible ? "TP1-visible" : ""}`} ref={heroRef}>
      <div className="TP1-hero-image-wrapper">
        <div className="TP1-hero-image-container">
          <img src={heroImages[0] || "/placeholder.svg"} alt="Himalayan landscape" className="TP1-hero-image" />
          <div className="TP1-hero-overlay"></div>
        </div>
      </div>
     

      {/* Tour Details Form Section */}
      <div className="TP1-tour-details">
        <div className="TP1-tour-info">
          
          <h2 className="TP1-tour-title">Trekking</h2>
          
          <p className="TP1-description">
            A 6-day Pokhara tour featuring scenic travel, iconic attractions, peaceful lakes, cultural sites, adventure activities, and a stunning Sarangkot sunrise.
          </p>
        
          
        </div>
      </div>
    </section>
  )
}

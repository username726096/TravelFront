"use client"
import { useState, useEffect, useRef } from "react"
import "./bikingpage.css"
import frame from "../../../assets/image/mountainbiking/biking.jpg"


export const BikingHero = () => {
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
    <section className={`MB1-hero-section ${isVisible ? "MB1-visible" : ""}`} ref={heroRef}>
      <div className="MB1-hero-image-wrapper">
        <div className="MB1-hero-image-container">
          <img src={heroImages[0] || "/placeholder.svg"} alt="Himalayan landscape" className="MB1-hero-image" />
          <div className="MB1-hero-overlay"></div>
        </div>
      </div>
     

      {/* Tour Details Form Section */}
      <div className="MB1-tour-details">
        <div className="MB1-tour-info">
          
          <h2 className="MB1-tour-title">Mountain Biking</h2>
          
          <p className="MB1-description">
            A 6-day mountain biking adventure filled with rugged trails, scenic climbs, thrilling descents, and stunning mountain views. Explore villages, forests, and hills before returning refreshed and inspired.
          </p>
        
          
        </div>
      </div>
    </section>
  )
}

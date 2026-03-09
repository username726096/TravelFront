"use client"
import { useState, useEffect, useRef } from "react"
import "./trekdetail.css"
import frame from "../../../../../assets/image/trek/trekdetails/bhaktpur.jpg"

export const TreklDetail = () => {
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
    <section className={`TD2-hero-section ${isVisible ? "TD2-visible" : ""}`} ref={heroRef}>
      <div className="TD2-hero-image-wrapper">
        <div className="TD2-hero-image-container">
          <img src={heroImages[0] || "/placeholder.svg"} alt="Himalayan landscape" className="TD2-hero-image" />
          <div className="TD2-hero-overlay"></div>
        </div>
      </div>
         
      {/* Tour Details Form Section */}
      <div className="TD2-tour-details">
        <div className="TD2-tour-info">
                  
          <h2 className="TD2-tour-title">Story Around Bhaktapur</h2>
                  
          <p className="TD2-description">
            The 6-day Pokhara experience combines serene natural beauty with vibrant cultural highlights. Begin your journey in Kathmandu and travel to Pokhara—either by scenic flight or road trip through the hills. Discover iconic spots like Devi's Fall, Gupteshwor Mahadev Cave, and the tranquil World Peace Pagoda. Glide across the peaceful waters of Phewa Lake and immerse yourself in local heritage at the International Mountain Museum. Adventurers can elevate the trip with activities like paragliding, zip-lining, and ultra-light flights. Conclude with a breathtaking sunrise view from Sarangkot before returning to the capital, enriched and inspired.
          </p>
                        
        </div>
      </div>
    </section>
  )
}

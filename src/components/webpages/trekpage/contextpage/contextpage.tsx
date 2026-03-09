"use client"
import { useState, useRef, useEffect } from "react"
import "./contextpage.css" // Corrected CSS file name
import lake from "../../../../assets/image/ContextPage/lake.png" // Original import path
import hill from "../../../../assets/image/ContextPage/hill.png" // Original import path

export const ArticleContentSection = () => {
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.2 },
    )

    if (sectionRef.current) {
      observer.observe(sectionRef.current)
    }

    return () => observer.disconnect()
  }, [])

const longText = `A 6-day Pokhara trip with scenic travel, iconic sites, lake boating, cultural visits, adventure activities, and a Sarangkot sunrise.`;

const shortText = `A 6-day Pokhara journey with scenic travel, iconic spots, and peaceful lake moments.`;

const lastText = `A 6-day Pokhara adventure featuring major attractions, cultural sites, thrilling activities, and a Sarangkot sunrise.`;

  return (
    <section ref={sectionRef} className={`ACS-section ${isVisible ? "ACS-visible" : ""}`}>
      <div className="ACS-container">
        {/* Top Block: Text Left, Image Right */}
        <div className="ACS-content-block ACS-text-left-image-right">
          <div className="ACS-text-content">
            <p className="ACS-paragraph">{longText}</p>
          </div>
          <div className="ACS-image-container">
            <img src={lake || "/placeholder.svg"} alt="Serene lake surrounded by mountains" className="ACS-image" />
          </div>
        </div>

        {/* Middle Block: Image Left, Text Right (Corrected) */}
        <div className="ACS-content-block ACS-image-left-text-right">
          <div className="ACS-image-container">
            <img src={hill || "/placeholder.svg"} alt="Rugged mountain landscape" className="ACS-image" />
          </div>
          <div className="ACS-text-content">
            <p className="ACS-paragraph-1">{shortText}</p>
          </div>
        </div>

        {/* Bottom Block: Full Width Text */}
        <div className="ACS-content-block ACS-full-width-text">
          <div className="ACS-text-content ACS-full-width">
            <p className="ACS-paragraph-2">{lastText}</p>
          </div>
        </div>
      </div>
    </section>
  )
}


import { useState, useRef, useEffect } from "react"
import "./tourcontent.css" // Corrected CSS file name
import eliphant from "../../../../assets/image/tourpage/tour1.jpg" // Original import path
import rhino from "../../../../assets/image/tourpage/tour2.jpg" // Original import path

export const TourContentSection = () => {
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

  const longText = `The 6-day tour takes you through beautiful landscapes, historic sites, and lively local cultures. Enjoy scenic views, relaxing moments, and memorable experiences as you explore Nepal’s highlights.`;

const shortText = `A 6-day tour filled with scenic sights, cultural moments, and unforgettable experiences.`;

const lastText = `Explore the landmarks and landscapes on a 6-day tour packed with beauty and discovery.`;



  return (
    <section ref={sectionRef} className={`TCC-section ${isVisible ? "TCC-visible" : ""}`}>
      <div className="TCC-container">
        {/* Top Block: Text Left, Image Right */}
        <div className="TCC-content-block TCC-text-left-image-right">
          <div className="TCC-text-content">
            <p className="TCC-paragraph">{longText}</p>
          </div>
          <div className="TCC-image-container">
            <img src={eliphant || "/placeholder.svg"} alt="Serene lake surrounded by mountains" className="TCC-image" />
          </div>
        </div>

        {/* Middle Block: Image Left, Text Right (Corrected) */}
        <div className="TCC-content-block TCC-image-left-text-right">
          <div className="TCC-image-container">
            <img src={rhino || "/placeholder.svg"} alt="Rugged mountain landscape" className="TCC-image" />
          </div>
          <div className="TCC-text-content">
            <p className="TCC-paragraph-1">{shortText}</p>
          </div>
        </div>

        {/* Bottom Block: Full Width Text */}
        <div className="TCC-content-block TCC-full-width-text">
          <div className="TCC-text-content TCC-full-width">
            <p className="TCC-paragraph-2">{lastText}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

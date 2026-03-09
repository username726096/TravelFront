
import { useState, useRef, useEffect } from "react"
import "./culinerycontent.css" // Corrected CSS file name
import eliphant from "../../../../assets/image/tourpage/tour1.jpg" // Original import path
import rhino from "../../../../assets/image/tourpage/tour2.jpg" // Original import path

export const CulineryContentSection = () => {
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
    <section ref={sectionRef} className={`CCC-section ${isVisible ? "CCC-visible" : ""}`}>
      <div className="CCC-container">
        {/* Top Block: Text Left, Image Right */}
        <div className="CCC-content-block CCC-text-left-image-right">
          <div className="CCC-text-content">
            <p className="CCC-paragraph">{longText}</p>
          </div>
          <div className="CCC-image-container">
            <img src={eliphant || "/placeholder.svg"} alt="Serene lake surrounded by mountains" className="CCC-image" />
          </div>
        </div>

        {/* Middle Block: Image Left, Text Right (Corrected) */}
        <div className="CCC-content-block CCC-image-left-text-right">
          <div className="CCC-image-container">
            <img src={rhino || "/placeholder.svg"} alt="Rugged mountain landscape" className="CCC-image" />
          </div>
          <div className="CCC-text-content">
            <p className="CCC-paragraph-1">{shortText}</p>
          </div>
        </div>

        {/* Bottom Block: Full Width Text */}
        <div className="CCC-content-block CCC-full-width-text">
          <div className="CCC-text-content CCC-full-width">
            <p className="CCC-paragraph">{lastText}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

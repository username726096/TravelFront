
import { useState, useRef, useEffect } from "react"
import "./bikingcontent.css" // Corrected CSS file name
import eliphant from "../../../../assets/image/mountainbiking/biking1.jpg" // Original import path
import rhino from "../../../../assets/image/mountainbiking/biking2.jpg" // Original import path

export const BikingContentSection = () => {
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

  const longText = `The 6-day mountain biking adventure takes you across rugged trails, stunning hills, and vibrant local villages. Enjoy thrilling descents, scenic climbs, and peaceful forest routes as you explore Nepal’s natural beauty on two wheels.`;

const shortText = `A 6-day mountain biking journey filled with scenic trails, rugged terrain, and thrilling descents.`;

const lastText = `Ride through hills, forests, and village trails on a 6-day mountain biking adventure packed with excitement and breathtaking views.`;



  return (
    <section ref={sectionRef} className={`MBC-section ${isVisible ? "MBC-visible" : ""}`}>
      <div className="MBC-container">
        {/* Top Block: Text Left, Image Right */}
        <div className="MBC-content-block MBC-text-left-image-right">
          <div className="MBC-text-content">
            <p className="MBC-paragraph">{longText}</p>
          </div>
          <div className="MBC-image-container">
            <img src={eliphant || "/placeholder.svg"} alt="Serene lake surrounded by mountains" className="MBC-image" />
          </div>
        </div>

        {/* Middle Block: Image Left, Text Right (Corrected) */}
        <div className="MBC-content-block MBC-image-left-text-right">
          <div className="MBC-image-container">
            <img src={rhino || "/placeholder.svg"} alt="Rugged mountain landscape" className="MBC-image" />
          </div>
          <div className="MBC-text-content">
            <p className="MBC-paragraph-1">{shortText}</p>
          </div>
        </div>

        {/* Bottom Block: Full Width Text */}
        <div className="MBC-content-block MBC-full-width-text">
          <div className="MBC-text-content MBC-full-width">
            <p className="MBC-paragraph-2">{lastText}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

"use client"
import { useState, useEffect, useRef } from "react"
import "./detialpage.css"
import frame from "../../../../assets/image/packagesSection/Details/detials.png"
import calendarIcon from "../../../../assets/icon/callender.png"
import locationIcon from "../../../../assets/icon/locationmain.png"
import { useAppSelector } from "../../../../Query/Store/Store"
import { ImageURL } from "../../../../Query/Url/baseURL"


export const DetailHero = () => {
  const [isVisible, setIsVisible] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)
     const Data = useAppSelector((state) => state.package.selectedPackage);
  
     console.log(Data)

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
    <section className={`D1-hero-section ${isVisible ? "D1-visible" : ""}`} ref={heroRef}>
      <div className="D1-hero-image-wrapper">
        <div className="D1-hero-image-container">
          <img src={Data?.featureImage ? `${ImageURL}/${Data.featureImage}` : frame} alt="Himalayan landscape" className="D1-hero-image" />
          <div className="D1-hero-overlay"></div>
        </div>
      </div>
     

      <div className="D1-tour-details">
        <div className="D1-tour-info">
          <p className="D1-tour-price">From : ${Data?.discountedprice}</p>
          <h2 className="D1-tour-title">{Data?.name}</h2>
          <div className="D1-tour-meta">
            <div className="D1-tour-date">
              <img src={calendarIcon || "/placeholder.svg"} alt="Calendar" className="D1-calendar-icon" />
              <span>{Data?.createdate.split("T")[0]}</span>
            </div>
            <div className="D1-tour-location">
              <img src={locationIcon || "/placeholder.svg"} alt="Location" className="D1-location-icon" />
              <span>{Data?.destination}</span>
            </div>
          </div>
        </div>
      </div>
      
    </section>
  )
}

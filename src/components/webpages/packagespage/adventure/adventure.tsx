'use client'
import { useState, useRef, useEffect } from "react"
import "./adventure.css"
import mountain from "../../../../assets/image/packagesSection/Adventure/booknow.jpg"

import BookingPopup from "./booking"
import { useAppSelector } from "../../../../Query/Store/Store"
import { Crudbutton } from "../../../../Admin/AdminComponents/Buttons/Crudbutton"
import UpdateButton from "../../../../Admin/AdminComponents/Buttons/Updatebutton"
import { SectionForm } from "../../../../Admin/Modals/Section/SectionModal"
import { ImageURL } from "../../../../Query/Url/baseURL"

export const AdventureCTASection = () => {
  const [isBookingOpen, setIsBookingOpen] = useState(false)
  const [isVisible, setIsVisible]         = useState(false)
  const [showEdit, setShowEdit]           = useState(false)
  const sectionRef = useRef<HTMLElement | null>(null)

  const sectionData  = useAppSelector((state) => state.sections)
  const footerItems  = useAppSelector((state) => state.Footer.FooterDetails)

  const adventureSection = sectionData.sections.find((x) => x.name === "AdventureBegins")



  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true) },
      { threshold: 0.3 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={sectionRef} className={`ACTA-section ${isVisible ? "ACTA-visible" : ""}`}>
      <div className="ACTA-container">
        <div className="ACTA-content-wrapper">

          {/* Left Side - Text Content */}
          <div className="ACTA-text-side">
            <div className="ACTA-text-content" style={{ position: "relative" }}>

              {/* Admin Controls */}
              <div className="L-admin-controls" style={{ position: "absolute", top: 0, right: 0 }}>
                {adventureSection
                  ? <UpdateButton onClick={() => setShowEdit(true)} />
                  : <Crudbutton   onClick={() => setShowEdit(true)} />
                }
              </div>

              <h2 className="ACTA-title">
                {adventureSection?.text ?? (
                  <>
                    Your Adventure Begins
                    <br />
                    With the Right Trail
                  </>
                )}
              </h2>
              <p className="ACTA-description">
                {adventureSection?.altText ?? "Explore handpicked Himalayan trails tailored to your skill, spirit, and sense of wonder."}
              </p>

            <div className="ACTA-contact-info">
  {footerItems?.map((item) => (
    <div key={item.id} className="ACTA-contact-item">
      <span className="ACTA-contact-icon">
        <img className="ACTA-img" src={`${ImageURL}/${item.image}`} alt={item.text} />
      </span>
      <span className="ACTA-contact-text">{item.text}</span>
    </div>
  ))}
</div>

              <button className="ACTA-book-button" onClick={() => setIsBookingOpen(true)}>
                BOOK NOW
              </button>
            </div>
          </div>

          {/* Right Side - Mountain Image */}
          <div className="ACTA-image-side">
            <img
              src={mountain || "/placeholder.svg"}
              alt="Dramatic mountain landscape with golden lighting"
              className="ACTA-mountain-image"
            />
          </div>
        </div>
      </div>

      <BookingPopup isOpen={isBookingOpen} onClose={() => setIsBookingOpen(false)} />

      {showEdit && (
        <SectionForm
          item={adventureSection as any}
          onClose={() => setShowEdit(false)}
        />
      )}
    </section>
  )
}
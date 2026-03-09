"use client"
import { useState, useRef, useEffect } from "react"
import "./contact.css"
import mountainVillageImage from "../../../assets/image/ContactPage/Rectangle.png"
import officeMapImage from "../../../assets/image/ContactPage/map.png"

import facebookIcon from "../../../assets/image/ContactPage/facebookblue.png"
import instagramIcon from "../../../assets/image/ContactPage/instagramred.png"
import xIcon from "../../../assets/image/ContactPage/twitter.png"
import { useAppSelector } from "../../../Query/Store/Store"
import { Crudbutton } from "../../../Admin/AdminComponents/Buttons/Crudbutton"
import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton"
import { SectionForm } from "../../../Admin/Modals/Section/SectionModal"
import { ImageURL } from "../../../Query/Url/baseURL"

export const ContactPage = () => {
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef(null)

  const [showEditTop,    setShowEditTop]    = useState(false)
  const [showEditBottom, setShowEditBottom] = useState(false)

  const sectionData   = useAppSelector((state) => state.sections)
  const socials       = useAppSelector((state) => state.Footer.Socials)
  const footerItems   = useAppSelector((state) => state.Footer.FooterDetails)

  const contactTop    = sectionData.sections.find((x) => x.name === "ContactTop")
  const contactBottom = sectionData.sections.find((x) => x.name === "ContactBottom")

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true) },
      { threshold: 0.2 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <>
    <section ref={sectionRef} className={`CP-section ${isVisible ? "CP-visible" : ""}`}>
      <div className="CP-container">

        {/* ── Main Header (ContactTop) ── */}
        <div className="CP-main-header" style={{ position: "relative" }}>
          <div className="L-admin-controls" style={{ position: "absolute", top: 0, right: 0 }}>
            {contactTop
              ? <UpdateButton onClick={() => setShowEditTop(true)} />
              : <Crudbutton onClick={() => setShowEditTop(true)} />
            }
          </div>
          <h2 className="CP-main-title">
            {contactTop?.text ?? "We're Here to Help You Travel Better"}
          </h2>
          <p className="CP-main-description">
            {contactTop?.altText ?? "Whether you seek soul-stirring mountains or peaceful cultural retreats, we're here to craft the journey you've been dreaming of."}
          </p>
        </div>

        {/* ── Contact Form Section ── */}
        <div className="CP-contact-form-section">
          <div className="CP-form-image-wrapper">

            {/* Left: Form */}
            <div className="CP-form-container">
              <h3 className="CP-form-title">Get In Touch</h3>
              <form className="CP-contact-form">
                <div className="CP-form-row">
                  <div className="CP-input-wrapper">
                    <label htmlFor="firstName">First Name</label>
                    <input type="text" id="firstName" placeholder="First Name" className="CP-input" />
                  </div>
                  <div className="CP-input-wrapper">
                    <label htmlFor="lastName">Last Name</label>
                    <input type="text" id="lastName" placeholder="Last Name" className="CP-input" />
                  </div>
                </div>
                <div className="CP-input-wrapper">
                  <label htmlFor="phone">Your Phone Number</label>
                  <input type="text" id="phone" placeholder="Your Phone Number" className="CP-input" />
                </div>
                <div className="CP-input-wrapper">
                  <label htmlFor="email">Your Email Address</label>
                  <input type="email" id="email" placeholder="Your Email Address" className="CP-input" />
                </div>
                <div className="CP-input-wrapper">
                  <label htmlFor="message">Your Message</label>
                  <textarea id="message" placeholder="Write Something..." rows={5} className="CP-textarea" />
                </div>
                <button type="submit" className="CP-submit-button">SUBMIT</button>
              </form>
            </div>

            {/* Right: Image */}
            <div className="CP-mountain-image-container">
              <img src={mountainVillageImage} alt="Mountain village landscape" className="CP-mountain-image" />
            </div>
          </div>
        </div>

        {/* ── Drop In Our Office (ContactBottom) ── */}
        <div className="CP-office-section">
          <div className="CP-office-content-wrapper">

            {/* Left: Office Info */}
            <div className="CP-office-info" style={{ position: "relative" }}>
              <div className="L-admin-controls" style={{ position: "absolute", top: 0, right: 0 }}>
                {contactBottom
                  ? <UpdateButton onClick={() => setShowEditBottom(true)} />
                  : <Crudbutton onClick={() => setShowEditBottom(true)} />
                }
              </div>

              <h3 className="CP-office-title">
                {contactBottom?.text ?? "Drop In Our Office"}
              </h3>
              <p className="CP-office-description">
                {contactBottom?.altText ?? "Lorem ipsum dolor sit amet, consectetur adipiscing elit."}
              </p>

              {/* Footer detail items */}
              <div className="CP-contact-details">
                {footerItems?.map((item) => (
                  <div key={item.id} className="CP-detail-item">
                    <span className="CP-detail-icon">
                      <img src={`${ImageURL}/${item.image}`} alt={item.text} />
                    </span>
                    <span className="CP-detail-text">{item.text}</span>
                  </div>
                ))}
              </div>

              {/* Socials */}
              <div className="CP-social-media">
                {socials && socials.length > 0 ? (
                  socials.map((social) => (
                    <a key={social.id} href={social.url ?? "#"} target="_blank" rel="noopener noreferrer" className="CP-social-icon">
                      {social.image
                        ? <img className="CP-icon-media" src={`${ImageURL}/${social.image}`} alt={social.text ?? "social"} />
                        : social.text?.toLowerCase().includes("facebook")
                          ? <img className="CP-icon-media" src={facebookIcon} alt="Facebook" />
                          : social.text?.toLowerCase().includes("instagram")
                            ? <img className="CP-icon-media" src={instagramIcon} alt="Instagram" />
                            : <img className="CP-icon-media" src={xIcon} alt="X" />
                      }
                    </a>
                  ))
                ) : (
                  <>
                    <a href="#" className="CP-social-icon"><img className="CP-icon-media" src={facebookIcon} alt="Facebook" /></a>
                    <a href="#" className="CP-social-icon"><img className="CP-icon-media" src={instagramIcon} alt="Instagram" /></a>
                    <a href="#" className="CP-social-icon"><img className="CP-icon-media" src={xIcon} alt="X (Twitter)" /></a>
                  </>
                )}
              </div>
            </div>

            {/* Right: Map */}
            <div className="CP-map-container">
              <img src={officeMapImage} alt="Office location map" className="CP-map-image" />
            </div>
          </div>
        </div>

      </div>

  

    </section>
        {showEditTop && (
        <SectionForm
          item={contactTop as any}
          onClose={() => setShowEditTop(false)}
        />
      )}

      {showEditBottom && (
        <SectionForm
          item={contactBottom as any}
          onClose={() => setShowEditBottom(false)}
        />
      )}
      </>
  )
}
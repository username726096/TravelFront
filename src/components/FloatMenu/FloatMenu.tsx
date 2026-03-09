"use client"

import type React from "react"
import { useState, useEffect } from "react"
import ReactDOM from "react-dom"
import "./FloatMenu.css"

export default function BookingPopup() {
  const [isOpen, setIsOpen] = useState(false)
  const [formData, setFormData] = useState({
    fullName: "",
    phoneNumber: "",
    email: "",
    startDate: "",
    adults: "",
    children: "",
    note: "",
  })

  const [showConfirm, setShowConfirm] = useState(false)
  const [pendingClose, setPendingClose] = useState<(() => void) | null>(null)

  // Lock background scroll when popup is open (Lenis-aware)
  useEffect(() => {
    const lenis = (window as any).lenis
    if (isOpen) {
      document.body.style.overflow = "hidden"
      if (lenis) lenis.stop()
    } else {
      document.body.style.overflow = "auto"
      if (lenis) lenis.start()
    }

    return () => {
      document.body.style.overflow = "auto"
      if (lenis) lenis.start()
    }
  }, [isOpen])

  const closePopup = () => setIsOpen(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Booking submitted:", formData)
    closePopup()
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const requestClose = () => {
    setPendingClose(() => closePopup)
    setShowConfirm(true)
  }

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) requestClose()
  }

  const handleCloseButton = (e: React.MouseEvent) => {
    e.preventDefault()
    requestClose()
  }

  const handleConfirmYes = () => {
    setShowConfirm(false)
    if (pendingClose) pendingClose()
    setPendingClose(null)
  }

  const handleConfirmNo = () => {
    setShowConfirm(false)
    setPendingClose(null)
  }

  // SSR safety
  if (typeof document === "undefined") return null

  let portalRoot = document.getElementById("booking-popup-root")
  if (!portalRoot) {
    portalRoot = document.createElement("div")
    portalRoot.id = "booking-popup-root"
    document.body.appendChild(portalRoot)
  }

  return (
    <>

      <div className="booking-trigger-image"  
        onClick={() => setIsOpen(true)}
      >

Book Now
      </div>

      {isOpen &&
        ReactDOM.createPortal(
          <div className="booking-popup-overlay" onClick={handleOverlayClick}>
            <div className="booking-popup-content">
              <button className="booking-popup-close" onClick={handleCloseButton}>
                ×
              </button>

              <div className="booking-popup-body">
                <form className="booking-form" onSubmit={handleSubmit}>
                  <div className="booking-form-group">
                    <label className="booking-form-label">Full Name</label>
                    <input
                      type="text"
                      name="fullName"
                      className="booking-form-input"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="booking-form-group">
                    <label className="booking-form-label">Phone Number</label>
                    <input
                      type="tel"
                      name="phoneNumber"
                      className="booking-form-input"
                      value={formData.phoneNumber}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="booking-form-group">
                    <label className="booking-form-label">Email Address</label>
                    <input
                      type="email"
                      name="email"
                      className="booking-form-input"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="booking-form-group">
                    <label className="booking-form-label">Start Date</label>
                    <input
                      type="date"
                      name="startDate"
                      className="booking-form-input"
                      value={formData.startDate}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="booking-form-group">
                    <label className="booking-form-label">Adults</label>
                    <input
                      type="number"
                      name="adults"
                      className="booking-form-input"
                      value={formData.adults}
                      onChange={handleInputChange}
                      min="1"
                      required
                    />
                  </div>

                  <div className="booking-form-group">
                    <label className="booking-form-label">Children</label>
                    <input
                      type="number"
                      name="children"
                      className="booking-form-input"
                      value={formData.children}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>

                  <div className="booking-form-group" style={{ gridColumn: "1 / -1" }}>
                    <label className="booking-form-label">Note</label>
                    <textarea
                      name="note"
                      className="booking-form-textarea"
                      value={formData.note}
                      onChange={handleInputChange}
                      placeholder="Write Something..."
                    />
                  </div>

                  <div className="booking-form-buttons">
                    <button type="submit" className="booking-form-submit">
                      Submit
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {showConfirm && (
              <div className="confirm-popup-overlay">
                <div className="confirm-popup-content">
                  <p>Do you want to terminate the booking process?</p>
                  <div className="confirm-popup-buttons">
                    <button onClick={handleConfirmYes} className="confirm-yes">
                      Yes
                    </button>
                    <button onClick={handleConfirmNo} className="confirm-no">
                      No
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>,
          portalRoot
        )}
    </>
  )
}
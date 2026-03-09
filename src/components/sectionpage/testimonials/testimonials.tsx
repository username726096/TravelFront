"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import "./testimonials.css"
import quatas from "../../../assets/image/testimonialSection/quota.png"
import rightarrows from "../../../assets/icon/blackrightarrow.png"
import leftarrows from "../../../assets/icon/blackleftarrow.png"
import { useAppSelector } from "../../../Query/Store/Store"
import type { TestimonialResponse } from "../../../Query/Slice/Testimonial/TestimonialSlice"
import { useRemoveTestimonialMutation } from "../../../Query/Slice/Testimonial/TestimonialSlice"
import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton"
import { Crudbutton } from "../../../Admin/AdminComponents/Buttons/Crudbutton"
import { Deletebutton } from "../../../Admin/AdminComponents/Buttons/Deletebutton"
import { SectionForm } from "../../../Admin/Modals/Section/SectionModal"
import { TestimonialForm } from "../../../Admin/Modals/Testimonial/TestimonialModal"
import useToaster from "../../../Admin/AdminComponents/Toaster/useToaster"

const FALLBACK: TestimonialResponse = {
  id: -1,
  subtext: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  writer: "Lorem Ipsum",
  writer_info: "Lorem, Ipsum",
}

interface TestimonialProp {
  Testimonials: TestimonialResponse[];
}

export const Testimonials: React.FC<TestimonialProp> = ({ Testimonials }) => {
  const [topRowIndex, setTopRowIndex] = useState(0)
  const [bottomRowIndex, setBottomRowIndex] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedForEdit, setSelectedForEdit] = useState<TestimonialResponse | null>(null)
  const sectionRef = useRef<HTMLElement>(null)

  const [cardWidth, setCardWidth] = useState(702)
  const [_isMobileOrTablet, setIsMobileOrTablet] = useState(false)

  const { handleToast } = useToaster()
  const [removeTestimonial] = useRemoveTestimonialMutation()

  const Data = useAppSelector((state) => state.sections)
  const TestimonialData = Data?.sections?.find((x) => x.name === "Testimonials")

  const isFallback = Testimonials.length === 0
  const activeTestimonials = isFallback ? [FALLBACK] : Testimonials

  useEffect(() => {
    const updateSize = () => {
      const w = window.innerWidth
      setIsMobileOrTablet(w < 768)
      if (w < 640) setCardWidth(w - 40)
      else if (w < 1024) setCardWidth(500)
      else setCardWidth(702)
    }
    updateSize()
    window.addEventListener("resize", updateSize)
    return () => window.removeEventListener("resize", updateSize)
  }, [])

  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [dragOffset, setDragOffset] = useState(0)
  const [dragRow, setDragRow] = useState<"top" | "bottom" | null>(null)

  const gap = 48
  const dragThreshold = 80

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true)
      },
      { threshold: 0.3 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  const topRowTestimonials = activeTestimonials.filter((_, index) => index % 2 === 0)
  const bottomRowTestimonials = activeTestimonials.filter((_, index) => index % 2 !== 0)

  const goTopRowNext = () => {
    setTopRowIndex((prev) => (prev + 1) % topRowTestimonials.length)
  }

  const goBottomRowNext = () => {
    setBottomRowIndex((prev) => (prev + 1) % bottomRowTestimonials.length)
  }

  const handleDelete = async (id: number) => {
    try {

      const result = await removeTestimonial(id).unwrap()
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Testimonial deleted successfully")
      } else {
        handleToast("error", result.message || "Failed to delete testimonial")
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }

  const handleDragStart = (e: React.MouseEvent | React.TouchEvent, row: "top" | "bottom") => {
    e.preventDefault()
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX
    setIsDragging(true)
    setDragRow(row)
    setDragStart({ x: clientX, y: 0 })
    setDragOffset(0)
  }

  const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || !dragRow) return
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX
    setDragOffset(clientX - dragStart.x)
  }

  const handleDragEnd = () => {
    if (!dragRow) return
    const offset = dragOffset
    if (Math.abs(offset) > dragThreshold) {
      if (dragRow === "top" && offset < 0) goTopRowNext()
      if (dragRow === "bottom" && offset > 0) goBottomRowNext()
    }
    setIsDragging(false)
    setDragRow(null)
    setDragOffset(0)
  }

  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return
      const clientX = "touches" in e ? (e as TouchEvent).touches[0].clientX : (e as MouseEvent).clientX
      setDragOffset(clientX - dragStart.x)
    }

    const handleEnd = () => {
      if (isDragging) handleDragEnd()
    }

    if (isDragging) {
      document.addEventListener("mousemove", handleMove)
      document.addEventListener("mouseup", handleEnd)
      document.addEventListener("touchmove", handleMove, { passive: false })
      document.addEventListener("touchend", handleEnd)
    }

    return () => {
      document.removeEventListener("mousemove", handleMove)
      document.removeEventListener("mouseup", handleEnd)
      document.removeEventListener("touchmove", handleMove)
      document.removeEventListener("touchend", handleEnd)
    }
  }, [isDragging, dragStart, dragRow, dragOffset])

  return (
    <>
      <section ref={sectionRef} className={`T-testimonials ${isVisible ? "T-visible" : ""}`}>

        {/* Admin Controls */}
        <div className="L-admin-controls">
          <Crudbutton onClick={() => setShowAddModal(true)} />
          {TestimonialData && (
            <UpdateButton onClick={() => setShowEditModal(true)} />
          )}
        </div>

        <div className="T-container">
          <div className="T-header">
            <h2 className="T-title">{TestimonialData?.text ?? ""}</h2>
            <p className="T-description">{TestimonialData?.altText ?? ""}</p>
          </div>

          <div className="T-testimonials-section">

            {/* Top Row */}
            <div className="T-row-container-1 T-top-row-container">
              <div className="T-cards-slider" style={{ position: "relative" }}>

                {/* CRUD buttons — sibling of drag wrapper so preventDefault doesn't affect them */}
                {!isFallback && (
                  <div
                    className="L-admin-controls"
                    style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }}
                  >
                    <UpdateButton onClick={() => setSelectedForEdit(topRowTestimonials[topRowIndex])} />
                    <Deletebutton onClick={() => handleDelete(topRowTestimonials[topRowIndex].id)} />
                  </div>
                )}

                <div
                  className="T-cards-wrapper"
                  style={{
                    transform: `translateX(${topRowIndex * (cardWidth + gap) + dragOffset}px)`,
                    transition: isDragging && dragRow === "top" ? "none" : "transform 0.4s ease",
                  }}
                  onMouseDown={(e) => handleDragStart(e, "top")}
                  onTouchStart={(e) => handleDragStart(e, "top")}
                  onMouseMove={handleDragMove}
                  onTouchMove={handleDragMove}
                  onMouseUp={handleDragEnd}
                  onTouchEnd={handleDragEnd}
                >
                  {topRowTestimonials.map((testimonial, index) => (
                    <div
                      key={testimonial.id}
                      className={`T-testimonial-card T-top-card-${index}`}
                      style={{ width: cardWidth, userSelect: isDragging ? "none" : "auto" }}
                    >
                      <div className="T-quote-icon">
                        <img src={quatas} alt="Quote" />
                      </div>
                      <p className="T-quote">{testimonial.subtext}</p>
                      <div className="T-author">
                        <h4 className="T-author-name">{testimonial.writer}</h4>
                        <p className="T-author-role">{testimonial.writer_info}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <button className="T-nav-arrow T-top-arrow" onClick={goTopRowNext} aria-label="Next top testimonials">
                <img src={rightarrows} alt="Next" />
              </button>
            </div>

            {/* Bottom Row */}
            <div className="T-row-container T-bottom-row-container">
              <button
                className="T-nav-arrow T-bottom-arrow"
                onClick={goBottomRowNext}
                aria-label="Previous bottom testimonials"
              >
                <img src={leftarrows} alt="Previous" />
              </button>
              <div className="T-cards-slider" style={{ position: "relative" }}>

                {/* CRUD buttons for bottom row — sibling of drag wrapper */}
                {!isFallback && bottomRowTestimonials.length > 0 && (
                  <div
                    className="L-admin-controls"
                    style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }}
                  >
                    <UpdateButton onClick={() => setSelectedForEdit(bottomRowTestimonials[bottomRowIndex])} />
                    <Deletebutton onClick={() => handleDelete(bottomRowTestimonials[bottomRowIndex].id)} />
                  </div>
                )}

                <div
                  className="T-cards-wrapper"
                  style={{
                    transform: `translateX(${-bottomRowIndex * (cardWidth + gap) + dragOffset}px)`,
                    transition: isDragging && dragRow === "bottom" ? "none" : "transform 0.4s ease",
                  }}
                  onMouseDown={(e) => handleDragStart(e, "bottom")}
                  onTouchStart={(e) => handleDragStart(e, "bottom")}
                  onMouseMove={handleDragMove}
                  onTouchMove={handleDragMove}
                  onMouseUp={handleDragEnd}
                  onTouchEnd={handleDragEnd}
                >
                  {bottomRowTestimonials.map((testimonial, index) => (
                    <div
                      key={testimonial.id}
                      className={`T-testimonial-card T-bottom-card-${index}`}
                      style={{ width: cardWidth, userSelect: isDragging ? "none" : "auto" }}
                    >
                      <div className="T-quote-icon">
                        <img src={quatas} alt="Quote" />
                      </div>
                      <p className="T-quote">{testimonial.subtext}</p>
                      <div className="T-author">
                        <h4 className="T-author-name">{testimonial.writer}</h4>
                        <p className="T-author-role">{testimonial.writer_info}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {showAddModal && (
        <TestimonialForm onClose={() => setShowAddModal(false)} />
      )}

      {showEditModal && TestimonialData && (
        <SectionForm
          item={TestimonialData as any}
          onClose={() => setShowEditModal(false)}
        />
      )}

      {selectedForEdit && (
        <TestimonialForm
          item={selectedForEdit}
          onClose={() => setSelectedForEdit(null)}
        />
      )}
    </>
  )
}

export default Testimonials
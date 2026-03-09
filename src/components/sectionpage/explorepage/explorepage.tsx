"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence, easeIn, easeOut } from "framer-motion"
import "./explorepage.css"

import type { ExperienceResponse } from "../../../Query/Slice/Experience/ExperienceSlice"
import { useRemoveExperienceMutation } from "../../../Query/Slice/Experience/ExperienceSlice"
import { useAppSelector } from "../../../Query/Store/Store"
import { useNavigate } from "react-router-dom"
import { useDispatch } from "react-redux"
import { setSelectedExperience } from "../../../Query/Slice/Experience/Experience"
import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton"
import { Crudbutton } from "../../../Admin/AdminComponents/Buttons/Crudbutton"
import { Deletebutton } from "../../../Admin/AdminComponents/Buttons/Deletebutton"
import { SectionForm } from "../../../Admin/Modals/Section/SectionModal"
import { ExperienceForm } from "../../../Admin/Modals/Experience/ExperienceModal"
import useToaster from "../../../Admin/AdminComponents/Toaster/useToaster"
import { ImageURL } from "../../../Query/Url/baseURL"


const swipeVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
    transition: { duration: 0.4, ease: easeOut },
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.5, ease: easeOut },
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 300 : -300,
    opacity: 0,
    transition: { duration: 0.4, ease: easeIn },
  }),
}

interface ExperiencesProps {
  Experiences: ExperienceResponse[];
}

const EmptyCard: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div className={`EX-image-card EX-empty-card ${className}`}>
    <div className="EX-image-container">
      <div className="EX-image-wrapper EX-image-wrapper--empty">
        <div className="EX-empty-placeholder" aria-hidden="true" />
      </div>
      <div className="EX-image-overlay">
        <h3 className="EX-image-title EX-image-title--empty">Coming soon</h3>
      </div>
    </div>
  </div>
)

const MobileEmptyState: React.FC = () => (
  <div className="EX-carousel-wrapper">
    <div className="EX-carousel-card EX-empty-card">
      <div className="EX-image-container">
        <div className="EX-image-wrapper EX-image-wrapper--empty">
          <div className="EX-empty-placeholder" aria-hidden="true" />
        </div>
        <div className="EX-image-overlay">
          <h3 className="EX-image-title">No experiences yet</h3>
        </div>
      </div>
    </div>
  </div>
)

export const Explore: React.FC<ExperiencesProps> = ({ Experiences }) => {
  const navigate = useNavigate()
  const [isVisible, setIsVisible] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [bottomIndex, setBottomIndex] = useState(0)
  const [bottomDirection, setBottomDirection] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedForEdit, setSelectedForEdit] = useState<ExperienceResponse | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const dispatch = useDispatch()
  const { handleToast } = useToaster()

  const [removeExperience] = useRemoveExperienceMutation()

  const isEmpty = Experiences.length === 0

  const Data = useAppSelector((state) => state.sections)
  const ExploreData = Data.sections.find((x) => x.name === "Explore")

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true)
      },
      { threshold: 0.2 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 1024)
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  useEffect(() => {
    if (!isEmpty && bottomIndex >= Experiences.length) {
      setBottomIndex(0)
    }
  }, [Experiences.length, bottomIndex, isEmpty])

  const swipeConfidenceThreshold = 10000
  const swipePower = (offset: number, velocity: number) => Math.abs(offset) * velocity

  const paginateBottom = (newDirection: number) => {
    if (isEmpty) return
    setBottomDirection(newDirection)
    setBottomIndex((prev) => (prev + newDirection + Experiences.length) % Experiences.length)
  }

  const handleCardClick = (item: ExperienceResponse) => {
    if (!isDragging) {
      dispatch(setSelectedExperience(item))
      navigate(`Explore/${item.id}`)
    }
  }

  const handleDelete = async (id: number) => {
    try {
      const result = await removeExperience(id).unwrap()
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Experience deleted successfully")
      } else {
        handleToast("error", result.message || "Failed to delete experience")
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }

  const preventDragHandler = (e: React.DragEvent<HTMLImageElement>) => e.preventDefault()

  const currentCard = !isEmpty ? Experiences[bottomIndex] : null

  return (
    <>
      <section ref={sectionRef} className={`EX-explore ${isVisible ? "EX-visible" : ""}`}>

        <div className="L-admin-controls">
          <Crudbutton onClick={() => setShowAddModal(true)} />
          {ExploreData && (
            <UpdateButton onClick={() => setShowEditModal(true)} />
          )}
        </div>

        <div className="EX-container">
          {isMobile ? (
            <>
              <div className="EX-text-section">
                <h2 className="EX-title">{ExploreData?.text ?? "Lorem"}</h2>
                <p className="EX-description">{ExploreData?.altText ?? "Ipsum"}</p>
              </div>

              {isEmpty ? (
                <MobileEmptyState />
              ) : (
                <div className="EX-carousel-wrapper">
                  <AnimatePresence initial={false} custom={bottomDirection} mode="wait">
                    <motion.div
                      key={bottomIndex}
                      className="EX-carousel-card EX-clickable"
                      custom={bottomDirection}
                      variants={swipeVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={1}
                      onDragStart={() => setIsDragging(true)}
                      onDragEnd={(_, { offset, velocity }) => {
                        const swipe = swipePower(offset.x, velocity.x)
                        if (swipe < -swipeConfidenceThreshold) paginateBottom(1)
                        else if (swipe > swipeConfidenceThreshold) paginateBottom(-1)
                        setTimeout(() => setIsDragging(false), 100)
                      }}
                      onClick={() => currentCard && handleCardClick(currentCard)}
                    >
                      <div className="EX-image-container">
                        <div className="EX-image-wrapper">
                          <img
                            src={currentCard!.featured_Image ? `${ImageURL}/${currentCard!.featured_Image}` : "/placeholder.svg"}
                            alt=""
                            draggable={false}
                            onDragStart={preventDragHandler}
                          />
                        </div>
                        <div className="EX-image-overlay">
                          <h3 className="EX-image-title">{currentCard!.title}</h3>
                        </div>
                        <div className="L-admin-controls" style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }} onClick={(e) => e.stopPropagation()}>
                          <UpdateButton onClick={() => setSelectedForEdit(currentCard!)} />
                          <Deletebutton onClick={() => handleDelete(currentCard!.id)} />
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="EX-top-section">
                <div className="EX-top-row">
                  {isEmpty
                    ? Array.from({ length: 3 }).map((_, i) => (
                        <EmptyCard key={`top-empty-${i}`} className={`EX-card-${i}`} />
                      ))
                    : Experiences.slice(0, 3).map((item, i) => (
                        <div
                          key={item.id}
                          className={`EX-image-card EX-card-${i} EX-clickable`}
                          onClick={() => handleCardClick(item)}
                        >
                          <div className="EX-image-container">
                            <div className="EX-image-wrapper">
                              <img
                                src={item.featured_Image ? `${ImageURL}/${item.featured_Image}` : "/placeholder.svg"}
                                alt=""
                                draggable={false}
                                onDragStart={preventDragHandler}
                              />
                            </div>
                            <div className="EX-image-overlay">
                              <h3 className="EX-image-title">{item.title}</h3>
                            </div>
                            <div className="L-admin-controls" style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }} onClick={(e) => e.stopPropagation()}>
                              <UpdateButton onClick={() => setSelectedForEdit(item)} />
                              <Deletebutton onClick={() => handleDelete(item.id)} />
                            </div>
                          </div>
                        </div>
                      ))}
                </div>
              </div>

              <div className="EX-middle-section">
                <div className="EX-text-section">
                  <h2 className="EX-title">{ExploreData?.text ?? "Lorem"}</h2>
                  <p className="EX-description">{ExploreData?.altText ?? "Ipsum"}</p>
                </div>

                <div className="EX-middle-images">
                  {isEmpty
                    ? Array.from({ length: 2 }).map((_, i) => (
                        <EmptyCard key={`mid-empty-${i}`} className={`EX-card-${i + 3}`} />
                      ))
                    : Experiences.slice(3, 5).map((item, i) => (
                        <div
                          key={item.id}
                          className={`EX-image-card EX-card-${i + 3} EX-clickable`}
                          onClick={() => handleCardClick(item)}
                        >
                          <div className="EX-image-container">
                            <div className="EX-image-wrapper">
                              <img
                                src={item.featured_Image ? `${ImageURL}/${item.featured_Image}` : "/placeholder.svg"}
                                alt=""
                                draggable={false}
                                onDragStart={preventDragHandler}
                              />
                            </div>
                            <div className="EX-image-overlay">
                              <h3 className="EX-image-title">{item.title}</h3>
                            </div>
                            <div className="L-admin-controls" style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }} onClick={(e) => e.stopPropagation()}>
                              <UpdateButton onClick={() => setSelectedForEdit(item)} />
                              <Deletebutton onClick={() => handleDelete(item.id)} />
                            </div>
                          </div>
                        </div>
                      ))}
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {showAddModal && (
        <ExperienceForm
          onClose={() => setShowAddModal(false)}
        />
      )}

      {showEditModal && ExploreData && (
        <SectionForm
          item={ExploreData}
          onClose={() => setShowEditModal(false)}
        />
      )}

      {selectedForEdit && (
        <ExperienceForm
          item={selectedForEdit}
          onClose={() => setSelectedForEdit(null)}
        />
      )}
    </>
  )
}
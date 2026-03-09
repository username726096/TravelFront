"use client"
import type React from "react"
import { useState, useRef, useEffect, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search } from "lucide-react"
import { useNavigate } from "react-router-dom"
import "./experiencepage.css"
import useToaster from "../../Admin/AdminComponents/Toaster/useToaster"
import { useGetAllExperiencesQuery, useRemoveExperienceMutation, type ExperienceResponse } from "../../Query/Slice/Experience/ExperienceSlice"
import { useAppSelector } from "../../Query/Store/Store"
import { Crudbutton } from "../../Admin/AdminComponents/Buttons/Crudbutton"
import UpdateButton from "../../Admin/AdminComponents/Buttons/Updatebutton"
import { Deletebutton } from "../../Admin/AdminComponents/Buttons/Deletebutton"
import { ImageURL } from "../../Query/Url/baseURL"
import { ExperienceForm } from "../../Admin/Modals/Experience/ExperienceModal"
import { SectionForm } from "../../Admin/Modals/Section/SectionModal"


const swipeVariants = {
  enter: (direction: "next" | "prev") => ({
    x: direction === "next" ? 300 : -300,
    opacity: 0,
    position: "relative" as const,
  }),
  center: {
    x: 0,
    opacity: 1,
    position: "relative" as const,
  },
  exit: (direction: "next" | "prev") => ({
    x: direction === "next" ? -300 : 300,
    opacity: 0,
    position: "relative" as const,
  }),
}

export const ExperiencesPage = () => {
  const navigate = useNavigate()
  const { handleToast } = useToaster()

  const [isVisible, setIsVisible] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState<"next" | "prev">("next")
  const [searchQuery, setSearchQuery] = useState("")
  const [currentPage, setCurrentPage] = useState(1)

  // CRUD state
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedForEdit, setSelectedForEdit] = useState<ExperienceResponse | null>(null)
  const [showSectionEditModal, setShowSectionEditModal] = useState(false)

  const sectionRef = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const touchStartX = useRef<number | null>(null)

  // Fetch directly via RTK Query — invalidation handles refetch after mutations
  const { data: experiences = [] } = useGetAllExperiencesQuery()
  const [removeExperience] = useRemoveExperienceMutation()

  const Data = useAppSelector((state) => state.sections)
  const ExperienceData = Data?.sections?.find((x) => x.name === "Experiences")

  // ── helpers ──────────────────────────────────────────────────────────────────

  const scrollToGridTop = () => {
    if (gridRef.current) {
      const y = gridRef.current.getBoundingClientRect().top + window.pageYOffset - 100
      window.scrollTo({ top: y, behavior: "smooth" })
    }
  }

  // ── effects ───────────────────────────────────────────────────────────────────

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true) },
      { threshold: 0.2 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 480)
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  useEffect(() => { setCurrentPage(1) }, [searchQuery])
  useEffect(() => { setCurrentIndex(0) }, [searchQuery])

  // ── derived data ──────────────────────────────────────────────────────────────

  // Search across title and subtext — the only text fields on ExperienceResponse
  const filteredExperiences = useMemo(() => {
    if (!searchQuery.trim()) return experiences
    const q = searchQuery.toLowerCase()
    return experiences.filter(
      (exp) =>
        exp.title?.toLowerCase().includes(q) ||
        exp.subtext?.toLowerCase().includes(q)
    )
  }, [experiences, searchQuery])

  const itemsPerPage = 12
  const totalPages = Math.ceil(filteredExperiences.length / itemsPerPage)

  const paginatedExperiences = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredExperiences.slice(start, start + itemsPerPage)
  }, [filteredExperiences, currentPage])

  // ── handlers ─────────────────────────────────────────────────────────────────

  const handleCardClick = (exp: ExperienceResponse) => {
    navigate(`/Explore/${exp.id}`)
  }

  const preventDragHandler = (e: React.DragEvent<HTMLImageElement>) => e.preventDefault()

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    const diff = e.changedTouches[0].clientX - touchStartX.current
    if (diff > 50) swipeTo("prev")
    else if (diff < -50) swipeTo("next")
    touchStartX.current = null
  }

  const swipeTo = (dir: "next" | "prev") => {
    setDirection(dir)
    setCurrentIndex((prev) =>
      dir === "next"
        ? (prev + 1) % filteredExperiences.length
        : (prev - 1 + filteredExperiences.length) % filteredExperiences.length
    )
  }

  // removeExperience expects FormData — matching your slice definition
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

  // ── render ────────────────────────────────────────────────────────────────────

  return (
    <>
      <div className="EX2-experiences-wrapper">
        <section
          ref={sectionRef}
          className={`EX2-experiences ${isVisible ? "EX2-visible" : ""} ${
            !isMobile && totalPages > 1 ? "with-pagination" : ""
          }`}
        >
          {/* Top-level add button */}
          <div className="L-admin-controls">
            <Crudbutton onClick={() => setShowAddModal(true)} />
          </div>

          <div className="EX2-container">
            <div className="EX2-header">
              <h2 className="EX2-title">{ExperienceData?.text ?? "Our Experiences"}</h2>
              <p className="EX2-description">
                {ExperienceData?.altText ?? "Discover unforgettable journeys"}
              </p>
              {ExperienceData && (
                <div className="L-admin-controls EX2-section-edit">
                  <UpdateButton onClick={() => setShowSectionEditModal(true)} />
                </div>
              )}
            </div>

            <div className="EX2-search-section">
              <div className="EX2-search-container">
                <input
                  type="text"
                  placeholder="Search experiences…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="EX2-search-input"
                />
                <button className="EX2-search-button">
                  <Search className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="EX2-separator" />

            {/* Grid — desktop */}
            {!isMobile ? (
              <div ref={gridRef} className="EX2-experiences-grid">
                {paginatedExperiences.map((exp, index) => (
                  <div
                    key={exp.id}
                    className="EX2-experience-card EX2-clickable"
                    style={{ animationDelay: `${0.4 + index * 0.1}s`, position: "relative" }}
                    onClick={() => handleCardClick(exp)}
                  >
                    <div
                      className="L-admin-controls EX2-card-controls"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <UpdateButton onClick={() => setSelectedForEdit(exp)} />
                      <Deletebutton onClick={() => handleDelete(exp.id)} />
                    </div>

                    <div className="EX2-card-image">
                      <div className="EX2-image-wrapper">
                        <img
                          loading="lazy"
                          src={
                            exp.featured_Image
                              ? `${ImageURL}/${exp.featured_Image}`
                              : "/placeholder.svg"
                          }
                          alt={exp.title}
                          draggable={false}
                          onDragStart={preventDragHandler}
                        />
                      </div>
                    </div>

                    <div className="EX2-card-content">
                      <h3 className="EX2-card-title">{exp.title}</h3>
                      {/* {exp.subtext && (
                        <p className="EX2-card-subtext">{exp.subtext}</p>
                      )} */}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Mobile carousel */
              <div
                className="EX2-mobile-carousel"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                <AnimatePresence custom={direction} mode="wait">
                  {filteredExperiences.length > 0 && (
                    <motion.div
                      key={currentIndex}
                      className="EX2-experience-card EX2-mobile-card EX2-clickable"
                      custom={direction}
                      variants={swipeVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.4 }}
                      style={{ position: "relative" }}
                      onClick={() => handleCardClick(filteredExperiences[currentIndex])}
                    >
                      <div
                        className="L-admin-controls EX2-card-controls"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <UpdateButton
                          onClick={() => setSelectedForEdit(filteredExperiences[currentIndex])}
                        />
                        <Deletebutton
                          onClick={() => handleDelete(filteredExperiences[currentIndex].id)}
                        />
                      </div>

                      <div className="EX2-card-image">
                        <div className="EX2-image-wrapper">
                          <img
                            loading="lazy"
                            src={
                              filteredExperiences[currentIndex].featured_Image
                                ? `${ImageURL}/${filteredExperiences[currentIndex].featured_Image}`
                                : "/placeholder.svg"
                            }
                            alt={filteredExperiences[currentIndex].title}
                            draggable={false}
                            onDragStart={preventDragHandler}
                          />
                        </div>
                      </div>

                      <div className="EX2-card-content">
                        <h3 className="EX2-card-title">
                          {filteredExperiences[currentIndex].title}
                        </h3>
                        {filteredExperiences[currentIndex].subtext && (
                          <p className="EX2-card-subtext">
                            {filteredExperiences[currentIndex].subtext}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {filteredExperiences.length > 1 && (
                  <div className="EX2-mobile-counter">
                    {currentIndex + 1} / {filteredExperiences.length}
                  </div>
                )}
              </div>
            )}

            {filteredExperiences.length === 0 && (
              <div className="EX2-empty-state">No experiences found.</div>
            )}
          </div>
        </section>

        {/* Pagination — desktop only */}
        {!isMobile && totalPages > 1 && (
          <div className="EX2-pagination">
            <button
              onClick={() => {
                setCurrentPage((prev) => { const n = Math.max(prev - 1, 1); scrollToGridTop(); return n })
              }}
              disabled={currentPage === 1}
              className="EX2-pagination-button"
            >
              Prev
            </button>
            {[...Array(totalPages)].map((_, index) => (
              <button
                key={index}
                onClick={() => { setCurrentPage(index + 1); scrollToGridTop() }}
                className={`EX2-pagination-button ${currentPage === index + 1 ? "EX2-pagination-active" : ""}`}
              >
                {index + 1}
              </button>
            ))}
            <button
              onClick={() => {
                setCurrentPage((prev) => { const n = Math.min(prev + 1, totalPages); scrollToGridTop(); return n })
              }}
              disabled={currentPage === totalPages}
              className="EX2-pagination-button"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Modals */}
      {showAddModal && (
        <ExperienceForm onClose={() => setShowAddModal(false)} />
      )}

      {selectedForEdit && (
        <ExperienceForm
          item={selectedForEdit}
          onClose={() => setSelectedForEdit(null)}
        />
      )}

      {showSectionEditModal && ExperienceData && (
        <SectionForm
          item={ExperienceData}
          onClose={() => setShowSectionEditModal(false)}
        />
      )}
    </>
  )
}
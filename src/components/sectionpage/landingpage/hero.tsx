import type React from "react"
import { useState, useEffect, useRef } from "react"
import "./hero.css"
import rightarrow from "../../../assets/icon/rightarrow.png"
import leftarrow from "../../../assets/icon/leftarrow.png"
import { ImageURL } from "../../../Query/Url/baseURL"
import { useRemoveHomeSliderMutation, type HomeSliderItem } from "../../../Query/Slice/HomeSlider/HomeSlider"
import useToaster from "../../../Admin/AdminComponents/Toaster/useToaster"
import { Crudbutton } from "../../../Admin/AdminComponents/Buttons/Crudbutton"
import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton"
import { AddHomeSlider } from "../../../Admin/Modals/HomeSlider/AddHomeSlider"
import { EditHomeSlider } from "../../../Admin/Modals/HomeSlider/UpdateHomeSlider"
import { Deletebutton } from "../../../Admin/AdminComponents/Buttons/Deletebutton"


interface HeroProps {
  sliders: HomeSliderItem[];
}

export const Hero: React.FC<HeroProps> = ({ sliders }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [nextImageIndex, setNextImageIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [isVisible, setIsVisible] = useState(false)

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)

  const touchStartX = useRef(0)
  const touchEndX = useRef(0)
  const heroRef = useRef<HTMLDivElement>(null)

  const { handleToast } = useToaster()
  const [deleteSlider] = useRemoveHomeSliderMutation()

  const fallbackContent = [
    {
      image: "",
      text: "Travel With A Story",
      subText: "From Sacred Valleys\nTo Vibrant Festivals.",
    },
  ]

  const heroContent = sliders && sliders.length > 0
    ? sliders.map(slider => ({
        image: `${ImageURL}/${slider.image}`,
        text: slider.text || "",
        subText: slider.subText || "",
      }))
    : fallbackContent

  useEffect(() => {
    setIsVisible(true)
  }, [])

  // Auto-play slider
  useEffect(() => {
    if (!isAutoPlaying || heroContent.length <= 1) return

    const interval = setInterval(() => {
      const nextIndex = (currentImageIndex + 1) % heroContent.length
      setNextImageIndex(nextIndex)
      setIsTransitioning(true)

      setTimeout(() => {
        setCurrentImageIndex(nextIndex)
        setTimeout(() => setIsTransitioning(false), 500)
      }, 500)
    }, 5000)

    return () => clearInterval(interval)
  }, [isAutoPlaying, heroContent.length, currentImageIndex])

  const goToPrevious = () => {
    if (isTransitioning || heroContent.length <= 1) return
    const nextIndex = (currentImageIndex - 1 + heroContent.length) % heroContent.length
    setNextImageIndex(nextIndex)
    setIsTransitioning(true)
    setIsAutoPlaying(false)

    setTimeout(() => {
      setCurrentImageIndex(nextIndex)
      setTimeout(() => setIsTransitioning(false), 500)
    }, 500)
  }

  const goToNext = () => {
    if (isTransitioning || heroContent.length <= 1) return
    const nextIndex = (currentImageIndex + 1) % heroContent.length
    setNextImageIndex(nextIndex)
    setIsTransitioning(true)
    setIsAutoPlaying(false)

    setTimeout(() => {
      setCurrentImageIndex(nextIndex)
      setTimeout(() => setIsTransitioning(false), 500)
    }, 500)
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX
  }

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return
    const distance = touchStartX.current - touchEndX.current
    if (distance > 50) goToNext()
    else if (distance < -50) goToPrevious()
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    touchStartX.current = e.clientX
    setIsAutoPlaying(false)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (touchStartX.current === 0) return
    touchEndX.current = e.clientX
  }

  const handleMouseUp = () => {
    if (!touchStartX.current || !touchEndX.current) return
    const distance = touchStartX.current - touchEndX.current
    if (distance > 50) goToNext()
    else if (distance < -50) goToPrevious()
    touchStartX.current = 0
    touchEndX.current = 0
  }

  const handleDelete = async () => {
    const currentSlider = sliders[currentImageIndex]
    if (!currentSlider) return

    if (!window.confirm("Are you sure you want to delete this slider?")) return

    try {
      const result = await deleteSlider(currentSlider.id).unwrap()
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Slider deleted successfully")
        // Reset index if last item was deleted
        if (currentImageIndex >= sliders.length - 1) {
          setCurrentImageIndex(0)
        }
      } else {
        handleToast("error", result.message || "Failed to delete slider")
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }

  const currentContent = heroContent[currentImageIndex] || heroContent[0]
  const currentSlider = sliders?.[currentImageIndex]



  return (
    <>
      <section
        className={`H-hero-section ${isVisible ? "H-visible" : ""}`}
        ref={heroRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div className="H-hero-image-wrapper">
          <div className="H-hero-image-container">
            <img
              src={currentContent.image }
              alt={currentContent.text || "Hero image"}
              className={`H-hero-image H-current-image ${isTransitioning ? "H-transitioning" : ""}`}
              onError={(e) => {
                e.currentTarget.src = "/placeholder.svg"
              }}
            />

            {isTransitioning && (
              <img
                src={heroContent[nextImageIndex]?.image }
                alt={heroContent[nextImageIndex]?.text || "Hero image"}
                className="H-hero-image H-next-image H-entering"

              />
            )}

            <div className="H-hero-overlay"></div>
          </div>
        </div>

        <div className="H-hero-content-overlay">
          <div className="H-hero-content">
            <div className="H-hero-text">
              <p className="H-hero-subtitle">{currentContent.text}</p>
              <h1 className="H-hero-title">
                {currentContent.subText.split("\n").map((line, index) => (
                  <span key={index}>
                    {line}
                    {index < currentContent.subText.split("\n").length - 1 && <br />}
                  </span>
                ))}
              </h1>
            </div>
          </div>

          {heroContent.length > 1 && (
            <>
              <img
                src={leftarrow }
                alt="Previous"
                className="H-hero-arrow H-hero-arrow-left"
                onClick={goToPrevious}
                aria-label="Previous image"
              />
              <img
                src={rightarrow }
                alt="Next"
                className="H-hero-arrow H-hero-arrow-right"
                onClick={goToNext}
                aria-label="Next image"
              />
            </>
          )}
        </div>

 {/* Admin Controls */}
<div className="H-hero-bottom-space">
  <div className="H-hero-admin-controls">
      <Crudbutton onClick={() => setShowAddModal(true)} />
    {currentSlider && (
      <>
          <UpdateButton onClick={() => setShowEditModal(true)} />
          <Deletebutton onClick={handleDelete} />
      </>
    )}
  </div>
</div>
      </section>

   
      {showAddModal && (
        <AddHomeSlider onClose={() => setShowAddModal(false)} />
      )}

      {showEditModal && currentSlider && (
        <EditHomeSlider
          item={currentSlider}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </>
  )
}
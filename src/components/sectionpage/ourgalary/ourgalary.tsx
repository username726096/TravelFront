"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence, easeIn, easeOut } from "framer-motion"
import type { Variants } from "framer-motion"
import { useMediaQuery } from "react-responsive"
import { useNavigate } from "react-router-dom"
import "./ourgalary.css"
import type { GalleryResponse } from "../../../Query/Slice/Gallery/GallerySlice"
import { useAppSelector } from "../../../Query/Store/Store"
import { ImageURL } from "../../../Query/Url/baseURL"
import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton"
import { SectionForm } from "../../../Admin/Modals/Section/SectionModal"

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

const swipeConfidenceThreshold = 10000
const swipePower = (offset: number, velocity: number) => Math.abs(offset) * velocity

const imageVariants: Variants = {
  hidden: { scale: 0.8, opacity: 0, y: 30 },
  visible: (custom: number) => ({
    scale: 1,
    opacity: 1,
    y: 0,
    transition: {
      delay: custom * 0.1,
      duration: 0.8,
      ease: "easeOut",
    },
  }),
}

interface GalleryHomeProp {
  GalleryHomes: GalleryResponse[];
}

const DUMMY_IMAGE = "https://via.placeholder.com/400x400/e0e0e0/666666?text=Gallery+Image"

export const Gallery: React.FC<GalleryHomeProp> = ({ GalleryHomes }) => {
  const navigate = useNavigate()
  const [isVisible, setIsVisible] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(0)
  const [showEditModal, setShowEditModal] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const isMobileOrTablet = useMediaQuery({ maxWidth: 1024 })

  const Data = useAppSelector((state) => state.sections)
  const GalleryData = Data?.sections?.find((x) => x.name === "Gallery")

  const processedGalleryHomes = (() => {
    const maxItems = 13
    const items = GalleryHomes.slice(0, maxItems).map((item, index) => ({
      ...item,
      className: `G-image-${index + 1}`
    }))
    while (items.length < maxItems) {
      items.push({
        id: items.length + 1,
        image: DUMMY_IMAGE,
        className: `G-image-${items.length + 1}`,
        imageType: 0
      })
    }
    return items
  })()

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

  const paginate = (newDirection: number) => {
    setDirection(newDirection)
    setCurrentIndex((prev) => (prev + newDirection + processedGalleryHomes.length) % processedGalleryHomes.length)
  }

  const preventDragHandler = (e: React.DragEvent<HTMLImageElement>) => e.preventDefault()
  const handleDiscoverMoreClick = () => navigate("/gallery")

  return (
    <>
      <section ref={sectionRef} className={`G-gallery ${isVisible ? "G-visible" : ""}`}>

        {/* Admin Controls */}
        <div className="L-admin-controls">
          {GalleryData && (
            <UpdateButton onClick={() => setShowEditModal(true)} />
          )}
        </div>

        <div className="G-container">
          {!isMobileOrTablet ? (
            <>
              <div className="G-gallery-grid">
                {processedGalleryHomes.map((image, index) => (
                  <motion.div
                    key={image.id}
                    className={`G-image-container ${image.className}`}
                    custom={index}
                    initial="hidden"
                    animate={isVisible ? "visible" : "hidden"}
                    variants={imageVariants}
                  >
                    <img
                      src={image.image ? `${ImageURL}/${image.image}` : ""}
                      alt={""}
                      width={140}
                      height={140}
                      draggable={false}
                      onDragStart={preventDragHandler}
                    />
                  </motion.div>
                ))}
              </div>
              <div className="G-center-content">
                <h2 className="G-title">{GalleryData?.text ?? "No text"}</h2>
                <p className="G-description">{GalleryData?.altText ?? "NO AltText"}</p>
                <button className="G-discover-btn" onClick={handleDiscoverMoreClick}>
                  DISCOVER MORE
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="G-center-content">
                <h2 className="G-title">{GalleryData?.text ?? "No text"}</h2>
                <p className="G-description">{GalleryData?.altText ?? "NO AltText"}</p>
              </div>

              <div className="G-slider-container">
                <AnimatePresence initial={false} mode="wait" custom={direction}>
                  <motion.div
                    key={processedGalleryHomes[currentIndex].id}
                    className="G-slider-image"
                    custom={direction}
                    variants={swipeVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.5 }}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={1}
                    onDragEnd={(_, { offset, velocity }) => {
                      const swipe = swipePower(offset.x, velocity.x)
                      if (swipe < -swipeConfidenceThreshold) paginate(1)
                      else if (swipe > swipeConfidenceThreshold) paginate(-1)
                    }}
                  >
                    <img
                      src={processedGalleryHomes[currentIndex].image ? `${ImageURL}/${processedGalleryHomes[currentIndex].image}` : ""}
                      alt={""}
                      width={240}
                      height={300}
                      draggable={false}
                      onDragStart={preventDragHandler}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="G-mobile-btn-wrapper">
                <button className="G-discover-btn" onClick={handleDiscoverMoreClick}>
                  DISCOVER MORE
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {showEditModal && GalleryData && (
        <SectionForm
          item={GalleryData as any}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </>
  )
}
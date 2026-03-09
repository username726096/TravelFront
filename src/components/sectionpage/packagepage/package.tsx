
"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useNavigate } from "react-router-dom"

import "./package.css"
import type { PackageResponse} from "../../../Query/Slice/Package/PackageSlice"
import { useAppSelector } from "../../../Query/Store/Store"
import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton"
import { SectionForm } from "../../../Admin/Modals/Section/SectionModal"
import { ImageURL } from "../../../Query/Url/baseURL"

const swipeVariants = {
  enter: (direction: "next" | "prev") => ({
    x: direction === "next" ? 300 : -300,
    opacity: 0,
    position: "absolute",
  }),
  center: {
    x: 0,
    opacity: 1,
    position: "relative",
  },
  exit: (direction: "next" | "prev") => ({
    x: direction === "next" ? -300 : 300,
    opacity: 0,
    position: "absolute",
  }),
}

interface PackagesProps {
  packages: PackageResponse[]
}

export const Packages: React.FC<PackagesProps> = ({ packages }) => {
  const navigate = useNavigate()
  
  const [isVisible, setIsVisible] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState<"next" | "prev">("next")
  const sectionRef = useRef<HTMLElement>(null)
  const touchStartX = useRef<number | null>(null)

  const Data = useAppSelector((state) => state.sections)
  const PackageData = Data?.sections?.find(x => x.name === "Packages")
const [showEditModal, setShowEditModal] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true)
      },
      { threshold: 0.2 },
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


  const preventDragHandler = (e: React.DragEvent<HTMLImageElement>) => e.preventDefault()

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    const touchEndX = e.changedTouches[0].clientX
    const diff = touchEndX - touchStartX.current

    if (diff > 50) swipeTo("prev")
    else if (diff < -50) swipeTo("next")

    touchStartX.current = null
  }

  const swipeTo = (dir: "next" | "prev") => {
    setDirection(dir)
    setCurrentIndex((prev) =>
      dir === "next" ? (prev + 1) % packages.length : (prev - 1 + packages.length) % packages.length,
    )
  }

  const handleDiscoverClick = () => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual"
    }

    navigate("/packages")

    const forceScrollToTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" })
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0

      if (window.lenis) {
        window.lenis.scrollTo(0, { immediate: true })
      }
    }

    forceScrollToTop()
    setTimeout(forceScrollToTop, 0)
    setTimeout(forceScrollToTop, 50)
    setTimeout(forceScrollToTop, 100)
  }

  const handlePackageClick = (packageId: number) => {
    navigate(`/packages/${packageId}`)
  }

  const getImageUrl = (featureImage: string) => {
    if (featureImage) {
      return featureImage
    }
    return "/placeholder.svg"
  }

  return (
    <>
    <section ref={sectionRef} className={`P-packages ${isVisible ? "P-visible" : ""}`}>
      
        <div className="P-admin-controls">
        {PackageData && (
          <UpdateButton onClick={() => setShowEditModal(true)} />
        )}
      </div>
      <div className="P-container">
        <div className="P-header">
          <h2 className="P-title">{PackageData?.text || "Packages"}</h2>
          <p className="P-description">
            {PackageData?.altText || "Lorem"}
          </p>
        </div>

        {!isMobile ? (
          <div className="P-packages-grid">
            {packages.map((pkg, index) => (
              <div key={pkg.id} className={`P-package-card P-card-${index}`}>
                <div className="P-card-image">
                  <div
                    className="P-image-wrapper"
                    onClick={() => handlePackageClick(pkg.id)}
                    style={{ cursor: "pointer" }}
                  >
                    <img
                      src={getImageUrl(`${ImageURL}/${pkg.featureImage}`)}
                      alt={pkg.name}
                      draggable={false}
                      onDragStart={preventDragHandler}
                    />
                  </div>
                </div>
                <div className="P-card-content">
                  <h3 className="P-card-title">{pkg.name}</h3>
                  <p className="P-card-location">{pkg.duration_details_with_location}</p>
                  <div className="P-card-details">
                    <span className="P-card-price">${pkg.price}</span>
                    <span className="P-card-duration">{pkg.duration_details}</span>
                  </div>
                  {pkg.tourTypeName && <span className="P-card-tour-type">{pkg.tourTypeName}</span>}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="P-mobile-carousel" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
            <AnimatePresence custom={direction} mode="wait">
              <motion.div
                key={currentIndex}
                className="P-package-card P-mobile-card"
                custom={direction}
                variants={swipeVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.4 }}
              >
                <div className="P-card-image">
                  <div
                    className="P-image-wrapper"
                    onClick={() => handlePackageClick(packages[currentIndex].id)}
                    style={{ cursor: "pointer" }}
                  >
                    <img
                      src={getImageUrl(`${ImageURL}/${packages[currentIndex].featureImage}`)}
                      alt={packages[currentIndex].name}
                      draggable={false}
                      onDragStart={preventDragHandler}
                    />
                  </div>
                </div>
                <div className="P-card-content">
                  <h3 className="P-card-title">{packages[currentIndex].name}</h3>
                  <p className="P-card-location">{packages[currentIndex].duration_details_with_location}</p>
                  <div className="P-card-details">
                    <span className="P-card-price">${packages[currentIndex].price}</span>
                    <span className="P-card-duration">{packages[currentIndex].duration_details}</span>
                  </div>
                  {packages[currentIndex].tourTypeName && (
                    <span className="P-card-tour-type">{packages[currentIndex].tourTypeName}</span>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        <div className="P-button-container">
          <button className="P-discover-btn" onClick={handleDiscoverClick}>
            DISCOVER MORE
          </button>
        </div>
      </div>
    </section>
    {showEditModal && PackageData && (
      <SectionForm
        item={PackageData}
        onClose={() => setShowEditModal(false)}
      />
    )}
    </>
  )
}
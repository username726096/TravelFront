import type React from "react"
import { useState, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"

import "./destination.css"

import leftarrow from "../../../assets/icon/blackleftarrow.png"
import rightarrow from "../../../assets/icon/blackrightarrow.png"
import { useAppSelector } from "../../../Query/Store/Store"
import { ImageURL } from "../../../Query/Url/baseURL"
import type { PackageResponse } from "../../../Query/Slice/Package/PackageSlice"
import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton"
import { SectionForm } from "../../../Admin/Modals/Section/SectionModal"

const getItemsPerView = () => {
  if (typeof window !== "undefined" && window.innerWidth <= 1024) return 1
  return 3
}

interface DestinationImage {
  id: string
  image: string
  alt: string
  title: string
  tours: string
  destination: string
}
interface DestinationProps {
  packages: PackageResponse[];
}
export const EnhancedDestinations: React.FC<DestinationProps> = ({ packages }) => {
  const navigate = useNavigate()

  const [currentIndex, setCurrentIndex] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [itemsPerView, setItemsPerView] = useState(getItemsPerView())
  const [showEditModal, setShowEditModal] = useState(false)
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)
  const sectionRef = useRef<HTMLElement>(null)

  const Data = useAppSelector((state) => state.sections)
  const ourStorySection = Data?.sections?.find(x => x.name === "EnhancedDestinations")

 const packagesByDestination = packages.reduce<Record<string, { pkgs: typeof packages; displayName: string }>>((acc, pkg) => {
  const normalizedKey = pkg.destination.trim().toLowerCase()
  if (!acc[normalizedKey]) {
    acc[normalizedKey] = { pkgs: [], displayName: pkg.destination.trim() }
  }
  acc[normalizedKey].pkgs.push(pkg)
  return acc
}, {})

const destinationImages: DestinationImage[] = Object.entries(packagesByDestination).map(
  ([key, { pkgs, displayName }]) => ({
    id: key,
    image: pkgs[0]?.featureImage || "/placeholder.svg",
    alt: displayName,
    title: displayName,
    tours: `${pkgs.length} Tour${pkgs.length !== 1 ? 's' : ''}`,
    destination: displayName,
  })
)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true) },
      { threshold: 0.3 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const handleResize = () => setItemsPerView(getItemsPerView())
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const handleDiscoverMoreClick = () => navigate("/packages")

  const preventDragHandler = (e: React.DragEvent<HTMLImageElement>) => e.preventDefault()

  const goToPrevious = () => {
    if (isTransitioning) return
    setIsTransitioning(true)
    setCurrentIndex((prev) => prev === 0 ? 0 : prev - 1)
    setTimeout(() => setIsTransitioning(false), 500)
  }

  const goToNext = () => {
    if (isTransitioning) return
    setIsTransitioning(true)
    setCurrentIndex((prev) => {
      const maxIndex = Math.max(0, destinationImages.length - itemsPerView)
      return prev >= maxIndex ? 0 : prev + 1
    })
    setTimeout(() => setIsTransitioning(false), 500)
  }

  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.targetTouches[0].clientX }
  const handleTouchMove = (e: React.TouchEvent) => { touchEndX.current = e.targetTouches[0].clientX }
  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return
    const distance = touchStartX.current - touchEndX.current
    if (distance > 50) goToNext()
    else if (distance < -50) goToPrevious()
  }

  const handleMouseDown = (e: React.MouseEvent) => { touchStartX.current = e.clientX }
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

  const handleDestinationClick = (destination: string) => {
    navigate(`/packages?location=${encodeURIComponent(destination)}`)
  }

  return (
    <>
      <section
        ref={sectionRef}
        className={`ED1-enhanced-destinations ${isVisible ? "ED1-visible" : ""}`}
      >
        {/* Admin Controls */}
        <div className="L-admin-controls">
          {ourStorySection && (
            <UpdateButton onClick={() => setShowEditModal(true)} />
          )}
        </div>

        <div className="ED1-container">
          {/* Header Section */}
          <div className="ED1-header">
            <h2 className="ED1-title">{ourStorySection?.text ?? "Destinations"}</h2>
            <p className="ED1-description">{ourStorySection?.altText ?? "Explore our amazing destinations"}</p>
          </div>

          {/* Image Carousel */}
          <div className="ED1-carousel-section">
            <div
              className="ED1-carousel-container"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              <div
                className="ED1-carousel-wrapper"
                style={{ transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)` }}
              >
                {destinationImages.map((destination: DestinationImage, index: number) => (
                  <div key={destination.id} className={`ED1-destination-card ED1-card-${index}`}>
                    <div
                      className="ED1-image-container"
                      onClick={() => handleDestinationClick(destination.destination)}
                      style={{ cursor: "pointer" }}
                    >
                      <div className="ED1-image-wrapper">
                        <img
                          src={destination.image ? `${ImageURL}/${destination.image}` : "/placeholder.svg"}
                          alt={destination.alt}
                          draggable={false}
                          onDragStart={preventDragHandler}
                        />
                      </div>
                    </div>
                    <div className="ED1-card-content">
                      <h3 className="ED1-destination-title">{destination.title}</h3>
                      <p className="ED1-tours-count">{destination.tours}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Navigation Section */}
          <div className="ED1-navigation-section">
            <img
              src={leftarrow}
              alt="Previous"
              className="ED1-nav-arrow ED1-nav-left"
              onClick={goToPrevious}
              aria-label="Previous destinations"
            />
            <button
              className="ED1-discover-btn ED1-discover-btn-desktop"
              onClick={handleDiscoverMoreClick}
            >
              DISCOVER MORE
            </button>
            <img
              src={rightarrow}
              alt="Next"
              className="ED1-nav-arrow ED1-nav-right"
              onClick={goToNext}
              aria-label="Next destinations"
            />
          </div>

          {/* Mobile/Tablet Button */}
          <div className="ED1-mobile-discover-wrapper">
            <button
              className="ED1-discover-btn ED1-discover-btn-mobile"
              onClick={handleDiscoverMoreClick}
            >
              DISCOVER MORE
            </button>
          </div>
        </div>
      </section>

      {showEditModal && ourStorySection && (
        <SectionForm
          item={ourStorySection as any}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </>
  )
}
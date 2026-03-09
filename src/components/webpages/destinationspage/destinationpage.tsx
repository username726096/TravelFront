"use client"
import type React from "react"
import { useState, useRef, useEffect, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search } from 'lucide-react' // Import Search icon
import { useLocation, useNavigate } from "react-router-dom" // Import useNavigate
import "./destinationpage.css"
import image1 from "../../../assets/image/packagesSection/thiland1.png"
import image2 from "../../../assets/image/packagesSection/thiland2.png"
import image3 from "../../../assets/image/packagesSection/thiland3.png"
import image4 from "../../../assets/image/packagesSection/thiland4.png"
import image5 from "../../../assets/image/packagesSection/thiland5.png"
import image6 from "../../../assets/image/packagesSection/thiland6.png"
import image7 from "../../../assets/image/packagesSection/thiland7.png"
import image8 from "../../../assets/image/packagesSection/thiland8.png"
import image9 from "../../../assets/image/packagesSection/image9.png"
import image10 from "../../../assets/image/packagesSection/image10.png"
import image11 from "../../../assets/image/packagesSection/image12.png"
import image12 from "../../../assets/image/packagesSection/image11.png"
//Limited edition
import mustang from "../../../assets/image/mustang.png"
import janakpur from "../../../assets/image/janakpur.png"
import ktmvalley from "../../../assets/image/ktmvalley.png"
import everest from "../../../assets/image/mountaintop.png"
import annapurna from "../../../assets/image/annapurna.jpg"
import begnas from "../../../assets/image/begnastal.jpg"
//Destination
import bhutan from "../../../assets/image/destination/bhutan.png"
import indonesia from "../../../assets/image/destination/indonesia.png"
import london from "../../../assets/image/destination/london.png"
import nepal from "../../../assets/image/destination/nepal.jpg"
import norway from "../../../assets/image/destination/norway.jpg"
import tibbet from "../../../assets/image/destination/tibbet.jpg"


interface Package {
  id: number
  title: string
  tourCount: string // Changed from location/price/duration to tourCount
  image: string
  country: string
}

const packageData: Package[] = [
  {
    id: 1,
    title: "Bhaktapur",
    tourCount: "5 Tours",
    image: image1,
    country: "Nepal",
  },
  {
    id: 2,
    title: "Bhutan Gau",
    tourCount: "8 Tours",
    image: image2,
    country: "Bhutan",
  },
  {
    id: 3,
    title: "Bhutan",
    tourCount: "10 Tours",
    image: image3,
    country: "Bhutan",
  },
  {
    id: 4,
    title: "Nepal",
    tourCount: "6 Tours",
    image: image4,
    country: "Nepal",
  },
  {
    id: 5,
    title: "Thailand",
    tourCount: "12 Tours",
    image: image5,
    country: "Thailand",
  },
  {
    id: 6,
    title: "Dubai",
    tourCount: "4 Tours",
    image: image6,
    country: "Dubai",
  },
  {
    id: 7,
    title: "Kathmandu",
    tourCount: "15 Tours",
    image: image7,
    country: "Nepal",
  },
  {
    id: 8,
    title: "Pokhara",
    tourCount: "9 Tours",
    image: image8,
    country: "Nepal",
  },
  {
    id: 9,
    title: "Thimphu",
    tourCount: "7 Tours",
    image: image9,
    country: "Bhutan",
  },
  {
    id: 10,
    title: "Paro",
    tourCount: "5 Tours",
    image: image10,
    country: "Bhutan",
  },
  {
    id: 11,
    title: "Bangkok",
    tourCount: "11 Tours",
    image: image11,
    country: "Thailand",
  },
  {
    id: 12,
    title: "Phuket",
    tourCount: "8 Tours",
    image: image12,
    country: "Thailand",
  },
    {
    id: 13,
    title: "Phuket",
    tourCount: "8 Tours",
    image: mustang,
    country: "Thailand",
  },
    {
    id: 14,
    title: "Phuket",
    tourCount: "8 Tours",
    image: janakpur,
    country: "Thailand",
  },
    {
    id: 15,
    title: "Phuket",
    tourCount: "8 Tours",
    image: ktmvalley,
    country: "Thailand",
  },
    {
    id: 16,
    title: "Phuket",
    tourCount: "8 Tours",
    image: everest,
    country: "Thailand",
  },
    {
    id: 17,
    title: "Phuket",
    tourCount: "8 Tours",
    image: annapurna,
    country: "Thailand",
  },
    {
    id: 18,
    title: "Phuket",
    tourCount: "8 Tours",
    image: begnas,
    country: "Nepal",
  },
    {
    id: 19,
    title: "Phuket",
    tourCount: "8 Tours",
    image: bhutan,
    country: "Bhutan",
  },
    {
    id: 20,
    title: "Phuket",
    tourCount: "8 Tours",
    image: indonesia,
    country: "Nepal",
  },
    {
    id: 21,
    title: "Phuket",
    tourCount: "8 Tours",
    image: london,
    country: "Bhutan",
  },
    {
    id: 22,
    title: "Phuket",
    tourCount: "8 Tours",
    image: nepal,
    country: "Nepal",
  },
    {
    id: 23,
    title: "Phuket",
    tourCount: "8 Tours",
    image: norway,
    country: "Thailand",
  },
    {
    id: 24,
    title: "Phuket",
    tourCount: "8 Tours",
    image: tibbet,
    country: "Dubai",
  },

]

const countries = ["All", "Nepal", "Bhutan", "Thailand", "Dubai"]

const swipeVariants = {
  enter: (direction: "next" | "prev") => ({
    x: direction === "next" ? 300 : -300,
    opacity: 0,
    position: "relative",
  }),
  center: {
    x: 0,
    opacity: 1,
    position: "relative",
  },
  exit: (direction: "next" | "prev") => ({
    x: direction === "next" ? -300 : 300,
    opacity: 0,
    position: "relative",
  }),
}

export const DestinationPage = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [isVisible, setIsVisible] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState<"next" | "prev">("next")
  const [selectedCountry, setSelectedCountry] = useState("All")
  const scrollToGridTop = () => {
    if (gridRef.current) {
      const yOffset = -100
      const y = gridRef.current.getBoundingClientRect().top + window.pageYOffset + yOffset
      window.scrollTo({ top: y, behavior: "smooth" })
    }
  }

  const [searchQuery, setSearchQuery] = useState("")
  const sectionRef = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const touchStartX = useRef<number | null>(null)

  const handleCardClick = (_packageId: number) => {
    navigate(`/packages/`)
  }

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

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search)
    const filter = searchParams.get("filter")
    if (filter === "DestinationPages" && gridRef.current) {
      gridRef.current.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }, [location])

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

  const filteredDestinationPage = useMemo(() => {
    return packageData.filter((pkg) => {
      const matchesCountry = selectedCountry === "All" || pkg.country === selectedCountry

      const matchesSearch =
        pkg.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.country.toLowerCase().includes(searchQuery.toLowerCase())

      return matchesCountry && matchesSearch
    })
  }, [selectedCountry, searchQuery])

  const itemsPerPage = 12
  const [currentPage, setCurrentPage] = useState(1)
  const totalPages = Math.ceil(filteredDestinationPage.length / itemsPerPage)
  const paginatedDestinationPage = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredDestinationPage.slice(start, start + itemsPerPage)
  }, [filteredDestinationPage, currentPage])

  useEffect(() => {
    setCurrentPage(1)
  }, [selectedCountry, searchQuery])

  const swipeTo = (dir: "next" | "prev") => {
    setDirection(dir)
    setCurrentIndex((prev) =>
      dir === "next"
        ? (prev + 1) % filteredDestinationPage.length
        : (prev - 1 + filteredDestinationPage.length) % filteredDestinationPage.length,
    )
  }

  useEffect(() => {
    setCurrentIndex(0)
  }, [selectedCountry, searchQuery])

  return (
    <section ref={sectionRef} className={`DP1-DestinationPage ${isVisible ? "DP1-visible" : ""}`}>
      <div className="DP1-container">
        {/* Header */}
        <div className="DP1-header">
          <h2 className="DP1-title">Destination</h2>
          <p className="DP1-description">
            Discover Our Signature Travel Destinations. Explore handpicked journeys blending thrill, comfort, and
            authentic culture — all with seasonal perks you'll love.
          </p>
        </div>

        {/* Country Filter */}
        <div className="DP1-country-section">
          <div className="DP1-country-list">
            {countries.map((country, index) => (
              <span key={country}>
                <span
                  className={`DP1-country-text ${selectedCountry === country ? "DP1-active" : ""}`}
                  onClick={() => setSelectedCountry(country)}
                >
                  {country}
                </span>
                {index < countries.length - 1 && <span className="DP1-country-dot">•</span>}
              </span>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="DP1-search-section">
          <div className="DP1-search-container">
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="DP1-search-input"
            />
            <button className="DP1-search-button">
              <Search className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Separator */}
        <div className="DP1-separator"></div>

        {/* Grid or Carousel */}
        {!isMobile ? (
          <div ref={gridRef} className="DP1-DestinationPage-grid">
            {paginatedDestinationPage.map((pkg, index) => (
              <div
                key={pkg.id}
                className="DP1-package-card DP1-clickable"
                style={{ animationDelay: `${0.4 + index * 0.1}s` }}
                onClick={() => handleCardClick(pkg.id)}
              >
                <div className="DP1-card-image">
                  <div className="DP1-image-wrapper">
                    <img
                      loading="lazy"
                      src={pkg.image || "/placeholder.svg"}
                      alt={pkg.title}
                      draggable={false}
                      onDragStart={preventDragHandler}
                    />
                  </div>
                </div>
                <div className="DP1-card-content">
                  <h3 className="DP1-card-title">{pkg.title}</h3>
                  <p className="DP1-card-tour-count">{pkg.tourCount}</p>
                </div>
              </div>
            ))}
            {/* Pagination Controls */}
            {!isMobile && totalPages > 1 && (
              <div className="DP1-pagination">
                <button
                  onClick={() => {
                    setCurrentPage((prev) => {
                      const newPage = Math.max(prev - 1, 1)
                      scrollToGridTop()
                      return newPage
                    })
                  }}
                  disabled={currentPage === 1}
                  className="DP1-pagination-button"
                >
                  Prev
                </button>
                {[...Array(totalPages)].map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setCurrentPage(index + 1)
                      scrollToGridTop()
                    }}
                    className={`DP1-pagination-button ${currentPage === index + 1 ? "DP1-pagination-active" : ""}`}
                  >
                    {index + 1}
                  </button>
                ))}
                <button
                  onClick={() => {
                    setCurrentPage((prev) => {
                      const newPage = Math.min(prev + 1, totalPages)
                      scrollToGridTop()
                      return newPage
                    })
                  }}
                  disabled={currentPage === totalPages}
                  className="DP1-pagination-button"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="DP1-mobile-carousel" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
            <AnimatePresence custom={direction} mode="wait">
              {filteredDestinationPage.length > 0 && (
                <motion.div
                  key={currentIndex}
                  className="DP1-package-card DP1-mobile-card DP1-absolute-slide DP1-clickable"
                  custom={direction}
                  variants={swipeVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.4 }}
                  onClick={() => handleCardClick(filteredDestinationPage[currentIndex].id)}
                >
                  <div className="DP1-card-image">
                    <div className="DP1-image-wrapper">
                      <img
                        loading="lazy"
                        src={filteredDestinationPage[currentIndex].image || "/placeholder.svg"}
                        alt={filteredDestinationPage[currentIndex].title}
                        draggable={false}
                        onDragStart={preventDragHandler}
                      />
                    </div>
                  </div>
                  <div className="DP1-card-content">
                    <h3 className="DP1-card-title">{filteredDestinationPage[currentIndex].title}</h3>
                    <p className="DP1-card-tour-count">{filteredDestinationPage[currentIndex].tourCount}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* No Results */}
        {filteredDestinationPage.length === 0 && (
          <div className="text-center text-muted-foreground py-10">
            No DestinationPage found for the selected criteria.
          </div>
        )}
      </div>
    </section>
  )
}

"use client"

import type React from "react"
import { useState, useRef, useEffect, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useLocation, useNavigate } from "react-router-dom"
import "./trekpackage.css"

import image1 from "../../../../../assets/image/packagesSection/thiland1.png"
import image2 from "../../../../../assets/image/packagesSection/thiland2.png"
import image3 from "../../../../../assets/image/packagesSection/thiland3.png"
import image4 from "../../../../../assets/image/packagesSection/thiland4.png"
import image5 from "../../../../../assets/image/packagesSection/thiland5.png"
import image6 from "../../../../../assets/image/packagesSection/thiland6.png"
import image7 from "../../../../../assets/image/packagesSection/thiland7.png"
import image8 from "../../../../../assets/image/packagesSection/thiland8.png"
import image9 from "../../../../../assets/image/packagesSection/image9.png"
import image10 from "../../../../../assets/image/packagesSection/image10.png"
import image11 from "../../../../../assets/image/packagesSection/image12.png"
import image12 from "../../../../../assets/image/packagesSection/image11.png"

//Limited edition
import mustang from "../../../../../assets/image/mustang.png"
import janakpur from "../../../../../assets/image/janakpur.png"
import ktmvalley from "../../../../../assets/image/ktmvalley.png"
import everest from "../../../../../assets/image/mountaintop.png"
import annapurna from "../../../../../assets/image/annapurna.jpg"
import begnas from "../../../../../assets/image/begnastal.jpg"

//Destination
import bhutan from "../../../../../assets/image/destination/bhutan.png"
import indonesia from "../../../../../assets/image/destination/indonesia.png"
import london from "../../../../../assets/image/destination/london.png"
import nepal from "../../../../../assets/image/destination/nepal.jpg"
import norway from "../../../../../assets/image/destination/norway.jpg"
import tibbet from "../../../../../assets/image/destination/tibbet.jpg"

interface Package {
  id: number
  title: string
  location: string
  price: string
  duration: string
  image: string
  country: string
  category: string
}

const packageData: Package[] = [
  {
    id: 1,
    title: "Thailand Tour (4N/5D)",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$400",
    duration: "5 Days",
    image: image1,
    country: "Thailand",
    category: "Best Selling",
  },
  {
    id: 2,
    title: "Thailand Tour (4N/5D)",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$400",
    duration: "5 Days",
    image: image2,
    country: "Thailand",
    category: "Adventure",
  },
  {
    id: 3,
    title: "Thailand Tour (4N/5D)",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$400",
    duration: "5 Days",
    image: image3,
    country: "Thailand",
    category: "Cultural",
  },
  {
    id: 4,
    title: "Thailand Tour (4N/5D)",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$400",
    duration: "5 Days",
    image: image4,
    country: "Thailand",
    category: "Best Selling",
  },
  {
    id: 5,
    title: "Nepal Trek (7N/8D)",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$750",
    duration: "8 Days",
    image: image5,
    country: "Nepal",
    category: "Treks",
  },
  {
    id: 6,
    title: "Bhutan Cultural Journey (6N/7D)",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$900",
    duration: "7 Days",
    image: image6,
    country: "Bhutan",
    category: "Cultural",
  },
  {
    id: 7,
    title: "Dubai Desert Safari (3N/4D)",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$600",
    duration: "4 Days",
    image: image7,
    country: "Dubai",
    category: "Adventure",
  },
  {
    id: 8,
    title: "Limited Edition: Everest Base Camp (14N/15D)",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$2500",
    duration: "15 Days",
    image: image8,
    country: "Nepal",
    category: "Limited Editions",
  },
  {
    id: 9,
    title: "Family Fun in Thailand (5N/6D)",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$800",
    duration: "6 Days",
    image: image9,
    country: "Thailand",
    category: "Family",
  },
  {
    id: 10,
    title: "Group Tour: Annapurna Circuit (10N/11D)",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$1200",
    duration: "11 Days",
    image: image10,
    country: "Nepal",
    category: "Group",
  },
  {
    id: 11,
    title: "Private Retreat: Maldives (7N/8D)",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$3000",
    duration: "8 Days",
    image: image11,
    country: "Dubai",
    category: "Private",
  },
  {
    id: 12,
    title: "Destination: Bali Escape (6N/7D)",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$950",
    duration: "7 Days",
    image: image12,
    country: "Thailand",
    category: "Destinations",
  },
  {
    id: 13,
    title: "Limited Edition: Mustang Tour",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$400",
    duration: "5 Days",
    image: mustang,
    country: "Nepal",
    category: "Limited Editions",
  },
  {
    id: 14,
    title: "Limited Edition: Tour of Janakpur",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$400",
    duration: "5 Days",
    image: ktmvalley,
    country: "Nepal",
    category: "Limited Editions",
  },
  {
    id: 15,
    title: "Limited Edition: Cultural Tours in Ktm Valley",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$400",
    duration: "5 Days",
    image: janakpur,
    country: "Nepal",
    category: "Limited Editions",
  },
  {
    id: 16,
    title: "Limited Edition: Everest Base Camp Trek",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$800",
    duration: "15 Days",
    image: everest,
    country: "Nepal",
    category: "Limited Editions",
  },
  {
    id: 17,
    title: "Limited Edition: Annapurna Circuit",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$600",
    duration: "10 Days",
    image: annapurna,
    country: "Nepal",
    category: "Limited Editions",
  },
  {
    id: 18,
    title: "Limited Edition: Begnas Lake Retreat",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$900",
    duration: "3 Days",
    image: begnas,
    country: "Nepal",
    category: "Limited Editions",
  },
  {
    id: 19,
    title: "Destination: Maldives Private Escape",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$3000",
    duration: "8 Days",
    image: bhutan,
    country: "bhutan",
    category: "Destinations",
  },
  {
    id: 20,
    title: "Destination: Bali Cultural Tour",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$950",
    duration: "7 Days",
    image: nepal,
    country: "Nepal",
    category: "Destinations",
  },
  {
    id: 21,
    title: "Private: Luxury Bhutan Tour",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$4500",
    duration: "9 Days",
    image: indonesia,
    country: "Indonesia",
    category: "Private",
  },
  {
    id: 22,
    title: "Private: Luxury Bhutan Tour",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$4500",
    duration: "9 Days",
    image: london,
    country: "London",
    category: "Private",
  },
  {
    id: 23,
    title: "Private: Luxury Bhutan Tour",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$4500",
    duration: "9 Days",
    image: norway,
    country: "Norway",
    category: "Private",
  },
  {
    id: 24,
    title: "Private: Luxury Bhutan Tour",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$4500",
    duration: "9 Days",
    image: tibbet,
    country: "Tibbet",
    category: "Private",
  },
  {
    id: 25,
    title: "Limited Edition: Everest Base Camp (14N/15D)",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$2500",
    duration: "15 Days",
    image: image8,
    country: "Thailand",
    category: "Limited Editions",
  },
  {
    id: 26,
    title: "Limited Edition: Everest Base Camp (14N/15D)",
    location: "[2N Pattaya + 2N Bangkok]",
    price: "$2500",
    duration: "15 Days",
    image: image11,
    country: "Thailand",
    category: "Limited Editions",
  },
]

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

export const TrekPackage = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [isVisible, setIsVisible] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState<"next" | "prev">("next")
  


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
    if (filter === "Destinations" && gridRef.current) {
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

  // Simplified - just show all packages
  const filteredPackages = useMemo(() => {
    return packageData
  }, [])

  const itemsPerPage = 12
  const [currentPage] = useState(1)
  const paginatedPackages = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredPackages.slice(start, start + itemsPerPage)
  }, [filteredPackages, currentPage])

  const swipeTo = (dir: "next" | "prev") => {
    setDirection(dir)
    setCurrentIndex((prev) =>
      dir === "next"
        ? (prev + 1) % filteredPackages.length
        : (prev - 1 + filteredPackages.length) % filteredPackages.length,
    )
  }

 const handleDiscoverMoreClick = () => {
    navigate("/packages?filter=Treks")
  }

  return (
    <section ref={sectionRef} className={`TP2-packages ${isVisible ? "TP2-visible" : ""}`}>
      <div className="TP2-container">
        {/* Header */}
        <div className="TP2-header">
          <h2 className="TP2-title">Related Packages </h2>
          
        </div>

        
       

        {/* Grid or Carousel */}
        {!isMobile ? (
          <div ref={gridRef} className="TP2-packages-grid">
            {paginatedPackages.map((pkg, index) => (
              <div
                key={pkg.id}
                className="TP2-package-card TP2-clickable"
                style={{ animationDelay: `${0.4 + index * 0.1}s` }}
                onClick={() => handleCardClick(pkg.id)}
              >
                <div className="TP2-card-image">
                  <div className="TP2-image-wrapper">
                    <img
                      loading="lazy"
                      src={pkg.image || "/placeholder.svg"}
                      alt={pkg.title}
                      draggable={false}
                      onDragStart={preventDragHandler}
                    />
                  </div>
                </div>
                <div className="TP2-card-content">
                  <h3 className="TP2-card-title">{pkg.title}</h3>
                  <p className="TP2-card-location">{pkg.location}</p>
                  <div className="TP2-card-details">
                    <span className="TP2-card-price">{pkg.price}</span>
                    <span className="TP2-card-duration">{pkg.duration}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="TP2-mobile-carousel" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
            <AnimatePresence custom={direction} mode="wait">
              {filteredPackages.length > 0 && (
                <motion.div
                  key={currentIndex}
                  className="TP2-package-card TP2-mobile-card TP2-absolute-slide TP2-clickable"
                  custom={direction}
                  variants={swipeVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.4 }}
                  onClick={() => handleCardClick(filteredPackages[currentIndex].id)}
                >
                  <div className="TP2-card-image">
                    <div className="TP2-image-wrapper">
                      <img
                        loading="lazy"
                        src={filteredPackages[currentIndex].image || "/placeholder.svg"}
                        alt={filteredPackages[currentIndex].title}
                        draggable={false}
                        onDragStart={preventDragHandler}
                      />
                    </div>
                  </div>
                  <div className="TP2-card-content">
                    <h3 className="TP2-card-title">{filteredPackages[currentIndex].title}</h3>
                    <p className="TP2-card-location">{filteredPackages[currentIndex].location}</p>
                    <div className="TP2-card-details">
                      <span className="TP2-card-price">{filteredPackages[currentIndex].price}</span>
                      <span className="TP2-card-duration">{filteredPackages[currentIndex].duration}</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
        <div className="TP2-button-container" onClick={handleDiscoverMoreClick}>
          <button className="TP2-discover-btn">
            DISCOVER MORE
          </button>
        </div>
      </div>
    </section>
  )
}

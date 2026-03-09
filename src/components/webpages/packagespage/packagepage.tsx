"use client"
import type React from "react"
import { useState, useRef, useEffect, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search } from "lucide-react"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import "./packagepage.css"
import { useAppSelector } from "../../../Query/Store/Store"
import { useGetAllTourTypesQuery, useRemoveTourTypeMutation } from "../../../Query/Slice/TourType/TourTypeSlice"
import { useRemovePackageMutation, type PackageGetByIdDTO } from "../../../Query/Slice/Package/PackageSlice"
import { ImageURL } from "../../../Query/Url/baseURL"
import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton"
import { Crudbutton } from "../../../Admin/AdminComponents/Buttons/Crudbutton"
import { Deletebutton } from "../../../Admin/AdminComponents/Buttons/Deletebutton"
import { PackageForm } from "../../../Admin/Modals/Package/PackageModal"
import { TourTypeForm } from "../../../Admin/Modals/TourType/TourTypeModal"
import useToaster from "../../../Admin/AdminComponents/Toaster/useToaster"
import type { TourTypeResponse } from "../../../Query/Slice/TourType/TourTypeSlice"
import { setTourType } from "../../../Query/Slice/Package/Package"
import { useDispatch } from "react-redux"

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

export const PackagesPage = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const params = useParams<{ filter?: string; location?: string }>()
  const { handleToast } = useToaster()

  const [isVisible, setIsVisible] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState<"next" | "prev">("next")
  const [selectedCountry, setSelectedCountry] = useState("All")
  const [selectedFilter, setSelectedFilter] = useState("All")
  const [searchQuery, setSearchQuery] = useState("")
  const [currentPage, setCurrentPage] = useState(1)

  const [showAddPackageModal, setShowAddPackageModal] = useState(false)
  const [selectedPackageForEdit, setSelectedPackageForEdit] = useState<PackageGetByIdDTO | null>(null)

  const [showAddTourTypeModal, setShowAddTourTypeModal] = useState(false)
  const [selectedTourTypeForEdit, setSelectedTourTypeForEdit] = useState<TourTypeResponse | null>(null)

  const sectionRef = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const touchStartX = useRef<number | null>(null)

  const packages = useAppSelector((state) => state.package.Packages)
  const { data: TourTypes = [] } = useGetAllTourTypesQuery()
  const [removePackage] = useRemovePackageMutation()
  const [removeTourType] = useRemoveTourTypeMutation()

  const Data = useAppSelector((state) => state.sections)
  const PackageData = Data?.sections?.find((x) => x.name === "Packages")
  const dispatch = useDispatch()

  const scrollToGridTop = () => {
    if (gridRef.current) {
      const y = gridRef.current.getBoundingClientRect().top + window.pageYOffset - 100
      window.scrollTo({ top: y, behavior: "smooth" })
    }
  }

  useEffect(() => {
    if (TourTypes) dispatch(setTourType(TourTypes))
  }, [TourTypes, dispatch])

  useEffect(() => {
    if (params.filter && TourTypes.some((t) => t.title === params.filter)) {
      setSelectedFilter(params.filter)
    }
  }, [params.filter, TourTypes])

  useEffect(() => {
    if (params.location) {
      setSelectedCountry(params.location)
    }
  }, [params.location])

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search)
    const filterParam = searchParams.get("filter")
    if (filterParam && packages.some((x) => x.tourTypeName?.includes(filterParam))) {
      setSelectedFilter(filterParam)
    }
    const locationParam = searchParams.get("location")
    if (locationParam) {
      setSelectedCountry(locationParam)
    }
  }, [location.search, packages])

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

  const handleCardClick = (packageId: number) => navigate(`/packages/${packageId}`)
  const preventDragHandler = (e: React.DragEvent<HTMLImageElement>) => e.preventDefault()

  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX }
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    const diff = e.changedTouches[0].clientX - touchStartX.current
    if (diff > 50) swipeTo("prev")
    else if (diff < -50) swipeTo("next")
    touchStartX.current = null
  }

  const handleDeletePackage = async (id: number) => {
    try {
      const result = await removePackage(id).unwrap()
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Package deleted successfully")
      } else {
        handleToast("error", result.message || "Failed to delete package")
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }

  const handleDeleteTourType = async (id: number) => {
    try {
      const result = await removeTourType(id).unwrap()
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Tour type deleted successfully")
      } else {
        handleToast("error", result.message || "Failed to delete tour type")
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }

  const countries = useMemo(() => {
    const seen = new Map<string, string>()
    packages.forEach((pkg) => {
      if (pkg.destination) {
        const key = pkg.destination.trim().toLowerCase()
        if (!seen.has(key)) {
  const name = pkg.destination.trim()
  seen.set(key, name.charAt(0).toUpperCase() + name.slice(1).toLowerCase())
}
      }
    })
    const unique = Array.from(seen.values()).sort()
    return ["All", ...unique]
  }, [packages])

  const filteredPackages = useMemo(() => {
    return packages.filter((pkg) => {
      const matchesCountry =
        selectedCountry === "All" ||
        pkg.destination?.trim().toLowerCase() === selectedCountry.trim().toLowerCase()
      const matchesFilter = selectedFilter === "All" || pkg.tourTypeName === selectedFilter
      const matchesSearch = [pkg.name, pkg.destination, pkg.tourTypeName]
        .filter((field): field is string => field !== undefined && field !== null)
        .some((field) => field.toLowerCase().includes(searchQuery.toLowerCase()))
      return matchesCountry && matchesFilter && matchesSearch
    })
  }, [packages, selectedCountry, selectedFilter, searchQuery])

  const itemsPerPage = 12
  const totalPages = Math.ceil(filteredPackages.length / itemsPerPage)
  const paginatedPackages = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredPackages.slice(start, start + itemsPerPage)
  }, [filteredPackages, currentPage])

  useEffect(() => { setCurrentPage(1) }, [selectedCountry, selectedFilter, searchQuery])
  useEffect(() => { setCurrentIndex(0) }, [selectedCountry, selectedFilter, searchQuery])

  const swipeTo = (dir: "next" | "prev") => {
    setDirection(dir)
    setCurrentIndex((prev) =>
      dir === "next"
        ? (prev + 1) % filteredPackages.length
        : (prev - 1 + filteredPackages.length) % filteredPackages.length
    )
  }

  return (
    <>
      <div className="P1-packages-wrapper">
        <section
          ref={sectionRef}
          className={`P1-packages ${isVisible ? "P1-visible" : ""} ${!isMobile && totalPages > 1 ? "with-pagination" : ""}`}
        >
          <div className="L-admin-controls">
            <Crudbutton onClick={() => setShowAddPackageModal(true)} />
          </div>

          <div className="P1-container">
            <div className="P1-header">
              <h2 className="P1-title">{PackageData?.text ?? "NO text"}</h2>
              <p className="P1-description">{PackageData?.altText ?? "NO TEXT"}</p>
            </div>

            <div className="P1-country-section">
              <div className="P1-country-list">
                {countries.map((country, index) => (
                  <span key={country}>
                    <span
                      className={`P1-country-text ${selectedCountry.trim().toLowerCase() === country.trim().toLowerCase() ? "P1-active" : ""}`}
                      onClick={() => setSelectedCountry(country)}
                    >
                      {country}
                    </span>
                    {index < countries.length - 1 && <span className="P1-country-dot">•</span>}
                  </span>
                ))}
              </div>
            </div>

            <div className="P1-search-section">
              <div className="P1-search-container">
                <input
                  type="text"
                  placeholder="Search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="P1-search-input"
                />
                <button className="P1-search-button">
                  <Search className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="P1-separator"></div>

            <div className="P1-filter-section">
              <div className="L-admin-controls">
                <Crudbutton onClick={() => setShowAddTourTypeModal(true)} />
              </div>
              <div className="P1-filter-tabs">
                <button
                  className={`P1-filter-tab ${selectedFilter === "All" ? "P1-active" : ""}`}
                  onClick={() => setSelectedFilter("All")}
                >
                  All
                </button>
                {TourTypes.map((tourType) => (
                  <div key={tourType.id} style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <button
                      className={`P1-filter-tab ${selectedFilter === tourType.title ? "P1-active" : ""}`}
                      onClick={() => setSelectedFilter(tourType.title)}
                    >
                      {tourType.title}
                    </button>
                    <div className="L-admin-controls">
                      <UpdateButton onClick={() => setSelectedTourTypeForEdit(tourType)} />
                      <Deletebutton onClick={() => handleDeleteTourType(tourType.id)} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {!isMobile ? (
              <div ref={gridRef} className="P1-packages-grid">
                {paginatedPackages.map((pkg, index) => (
                  <div
                    key={pkg.id}
                    className="P1-package-card P1-clickable"
                    style={{ animationDelay: `${0.4 + index * 0.1}s`, position: "relative" }}
                    onClick={() => handleCardClick(pkg.id)}
                  >
                    <div
                      className="L-admin-controls"
                      style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }}
                    >
                      <UpdateButton onClick={() => setSelectedPackageForEdit(pkg as unknown as PackageGetByIdDTO)} />
                      <Deletebutton onClick={() => handleDeletePackage(pkg.id)} />
                    </div>
                    <div className="P1-card-image">
                      <div className="P1-image-wrapper">
                        <img
                          loading="lazy"
                          src={`${ImageURL}/${pkg.featureImage}` || "/placeholder.svg"}
                          alt={pkg.name}
                          draggable={false}
                          onDragStart={preventDragHandler}
                        />
                      </div>
                    </div>
                    <div className="P1-card-content">
                      <h3 className="P1-card-title">{pkg.name}</h3>
                      <p className="P1-card-location">{pkg.destination}</p>
                      <div className="P1-card-details">
                        <span className="P1-card-price">{pkg.price}</span>
                        <span className="P1-card-duration">{pkg.duration}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="P1-mobile-carousel" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
                <AnimatePresence custom={direction} mode="wait">
                  {filteredPackages.length > 0 && (
                    <motion.div
                      key={currentIndex}
                      className="P1-package-card P1-mobile-card P1-absolute-slide P1-clickable"
                      custom={direction}
                      variants={swipeVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.4 }}
                      style={{ position: "relative" }}
                      onClick={() => handleCardClick(filteredPackages[currentIndex].id)}
                    >
                      <div
                        className="L-admin-controls"
                        style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }}
                      >
                        <UpdateButton onClick={() => setSelectedPackageForEdit(filteredPackages[currentIndex] as unknown as PackageGetByIdDTO)} />
                        <Deletebutton onClick={() => handleDeletePackage(filteredPackages[currentIndex].id)} />
                      </div>
                      <div className="P1-card-image">
                        <div className="P1-image-wrapper">
                          <img
                            loading="lazy"
                            src={`${ImageURL}/${filteredPackages[currentIndex].featureImage}` || "/placeholder.svg"}
                            alt={filteredPackages[currentIndex].name}
                            draggable={false}
                            onDragStart={preventDragHandler}
                          />
                        </div>
                      </div>
                      <div className="P1-card-content">
                        <h3 className="P1-card-title">{filteredPackages[currentIndex].name}</h3>
                        <p className="P1-card-location">{filteredPackages[currentIndex].destination}</p>
                        <div className="P1-card-details">
                          <span className="P1-card-price">{filteredPackages[currentIndex].price}</span>
                          <span className="P1-card-duration">{filteredPackages[currentIndex].duration}</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {filteredPackages.length === 0 && (
              <div className="text-center text-muted-foreground py-10">
                No packages found for the selected criteria.
              </div>
            )}
          </div>
        </section>

        {!isMobile && totalPages > 1 && (
          <div className="P1-pagination">
            <button
              onClick={() => { setCurrentPage((prev) => { const n = Math.max(prev - 1, 1); scrollToGridTop(); return n }) }}
              disabled={currentPage === 1}
              className="P1-pagination-button"
            >
              Prev
            </button>
            {[...Array(totalPages)].map((_, index) => (
              <button
                key={index}
                onClick={() => { setCurrentPage(index + 1); scrollToGridTop() }}
                className={`P1-pagination-button ${currentPage === index + 1 ? "P1-pagination-active" : ""}`}
              >
                {index + 1}
              </button>
            ))}
            <button
              onClick={() => { setCurrentPage((prev) => { const n = Math.min(prev + 1, totalPages); scrollToGridTop(); return n }) }}
              disabled={currentPage === totalPages}
              className="P1-pagination-button"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {showAddPackageModal && (
        <PackageForm onClose={() => setShowAddPackageModal(false)} />
      )}

      {selectedPackageForEdit && (
        <PackageForm
          item={selectedPackageForEdit}
          onClose={() => setSelectedPackageForEdit(null)}
        />
      )}

      {showAddTourTypeModal && (
        <TourTypeForm onClose={() => setShowAddTourTypeModal(false)} />
      )}

      {selectedTourTypeForEdit && (
        <TourTypeForm
          item={selectedTourTypeForEdit}
          onClose={() => setSelectedTourTypeForEdit(null)}
        />
      )}
    </>
  )
}
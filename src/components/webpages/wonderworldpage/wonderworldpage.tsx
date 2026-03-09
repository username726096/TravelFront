"use client"
import type React from "react"
import { useState, useRef, useEffect, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search } from "lucide-react"
import { useLocation, useNavigate } from "react-router-dom"
import "./wonderworldpage.css"

import fallbackImg from "../../../assets/image/packagesSection/thiland1.png"
import calendarIcon from "../../../assets/icon/callender.png"
import userIcon from "../../../assets/icon/user.png"

import { useAppSelector } from "../../../Query/Store/Store"
import { useGetAllBlogTypesQuery } from "../../../Query/Slice/Blog/BlogType/BlogTypeSlice"
import { useRemoveBlogMutation, type BlogResponse } from "../../../Query/Slice/Blog/Blogs/BlogSlice"
import { ImageURL } from "../../../Query/Url/baseURL"
import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton"
import { Crudbutton } from "../../../Admin/AdminComponents/Buttons/Crudbutton"
import { Deletebutton } from "../../../Admin/AdminComponents/Buttons/Deletebutton"
import { BlogForm } from "../../../Admin/Modals/Blog/BlogModal"
import useToaster from "../../../Admin/AdminComponents/Toaster/useToaster"
import { setBlogTypes } from "../../../Query/Slice/Blog/BlogType/BlogType"
import { useDispatch } from "react-redux"

// ─── Single fallback shown when API returns no blogs ────────────────────────
const FALLBACK_BLOG: BlogResponse = {
  id: -1,
  title: "Trekking Through Time: Exploring the Annapurna Circuit",
  featured_Image: "",
  writer: "Alex Pandey",
  subText: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  createdAt: "Nov 15, 2025",
  blogTypeTitle: null,
  blogTypeID: null,
}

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



export const WonderWorld: React.FC = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { handleToast } = useToaster()

  const [isVisible, setIsVisible] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState<"next" | "prev">("next")
  const [selectedFilter, setSelectedFilter] = useState("All")
  const [searchQuery, setSearchQuery] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedForEdit, setSelectedForEdit] = useState<BlogResponse | null>(null)

  const sectionRef = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const touchStartX = useRef<number | null>(null)
const dispatch = useDispatch();
  const [removeBlog] = useRemoveBlogMutation()
  const { data: blogTypes = [] } = useGetAllBlogTypesQuery()
  
  useEffect(() => {
    if (blogTypes) dispatch(setBlogTypes(blogTypes));
  }, [blogTypes, dispatch]);

  const Data = useAppSelector((state) => state.sections)
  const Blogs = useAppSelector((state) => state.Blog.Blogs)

  const BlogData = Data?.sections?.find((x) => x.name === "WanderWords")

console.log(BlogData)
  const isFallback = Blogs.length === 0
  const activeBlogs = isFallback ? [FALLBACK_BLOG] : Blogs

  const filters = useMemo(() => ["All", ...blogTypes.map((t) => t.title)], [blogTypes])

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const filterParam = params.get("filter")
    if (filterParam && filters.includes(filterParam)) {
      setSelectedFilter(filterParam)
    }
  }, [location.search, filters])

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

  const scrollToGridTop = () => {
    if (gridRef.current) {
      const y = gridRef.current.getBoundingClientRect().top + window.pageYOffset - 100
      window.scrollTo({ top: y, behavior: "smooth" })
    }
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

  const handleCardClick = (id: number) => {
    if (isFallback) return
    navigate(`/blog-details/${id}`)
  }

  const handleDelete = async (id: number) => {
    try {

      const result = await removeBlog(id).unwrap()
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Blog deleted successfully")
      } else {
        handleToast("error", result.message || "Failed to delete blog")
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }

  const getImage = (blog: BlogResponse) =>
    blog.featured_Image ? `${ImageURL}/${blog.featured_Image}` : fallbackImg

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ""
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short", day: "numeric", year: "numeric",
      })
    } catch {
      return dateStr
    }
  }

  // ─── Filtering & pagination ──────────────────────────────────────────────
  const filteredBlogs = useMemo(() => {
    return activeBlogs.filter((blog) => {
      const matchesFilter = selectedFilter === "All" || blog.blogTypeTitle === selectedFilter
      const matchesSearch =
        blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.writer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (blog.blogTypeTitle ?? "").toLowerCase().includes(searchQuery.toLowerCase())
      return matchesFilter && matchesSearch
    })
  }, [activeBlogs, selectedFilter, searchQuery])

  const itemsPerPage = 12
  const totalPages = Math.ceil(filteredBlogs.length / itemsPerPage)

  const paginatedBlogs = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredBlogs.slice(start, start + itemsPerPage)
  }, [filteredBlogs, currentPage])

  useEffect(() => { setCurrentPage(1) }, [selectedFilter, searchQuery])
  useEffect(() => { setCurrentIndex(0) }, [selectedFilter, searchQuery])

  const swipeTo = (dir: "next" | "prev") => {
    setDirection(dir)
    setCurrentIndex((prev) =>
      dir === "next"
        ? (prev + 1) % filteredBlogs.length
        : (prev - 1 + filteredBlogs.length) % filteredBlogs.length
    )
  }

  return (
    <>
      <section
        ref={sectionRef}
        className={`WWP-WonderWorlds ${isVisible ? "WWP-visible" : ""} ${!isMobile && totalPages > 1 ? "with-pagination" : ""}`}
      >
        {/* Admin Controls */}
        <div className="L-admin-controls">
          <Crudbutton onClick={() => setShowAddModal(true)} />
        </div>

        <div className="WWP-container">
          {/* Header */}
          <div className="WWP-header">
            <h2 className="WWP-title">{BlogData?.text ?? "lorem"}</h2>
            <p className="WWP-description">{BlogData?.altText ?? "Ipsum"}</p>
          </div>

          {/* Search */}
          <div className="WWP-search-section">
            <div className="WWP-search-container">
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="WWP-search-input"
              />
              <button className="WWP-search-button">
                <Search className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Separator */}
          <div className="WWP-separator"></div>

          {/* Filter Tabs — dynamic from BlogType API */}
          <div className="WWP-filter-section">
            <div className="WWP-filter-tabs">
              {filters.map((filter) => (
                <button
                  key={filter}
                  className={`WWP-filter-tab ${selectedFilter === filter ? "WWP-active" : ""}`}
                  onClick={() => setSelectedFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Grid or Carousel */}
          {!isMobile ? (
            <>
              <div ref={gridRef} className="WWP-WonderWorlds-grid">
                {paginatedBlogs.map((blog, index) => (
                  <div
                    key={blog.id}
                    className="WWP-package-card WWP-clickable"
                    style={{ animationDelay: `${0.4 + index * 0.1}s`, position: "relative" }}
                    onClick={() => handleCardClick(blog.id)}
                  >
                    {/* CRUD buttons outside card click area via stopPropagation in button components */}
                    {!isFallback && (
                      <div
                        className="L-admin-controls"
                        style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }}
                      >
                        <UpdateButton onClick={() => setSelectedForEdit(blog)} />
                        <Deletebutton onClick={() => handleDelete(blog.id)} />
                      </div>
                    )}
                    <div className="WWP-card-image">
                      <div className="WWP-image-wrapper">
                        <img
                          loading="lazy"
                          src={getImage(blog)}
                          alt={blog.title}
                          draggable={false}
                          onDragStart={preventDragHandler}
                        />
                      </div>
                    </div>
                    <div className="WWP-card-content">
                      <div className="WWP-card-meta">
                        <div className="WWP-meta-item">
                          <img src={calendarIcon} alt="Date" className="WWP-meta-icon" />
                          <span className="WWP-meta-text">{formatDate(blog.createdAt)}</span>
                        </div>
                        <div className="WWP-meta-item">
                          <img src={userIcon} alt="Author" className="WWP-meta-icon" />
                          <span className="WWP-meta-text">{blog.writer}</span>
                        </div>
                      </div>
                      <h3 className="WWP-card-title">{blog.title}</h3>
                    </div>
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="WWP-pagination">
                  <button
                    onClick={() => {
                      setCurrentPage((prev) => { const n = Math.max(prev - 1, 1); scrollToGridTop(); return n })
                    }}
                    disabled={currentPage === 1}
                    className="WWP-pagination-button"
                  >
                    Prev
                  </button>
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => { setCurrentPage(i + 1); scrollToGridTop() }}
                      className={`WWP-pagination-button ${currentPage === i + 1 ? "WWP-pagination-active" : ""}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      setCurrentPage((prev) => { const n = Math.min(prev + 1, totalPages); scrollToGridTop(); return n })
                    }}
                    disabled={currentPage === totalPages}
                    className="WWP-pagination-button"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="WWP-mobile-carousel" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
              <AnimatePresence custom={direction} mode="wait">
                {filteredBlogs.length > 0 && (
                  <motion.div
                    key={currentIndex}
                    className="WWP-package-card WWP-mobile-card WWP-absolute-slide WWP-clickable"
                    custom={direction}
                    variants={swipeVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.4 }}
                    style={{ position: "relative" }}
                    onClick={() => handleCardClick(filteredBlogs[currentIndex].id)}
                  >
                    {!isFallback && (
                      <div
                        className="L-admin-controls"
                        style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }}
                      >
                        <UpdateButton onClick={() => setSelectedForEdit(filteredBlogs[currentIndex])} />
                        <Deletebutton onClick={() => handleDelete(filteredBlogs[currentIndex].id)} />
                      </div>
                    )}
                    <div className="WWP-card-image">
                      <div className="WWP-image-wrapper">
                        <img
                          loading="lazy"
                          src={getImage(filteredBlogs[currentIndex])}
                          alt={filteredBlogs[currentIndex].title}
                          draggable={false}
                          onDragStart={preventDragHandler}
                        />
                      </div>
                    </div>
                    <div className="WWP-card-content">
                      <div className="WWP-card-meta">
                        <div className="WWP-meta-item">
                          <img src={calendarIcon} alt="Date" className="WWP-meta-icon" />
                          <span className="WWP-meta-text">{formatDate(filteredBlogs[currentIndex].createdAt)}</span>
                        </div>
                        <div className="WWP-meta-item">
                          <img src={userIcon} alt="Author" className="WWP-meta-icon" />
                          <span className="WWP-meta-text">{filteredBlogs[currentIndex].writer}</span>
                        </div>
                      </div>
                      <h3 className="WWP-card-title">{filteredBlogs[currentIndex].title}</h3>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {filteredBlogs.length === 0 && (
            <div className="text-center text-muted-foreground py-10">
              No articles found for the selected criteria.
            </div>
          )}
        </div>
      </section>

      {showAddModal && (
        <BlogForm onClose={() => setShowAddModal(false)} />
      )}

      {selectedForEdit && (
        <BlogForm
          item={selectedForEdit}
          onClose={() => setSelectedForEdit(null)}
        />
      )}
    </>
  )
}
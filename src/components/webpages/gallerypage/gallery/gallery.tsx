'use client'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './gallery.css'

import leftArrowImage from "../../../../assets/icon/leftarrow.png"
import rightArrowImage from "../../../../assets/icon/rightarrow.png"

import { useAppSelector } from "../../../../Query/Store/Store"
import { useRemoveGalleryMutation } from "../../../../Query/Slice/Gallery/GallerySlice"
import {
  useGetAllImageTypesQuery,
  useRemoveImageTypeMutation,
  type ResponseImageTypeDTO,
} from "../../../../Query/Slice/ImageType/ImageTypeSlice"
import { ImageURL, VideoURL } from "../../../../Query/Url/baseURL"
import { Crudbutton } from "../../../../Admin/AdminComponents/Buttons/Crudbutton"
import { Deletebutton } from "../../../../Admin/AdminComponents/Buttons/Deletebutton"
import UpdateButton from "../../../../Admin/AdminComponents/Buttons/Updatebutton"
import { GalleryForm } from "../../../../Admin/Modals/Gallery/GalleryModal"
import useToaster from "../../../../Admin/AdminComponents/Toaster/useToaster"
import { ImageTypeForm } from '../../../../Admin/Modals/ImageType/Imagetypemodal'

interface GalleryImage {
  id: string
  src: string
  alt: string
  isVideo: boolean
}

export const MasonryGallery = () => {
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null)
  const [direction, setDirection] = useState(0)
  const [scrollPosition, setScrollPosition] = useState(0)
  const [selectedFilter, setSelectedFilter] = useState<string>("All")
  const [mediaType, setMediaType] = useState<"image" | "video">("image")
  const [showAddModal, setShowAddModal] = useState(false)
  const [showAddTypeModal, setShowAddTypeModal] = useState(false)
  const [selectedTypeForEdit, setSelectedTypeForEdit] = useState<ResponseImageTypeDTO | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const { handleToast } = useToaster()
  const [removeGallery] = useRemoveGalleryMutation()
  const [removeImageType] = useRemoveImageTypeMutation()
  const { data: imageTypes = [] } = useGetAllImageTypesQuery()

  const Images = useAppSelector((state) => state.gallery.Images)
  const Videos = useAppSelector((state) => state.gallery.Videos)

  const activeMedia = mediaType === "image" ? Images : Videos

  const filteredMedia = selectedFilter === "All"
    ? activeMedia
    : activeMedia.filter((item) => {
        const matchedType = imageTypes.find((t) => t.title === selectedFilter)
        return matchedType ? item.imageType === matchedType.id : true
      })

  const displayImages: GalleryImage[] = filteredMedia.map((item) => ({
    id: item.id.toString(),
    src: item.image
      ? `${mediaType === "video" ? VideoURL : ImageURL}/${item.image}`
      : "",
    alt: item.image ?? "Gallery item",
    isVideo: mediaType === "video",
  }))

  // Reset filter tab + lightbox when switching media type
  useEffect(() => {
    setSelectedFilter("All")
    setSelectedImageIndex(null)
  }, [mediaType])

  useEffect(() => {
    setSelectedImageIndex(null)
  }, [selectedFilter])

  useEffect(() => {
    const lenis = (window as any).lenis
    const container = containerRef.current
    if (!container) return

    if (selectedImageIndex !== null) {
      setScrollPosition(container.scrollTop)
      container.style.overflow = 'hidden'
      if (lenis) lenis.stop()
    } else {
      container.style.overflow = ''
      container.scrollTop = scrollPosition
      if (lenis) lenis.start()
    }
  }, [selectedImageIndex])

  const handleDeleteImage = async (id: number) => {
    try {
      const result = await removeGallery(id).unwrap()
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Deleted successfully")
        if (selectedImageIndex !== null) setSelectedImageIndex(null)
      } else {
        handleToast("error", result.message || "Failed to delete")
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }

  const handleDeleteImageType = async (id: number) => {
    try {
      const result = await removeImageType(id).unwrap()
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Image type deleted successfully")
        if (selectedFilter !== "All") setSelectedFilter("All")
      } else {
        handleToast("error", result.message || "Failed to delete image type")
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }

  const openModal = (index: number) => setSelectedImageIndex(index)
  const closeModal = () => setSelectedImageIndex(null)

  const goToPrevious = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (selectedImageIndex === null) return
    setDirection(-1)
    setSelectedImageIndex(
      selectedImageIndex === 0 ? displayImages.length - 1 : selectedImageIndex - 1
    )
  }

  const goToNext = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (selectedImageIndex === null) return
    setDirection(1)
    setSelectedImageIndex(
      selectedImageIndex === displayImages.length - 1 ? 0 : selectedImageIndex + 1
    )
  }

  const slideVariants = {
    enter: (direction: number) => ({ x: direction > 0 ? 1000 : -1000, opacity: 0 }),
    center: { zIndex: 1, x: 0, opacity: 1 },
    exit: (direction: number) => ({ zIndex: 0, x: direction < 0 ? 1000 : -1000, opacity: 0 }),
  }

  const swipeConfidenceThreshold = 10000
  const swipePower = (offset: number, velocity: number) => Math.abs(offset) * velocity

  return (
    <>
      <div ref={containerRef} className="GG1-container GG1-padding-horizontal GG1-padding-vertical-large">

        {/* Admin controls */}
        <div className="L-admin-controls" style={{ marginBottom: 16 }}>
          <Crudbutton onClick={() => setShowAddModal(true)} />
        </div>

        {/* Controls row: media toggle select + type filter tabs */}
        <div className="GG1-controls-row">
          <div className="L-admin-controls" style={{ marginBottom: 16 }}>
            <Crudbutton onClick={() => setShowAddTypeModal(true)} />
          </div>

          {/* Image / Video select */}
          <div className="GG1-media-select-wrapper">
            <select
              className="GG1-media-select"
              value={mediaType}
              onChange={(e) => setMediaType(e.target.value as "image" | "video")}
            >
              <option value="image">Images</option>
              <option value="video">Videos</option>
            </select>
          </div>

          {/* Type filter tabs */}
          <div className="GG1-filter-section">
            <button
              className={`GG1-filter-tab ${selectedFilter === "All" ? "GG1-active" : ""}`}
              onClick={() => setSelectedFilter("All")}
            >
              All
            </button>

            {imageTypes.map((imageType) => (
              <div key={imageType.id} className="GG1-filter-tab-group">
                <button
                  className={`GG1-filter-tab ${selectedFilter === imageType.title ? "GG1-active" : ""}`}
                  onClick={() => setSelectedFilter(imageType.title)}
                >
                  {imageType.title}
                </button>
                <div className="L-admin-controls">
                  <UpdateButton onClick={() => setSelectedTypeForEdit(imageType)} />
                  <Deletebutton onClick={() => handleDeleteImageType(imageType.id)} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Empty state */}
        {displayImages.length === 0 && (
          <p className="GG1-empty-state">
            No {mediaType === "image" ? "images" : "videos"} found
            {selectedFilter !== "All" ? ` in "${selectedFilter}"` : ""}.
          </p>
        )}

        {/* Grid */}
        <div className="GG1-grid">
          {displayImages.map((item, index) => (
            <div
              key={item.id}
              className="GG1-grid-item GG1-clickable GG1-hover-group"
              style={{ position: "relative", cursor: "pointer" }}
              onClick={() => openModal(index)}
            >
              <div
                className="L-admin-controls"
                style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }}
              >
                <Deletebutton onClick={() => handleDeleteImage(Number(item.id))} />
              </div>
              <button
  onClick={(e) => { e.stopPropagation(); closeModal(); }}
  className="GG1-position-fixed GG1-close-button GG1-clickable GG1-smooth-transform"
  aria-label="Close"
>
  &#x2715;
</button>
              <div className="GG1-position-relative GG1-hide-overflow GG1-rounded-corners GG1-shadow-medium GG1-hover-shadow-large GG1-smooth-shadow GG1-animation-medium">
                {item.isVideo ? (
                  <video
                    src={item.src}
                    className="GG1-full-width GG1-auto-height GG1-image-cover"
                    muted
                    preload="metadata"
                  />
                ) : (
                  <img
                    src={item.src}
                    alt={item.alt}
                    className="GG1-full-width GG1-auto-height GG1-image-cover GG1-scale-on-hover GG1-smooth-transform GG1-animation-medium"
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Lightbox */}
        <AnimatePresence initial={false} custom={direction}>
          {selectedImageIndex !== null && displayImages[selectedImageIndex] && (
            <motion.div
              className="GG1-position-fixed GG1-fill-screen GG1-background-black GG1-background-dark-overlay GG1-flex-container GG1-center-items GG1-center-content GG1-layer-top GG1-padding-all"
              onClick={closeModal}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <button
                onClick={goToPrevious}
                className="GG1-position-fixed GG1-left-arrow-fixed GG1-center-vertical-fixed GG1-arrow-button GG1-clickable GG1-smooth-transform"
              >
                <img src={leftArrowImage} alt="Previous image" className="GG1-arrow-image" />
              </button>

              <button
                onClick={goToNext}
                className="GG1-position-fixed GG1-right-arrow-fixed GG1-center-vertical-fixed GG1-arrow-button GG1-clickable GG1-smooth-transform"
              >
                <img src={rightArrowImage} alt="Next image" className="GG1-arrow-image" />
              </button>

              <div className="GG1-position-relative GG1-modal-max-width GG1-full-height">
                <div>

                </div>
                {displayImages[selectedImageIndex].isVideo ? (
                  <video
                    src={displayImages[selectedImageIndex].src}
                    className="GG1-modal-image"
                    controls
                    autoPlay
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <motion.img
                    key={selectedImageIndex}
                    src={displayImages[selectedImageIndex].src}
                    alt={displayImages[selectedImageIndex].alt}
                    className="GG1-modal-image"
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ x: { type: "spring", stiffness: 300, damping: 30 }, opacity: { duration: 0.2 } }}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={1}
                    onDragEnd={(e, { offset, velocity }) => {
                      const swipe = swipePower(offset.x, velocity.x)
                      if (swipe < -swipeConfidenceThreshold) goToNext(e as any)
                      else if (swipe > swipeConfidenceThreshold) goToPrevious(e as any)
                    }}
                  />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {showAddModal && (
        <GalleryForm onClose={() => setShowAddModal(false)} />
      )}

      {showAddTypeModal && (
        <ImageTypeForm onClose={() => setShowAddTypeModal(false)} />
      )}

      {selectedTypeForEdit && (
        <ImageTypeForm
          item={selectedTypeForEdit}
          onClose={() => setSelectedTypeForEdit(null)}
        />
      )}
    </>
  )
}
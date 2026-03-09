"use client"
import { useState, useEffect, useRef } from "react"
import "./safaripage.css"
import type { ExperienceDetailsResponse } from "../../../Query/Slice/Experience/ExperienceDetailsSlice"
import type { ExperienceResponse } from "../../../Query/Slice/Experience/ExperienceSlice"
import { useRemoveExperienceMutation } from "../../../Query/Slice/Experience/ExperienceSlice"
import { ImageURL } from "../../../Query/Url/baseURL"
import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton"
import { Deletebutton } from "../../../Admin/AdminComponents/Buttons/Deletebutton"
import { ExperienceForm } from "../../../Admin/Modals/Experience/ExperienceModal"
import useToaster from "../../../Admin/AdminComponents/Toaster/useToaster"

interface SafariHeroProps {
  experienceDetails: ExperienceDetailsResponse | null | undefined
}

export const SafariHero = ({ experienceDetails }: SafariHeroProps) => {
  const [isVisible, setIsVisible] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)

  const { handleToast } = useToaster()
  const [removeExperience] = useRemoveExperienceMutation()

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true) },
      { threshold: 0.2 }
    )
    if (heroRef.current) observer.observe(heroRef.current)
    return () => observer.disconnect()
  }, [])

  const handleDelete = async () => {
    if (!experienceDetails?.id) return
    try {
      const result = await removeExperience(experienceDetails.id).unwrap()
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Experience deleted successfully")
      } else {
        handleToast("error", result.message || "Failed to delete experience")
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }


  const experienceItem: ExperienceResponse | undefined = experienceDetails
    ? {
        id: experienceDetails.id,
        title: experienceDetails.title ?? "",
        subtext: experienceDetails.subtext ?? "",
        featured_Image: experienceDetails.image ?? "",
      }
    : undefined

  const image = experienceDetails?.image
    ? `${ImageURL}/${experienceDetails.image}`
    : "/placeholder.svg"

  return (
    <>
      <section
        className={`SP1-hero-section ${isVisible ? "SP1-visible" : ""}`}
        ref={heroRef}
        style={{ position: "relative" }}
      >
        {/* Admin Controls */}
        <div
          className="L-admin-controls"
          style={{ position: "absolute", top: 16, right: 16, zIndex: 10 }}
        >
          <UpdateButton onClick={() => setShowEditModal(true)} />
          <Deletebutton onClick={handleDelete} />
        </div>

        <div className="SP1-hero-image-wrapper">
          <div className="SP1-hero-image-container">
            <img
              src={image}
              alt="Himalayan landscape"
              className="SP1-hero-image"
            />
            <div className="SP1-hero-overlay"></div>
          </div>
        </div>

        <div className="SP1-tour-details">
          <div className="SP1-tour-info">
            <h2 className="SP1-tour-title">{experienceDetails?.title ?? ""}</h2>
            <p className="SP1-description">{experienceDetails?.subtext ?? ""}</p>
          </div>
        </div>
      </section>

      {showEditModal && experienceItem && (
        <ExperienceForm
          item={experienceItem}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </>
  )
}
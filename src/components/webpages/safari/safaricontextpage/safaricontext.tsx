import { useState, useRef, useEffect } from "react"
import "./safaricontext.css"
import type { ExperienceDetailsResponse, ExperienceDetailsListResponse } from "../../../../Query/Slice/Experience/ExperienceDetailsSlice"
import { useRemoveExperienceDetailsMutation } from "../../../../Query/Slice/Experience/ExperienceDetailsSlice"
import { ImageURL } from "../../../../Query/Url/baseURL"
import UpdateButton from "../../../../Admin/AdminComponents/Buttons/Updatebutton"
import { Crudbutton } from "../../../../Admin/AdminComponents/Buttons/Crudbutton"
import { Deletebutton } from "../../../../Admin/AdminComponents/Buttons/Deletebutton"
import useToaster from "../../../../Admin/AdminComponents/Toaster/useToaster"
import { ExperienceDetailsForm } from "../../../../Admin/Modals/ExperienceDetails/ExperienceDetails"

interface SafariContentSectionProps {
  experienceDetails: ExperienceDetailsResponse | null | undefined
}

export const SafariContentSection = ({ experienceDetails }: SafariContentSectionProps) => {
  const [isVisible, setIsVisible] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedForEdit, setSelectedForEdit] = useState<ExperienceDetailsListResponse | null>(null)
  const sectionRef = useRef<HTMLElement>(null)

  const { handleToast } = useToaster()
  const [removeDetail] = useRemoveExperienceDetailsMutation()

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true) },
      { threshold: 0.2 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  const handleDelete = async (id: number) => {
    try {

      const result = await removeDetail(id).unwrap()
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Detail deleted successfully")
      } else {
        handleToast("error", result.message || "Failed to delete detail")
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }

  const rawDetails = experienceDetails?.experienceDetails
  const hasDetails = Array.isArray(rawDetails) && rawDetails.length > 0

  const sortedDetails = hasDetails
    ? [...rawDetails].sort((a, b) => a.sequence - b.sequence)
    : []

  const getParagraphClass = (index: number) => {
    const classes = ["SCP-paragraph", "SCP-paragraph-1", "SCP-paragraph-2"]
    return classes[index % 3]
  }

  const getImageUrl = (detail: ExperienceDetailsListResponse) =>
    detail.image ? `${ImageURL}/${detail.image}` : null

  return (
    <>
      <section
        ref={sectionRef}
        className={`SCP-section ${isVisible ? "SCP-visible" : ""}`}
      >
        <div className="L-admin-controls">
          <Crudbutton onClick={() => setShowAddModal(true)} />
        </div>

        <div className="SCP-container">
          {sortedDetails.length === 0 ? (
            <div>No Content To See</div>
          ) : (
            sortedDetails.map((detail, index) => {
              const paragraphClass = getParagraphClass(index)
              const imageUrl = getImageUrl(detail)
              const hasImage = !!imageUrl
              const isOdd = index % 2 !== 0  // odd index: text left, image right

              const CrudControls = (
                <div
                  className="L-admin-controls"
                  style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }}
                >
                  <UpdateButton onClick={() => setSelectedForEdit(detail)} />
                  <Deletebutton onClick={() => handleDelete(detail.id)} />
                </div>
              )

              // No image — full-width text aligned left
              if (!hasImage) {
                return (
                  <div
                    key={detail.id}
                    className="SCP-content-block SCP-full-width-text"
                    style={{ position: "relative" }}
                  >
                    {CrudControls}
                    <div className="SCP-text-content SCP-full-width">
                      <p className={paragraphClass}>{detail.subtext}</p>
                    </div>
                  </div>
                )
              }

              // Odd index — text left, image right
              if (isOdd) {
                return (
                  <div
                    key={detail.id}
                    className="SCP-content-block SCP-text-left-image-right"
                    style={{ position: "relative" }}
                  >
                    {CrudControls}
                    <div className="SCP-text-content">
                      <p className={paragraphClass}>{detail.subtext}</p>
                    </div>
                    <div className="SCP-image-container">
                      <img src={imageUrl} alt={detail.title} className="SCP-image" />
                    </div>
                  </div>
                )
              }

              // Even index — image left, text right
              return (
                <div
                  key={detail.id}
                  className="SCP-content-block SCP-image-left-text-right"
                  style={{ position: "relative" }}
                >
                  {CrudControls}
                  <div className="SCP-image-container">
                    <img src={imageUrl} alt={detail.title} className="SCP-image" />
                  </div>
                  <div className="SCP-text-content">
                    <p className={paragraphClass}>{detail.subtext}</p>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </section>

      {showAddModal && experienceDetails?.id && (
        <ExperienceDetailsForm
          experienceId={experienceDetails.id}
          onClose={() => setShowAddModal(false)}
        />
      )}

      {selectedForEdit && experienceDetails?.id && (
        <ExperienceDetailsForm
          experienceId={experienceDetails.id}
          item={selectedForEdit}
          onClose={() => setSelectedForEdit(null)}
        />
      )}
    </>
  )
}
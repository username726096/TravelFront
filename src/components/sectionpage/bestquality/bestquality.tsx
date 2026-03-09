"use client"
import { useState, useRef, useEffect } from "react"
import "./bestquality.css"
import forest from "../../../assets/image/bestqualitySection/waterfall.mp4"
import quata from "../../../assets/image/bestqualitySection/righttick.png"
import menuarrow from "../../../assets/image/bestqualitySection/menuarrow.png"
import type { ItineraryResponseDTO } from "../../../Query/Slice/Itinerary/ItinerarySlice"
import { useRemoveItineraryMutation } from "../../../Query/Slice/Itinerary/ItinerarySlice"
import { useAppSelector } from "../../../Query/Store/Store"
import { VideoURL } from "../../../Query/Url/baseURL"
import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton"
import { Crudbutton } from "../../../Admin/AdminComponents/Buttons/Crudbutton"
import { Deletebutton } from "../../../Admin/AdminComponents/Buttons/Deletebutton"
import { SectionForm } from "../../../Admin/Modals/Section/SectionModal"
import useToaster from "../../../Admin/AdminComponents/Toaster/useToaster"
import { ItineraryForm } from "../../../Admin/Modals/Iteniery/itenieryModal"

interface ItenieryProp {
  ItenieryData: ItineraryResponseDTO[];
}

export const BestQuality: React.FC<ItenieryProp> = ({ ItenieryData }) => {
  const [expandedLeftFeature, setExpandedLeftFeature] = useState(1)
  const [expandedRightFeature, setExpandedRightFeature] = useState(5)
  const [isVisible, setIsVisible] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedForEdit, setSelectedForEdit] = useState<ItineraryResponseDTO | null>(null)
  const sectionRef = useRef<HTMLDivElement | null>(null)

  const { handleToast } = useToaster()
  const [removeItinerary] = useRemoveItineraryMutation()

  const Data = useAppSelector((state) => state.sections)
  const Explore = Data?.sections?.find((x) => x.name === "BestQuality")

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

  const toggleLeftFeature = (id: number) => {
    if (expandedLeftFeature === id) {
      const currentIndex = ItenieryData.findIndex(f => f.id === id)
      const nextIndex = (currentIndex + 1) % ItenieryData.length
      setExpandedLeftFeature(ItenieryData[nextIndex].id)
    } else setExpandedLeftFeature(id)
  }

  const toggleRightFeature = (id: number) => {
    if (expandedRightFeature === id) {
      const currentIndex = ItenieryData.findIndex(f => f.id === id)
      const nextIndex = currentIndex === 0 ? ItenieryData.length - 1 : currentIndex - 1
      setExpandedRightFeature(ItenieryData[nextIndex].id)
    } else setExpandedRightFeature(id)
  }

  const handleDelete = async (id: number) => {
    try {

      const result = await removeItinerary(id).unwrap()
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Deleted successfully")
      } else {
        handleToast("error", result.message || "Failed to delete")
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }

  const leftItems = ItenieryData.filter((_, index) => index % 2 === 0)
  const rightItems = ItenieryData.filter((_, index) => index % 2 !== 0)

  return (
    <>
      <section ref={sectionRef} className={`BQ-best-quality ${isVisible ? "BQ-visible" : ""}`}>

        <div className="L-admin-controls">
          <Crudbutton onClick={() => setShowAddModal(true)} />
          {Explore && (
            <UpdateButton onClick={() => setShowEditModal(true)} />
          )}
        </div>

        <div className="BQ-container">
          <div className="BQ-header">
            <div>
              <h2 className="BQ-title">{Explore?.text ?? ''}</h2>
            </div>
            <div>
              <p className="BQ-description">{Explore?.altText ?? ''}</p>
            </div>
          </div>

          <div className="BQ-features-container">
            <div className="BQ-features-grid">

              <div className="BQ-features-left">

                {leftItems.map((feature) => (
                  <div key={feature.id} className="BQ-feature-item" onClick={() => toggleLeftFeature(feature.id)}>
                    <div className="BQ-feature-header">
                      <div className="BQ-feature-title-wrapper">
                        <div className="BQ-feature-icon">
                          <img src={quata || "/placeholder.svg"} alt="Feature icon" />
                        </div>
                        <h3 className="BQ-feature-title">{feature.question}</h3>
                      </div>
                      <div className="L-admin-controls" onClick={(e) => e.stopPropagation()}>
                        <UpdateButton onClick={() => setSelectedForEdit(feature)} />
                        <Deletebutton onClick={() => handleDelete(feature.id)} />
                      </div>
                      <div className={`BQ-arrow ${expandedLeftFeature === feature.id ? "BQ-arrow-up" : "BQ-arrow-down"}`}>
                        <img className="BQ-menuarrow" src={menuarrow || "/placeholder.svg"} alt="Menu arrow" />
                      </div>
                    </div>
                    <div className={`BQ-feature-content ${expandedLeftFeature === feature.id ? "BQ-show" : ""}`}>
                      <p className="BQ-feature-description">{feature.answer}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="BQ-features-right">
                {rightItems.map((feature) => (
                  <div key={feature.id} className="BQ-feature-item" onClick={() => toggleRightFeature(feature.id)}>
                    <div className="BQ-feature-header">
                      <div className="BQ-feature-title-wrapper">
                        <div className="BQ-feature-icon">
                          <img src={quata || "/placeholder.svg"} alt="Feature icon" />
                        </div>
                        <h3 className="BQ-feature-title">{feature.question}</h3>
                      </div>
        <div className="L-admin-controls" onClick={(e) => e.stopPropagation()}>

                        <UpdateButton onClick={() => setSelectedForEdit(feature)} />
                        <Deletebutton onClick={() => handleDelete(feature.id)} />
                      </div>
                      <div className={`BQ-arrow ${expandedRightFeature === feature.id ? "BQ-arrow-up" : "BQ-arrow-down"}`}>
                        <img className="BQ-menuarrow" src={menuarrow || "/placeholder.svg"} alt="Menu arrow" />
                      </div>
                    </div>
                    <div className={`BQ-feature-content ${expandedRightFeature === feature.id ? "BQ-show" : ""}`}>
                      <p className="BQ-feature-description">{feature.answer}</p>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>

          <div className="BQ-video-section">
            <div className="BQ-video-container">
              {Explore?.imageUrl?.endsWith(".mp4") ? (
                <video
                  src={`${VideoURL}/${Explore?.imageUrl}` || forest}
                  className="BQ-forest-video"
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                />
              ) : (
                <img
                  src={Explore?.imageUrl || ""}
                  className="BQ-forest-video"
                  alt=""
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {showAddModal && (
        <ItineraryForm
          onClose={() => setShowAddModal(false)}
        />
      )}

      {showEditModal && Explore && (
        <SectionForm
          item={Explore}
          onClose={() => setShowEditModal(false)}
        />
      )}

      {selectedForEdit && (
        <ItineraryForm
          item={selectedForEdit}
          onClose={() => setSelectedForEdit(null)}
        />
      )}
    </>
  )
}
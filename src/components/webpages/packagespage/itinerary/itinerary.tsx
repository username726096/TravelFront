"use client"
import { useState, useRef, useEffect } from "react"
import "./itinerary.css"
import greenTick from "../../../../assets/icon/right-aarrow.png"
import menuarrow from "../../../../assets/icon/menuarrow.png"
import { packageSectionApi, type PackageItineraryDetailDTO, type PackageSectionById } from "../../../../Query/Slice/PackageSection/PackageSectionSlice"
import { Crudbutton } from "../../../../Admin/AdminComponents/Buttons/Crudbutton"
import UpdateButton from "../../../../Admin/AdminComponents/Buttons/Updatebutton"
import { Deletebutton } from "../../../../Admin/AdminComponents/Buttons/Deletebutton"
import { PackageSectionForm } from "../../../../Admin/Modals/PackageSection/PackageSectionModal"
import useToaster from "../../../../Admin/AdminComponents/Toaster/useToaster"
import { useRemoveItineraryMutation } from "../../../../Query/Slice/Itinerary/ItinerarySlice"
import { ItineraryForm } from "../../../../Admin/Modals/Iteniery/itenieryModal"
import { ImageURL } from "../../../../Query/Url/baseURL"
import { useDispatch } from "react-redux"

interface Prop {
  ItineraryData: PackageSectionById
  packageId: number
}

export const Itinerary = ({ ItineraryData, packageId }: Prop) => {
  const [expandedLeftFeature, setExpandedLeftFeature]   = useState(1)
  const [expandedRightFeature, setExpandedRightFeature] = useState(6)
  const [isVisible, setIsVisible] = useState(false)

  const dispatch = useDispatch();

  const refetchSection = () => {
    dispatch(
      packageSectionApi.util.invalidateTags([
        { type: "PackageSectionDetail", id: ItineraryData.id! } 
      ])
    )
  }

  const [showAddModal,         setShowAddModal]         = useState(false)
  const [showSectionEditModal, setShowSectionEditModal] = useState(false)
  const [editingItem,          setEditingItem]          = useState<PackageItineraryDetailDTO | null>(null)

  const sectionRef = useRef(null)
  const { handleToast } = useToaster()
  const [removeItinerary] = useRemoveItineraryMutation()

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true) },
      { threshold: 0.3 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  const itineraries = ItineraryData.itinerary ?? []

  const toggleLeftFeature = (id: number) => {
    if (!itineraries.length) return
    if (expandedLeftFeature === id) {
      const idx     = itineraries.findIndex((f) => f.id === id)
      const nextIdx = (idx + 1) % itineraries.length
      setExpandedLeftFeature(itineraries[nextIdx].id)
    } else {
      setExpandedLeftFeature(id)
    }
  }

  const toggleRightFeature = (id: number) => {
    if (!itineraries.length) return
    if (expandedRightFeature === id) {
      const idx     = itineraries.findIndex((f) => f.id === id)
      const nextIdx = idx === 0 ? itineraries.length - 1 : idx - 1
      setExpandedRightFeature(itineraries[nextIdx].id)
    } else {
      setExpandedRightFeature(id)
    }
  }

  const handleDelete = async (id: number) => {
    try {

      const result = await removeItinerary(id).unwrap()
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Itinerary deleted successfully")
        refetchSection();
      } else {
        handleToast("error", result.message || "Failed to delete itinerary")
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }

  const leftItems  = itineraries.filter((_, i) => i % 2 === 0)
  const rightItems = itineraries.filter((_, i) => i % 2 !== 0)

  return (
    <>
      <section ref={sectionRef} className={`IT-best-quality ${isVisible ? "IT-visible" : ""}`}>
        <div className="IT-container">

          {/* ── Header ── */}
          <div className="IT-header">
            <div style={{ position: "relative" }}>
              <h2 className="IT-title">{ItineraryData.text}</h2>
              {/* Edit section text / subtext / image */}
              <div className="L-admin-controls" style={{ position: "absolute", top: 0, right: 0 }}>
                <UpdateButton onClick={() => setShowSectionEditModal(true)} />
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem" }}>
              <p className="IT-description">{ItineraryData.subtext}</p>
              {/* Add new itinerary item */}
              <div className="L-admin-controls" style={{ flexShrink: 0 }}>
                <Crudbutton onClick={() => setShowAddModal(true)} />
              </div>
            </div>
          </div>

          {/* ── Accordion grid ── */}
          <div className="IT-features-container">
            <div className="IT-features-grid">

              {/* Left column – even-indexed (0, 2, 4…) */}
              <div className="IT-features-left">
                {leftItems.map((feature) => (
                  <div key={feature.id} className="IT-feature-item" style={{ position: "relative" }}>

                    {/* Per-item admin controls — stop propagation so click doesn't toggle accordion */}
                    <div
                      className="L-admin-controls IT-item-controls"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <UpdateButton onClick={() => setEditingItem(feature)} />
                      <Deletebutton onClick={() => handleDelete(feature.id)} />
                    </div>

                    <div className="IT-feature-header" onClick={() => toggleLeftFeature(feature.id)}>
                      <div className="IT-feature-title-wrapper">
                        <div className="IT-feature-icon">
                          <img src={greenTick} alt="Feature icon" />
                        </div>
                        <h3 className="IT-feature-title">{feature.question}</h3>
                      </div>
                      <div className={`IT-arrow ${expandedLeftFeature === feature.id ? "IT-arrow-up" : "IT-arrow-down"}`}>
                        <img className="IT-menuarrow" src={menuarrow} alt="arrow" />
                      </div>
                    </div>

                    <div className={`IT-feature-content ${expandedLeftFeature === feature.id ? "IT-show" : ""}`}>
                      <p className="IT-feature-description">{feature.answer}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right column – odd-indexed (1, 3, 5…) */}
              <div className="IT-features-right">
                {rightItems.map((feature) => (
                  <div key={feature.id} className="IT-feature-item" style={{ position: "relative" }}>

                    <div
                      className="L-admin-controls IT-item-controls"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <UpdateButton onClick={() => setEditingItem(feature)} />
                      <Deletebutton onClick={() => handleDelete(feature.id)} />
                    </div>

                    <div className="IT-feature-header" onClick={() => toggleRightFeature(feature.id)}>
                      <div className="IT-feature-title-wrapper">
                        <div className="IT-feature-icon">
                          <img src={greenTick} alt="Feature icon" />
                        </div>
                        <h3 className="IT-feature-title">{feature.question}</h3>
                      </div>
                      <div className={`IT-arrow ${expandedRightFeature === feature.id ? "IT-arrow-up" : "IT-arrow-down"}`}>
                        <img className="IT-menuarrow" src={menuarrow} alt="arrow" />
                      </div>
                    </div>

                    <div className={`IT-feature-content ${expandedRightFeature === feature.id ? "IT-show" : ""}`}>
                      <p className="IT-feature-description">{feature.answer}</p>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>

          <div className="IT-image-section">
            <div className="IT-image-container">
              <img src={`${ImageURL}/${ItineraryData.image} ?? ""`} alt="Forest landscape" className="IT-forest-image" />
            </div>
          </div>

        </div>
      </section>

      {showAddModal && (
        <ItineraryForm
          packageId={packageId}
          onClose={() => setShowAddModal(false)}
    onSuccess={refetchSection} 

        />
      )}

      {editingItem && (
        <ItineraryForm
          packageId={packageId}
          item={{
            id:       editingItem.id,
            question: editingItem.question ?? null,
            answer:   editingItem.answer   ?? null,
          }}
          onClose={() => setEditingItem(null)}
    onSuccess={refetchSection} 

        />
      )}

      {showSectionEditModal && (
        <PackageSectionForm
          packageId={packageId}
          item={ItineraryData}
          onClose={() => setShowSectionEditModal(false)}
        />
      )}
    </>
  )
}
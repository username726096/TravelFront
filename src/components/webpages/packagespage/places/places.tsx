"use client"

import { useState, useRef, useEffect } from "react"
import "./places.css"
import { packageSectionApi, type PackageSectionById } from "../../../../Query/Slice/PackageSection/PackageSectionSlice"
import { Crudbutton } from "../../../../Admin/AdminComponents/Buttons/Crudbutton"
import UpdateButton from "../../../../Admin/AdminComponents/Buttons/Updatebutton"
import { Deletebutton } from "../../../../Admin/AdminComponents/Buttons/Deletebutton"
import { ExtraFeatureForm } from "../../../../Admin/Modals/ExtraFeature/ExtraFeatureModal"
import { PackageSectionForm } from "../../../../Admin/Modals/PackageSection/PackageSectionModal"
import useToaster from "../../../../Admin/AdminComponents/Toaster/useToaster"
import { useRemoveExtraFeatureMutation } from "../../../../Query/Slice/ExtraFeature/ExtraFeatureSlice"
import type { ResponseExtraFeature } from "../../../../Query/Slice/ExtraFeature/ExtraFeatureSlice"
import { useDispatch } from "react-redux"

interface Prop {
  ExtraData: PackageSectionById
  packageId: number
}

export const PokharaPlaces = ({ ExtraData, packageId }: Prop) => {
  const [isVisible, setIsVisible] = useState(false)

    const dispatch = useDispatch();
  
    const refetchSection = () => {
      dispatch(
        packageSectionApi.util.invalidateTags([
          { type: "PackageSectionDetail", id: ExtraData.id! } 
        ])
      )
    }
  const [showAddModal,         setShowAddModal]         = useState(false)
  const [showSectionEditModal, setShowSectionEditModal] = useState(false)
  const [editingItem,          setEditingItem]          = useState<ResponseExtraFeature | null>(null)

  const sectionRef = useRef<HTMLElement | null>(null)
  const { handleToast } = useToaster()
  const [removeExtraFeature] = useRemoveExtraFeatureMutation()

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

      const result = await removeExtraFeature(id).unwrap()
      if (result.statusCode === 200) {
refetchSection();
        handleToast("success", result.message || "Feature deleted successfully")
      } else {
        handleToast("error", result.message || "Failed to delete feature")
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }

  return (
    <>
      <section
        ref={sectionRef}
        className={`PP-section ${isVisible ? "PP-visible" : ""}`}
      >
        <div className="PP-container">

          <div className="PP-header" style={{ position: "relative" }}>
            <h2 className="PP-title">{ExtraData.text}</h2>
            <div className="L-admin-controls" style={{ position: "absolute", top: 0, right: 0 }}>
              <UpdateButton onClick={() => setShowSectionEditModal(true)} />
            </div>
          </div>

          <div className="L-admin-controls" style={{ marginBottom: "1rem" }}>
            <Crudbutton onClick={() => setShowAddModal(true)} />
          </div>

          <div className="PP-places-list">
            {ExtraData.extras?.map((place, index) => (
              <div
                key={place.id}
                className={`PP-place-item PP-item-${index}`}
                style={{ position: "relative" }}
              >
                <div
                  className="L-admin-controls PP-item-controls"
                  onClick={(e) => e.stopPropagation()}
                >
                  <UpdateButton
                    onClick={() =>
                      setEditingItem({
                        id:      place.id,
                        text:    place.text    ?? "",
                        subtext: place.subtext ?? "",
                      })
                    }
                  />
                  <Deletebutton onClick={() => handleDelete(place.id)} />
                </div>

                <h3 className="PP-place-title">
                  {index + 1}. {place.text}
                </h3>
                <p className="PP-place-description">{place.subtext}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {showAddModal && (
        <ExtraFeatureForm
          packageId={packageId}
          onClose={() => setShowAddModal(false)}
          onSuccess={refetchSection}

        />
      )}

      {editingItem && (
        <ExtraFeatureForm
          packageId={packageId}
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSuccess={refetchSection}
        />
      )}

      {showSectionEditModal && (
        <PackageSectionForm
          packageId={packageId}
          item={ExtraData}
          onClose={() => setShowSectionEditModal(false)}
          
        />
      )}
    </>
  )
}
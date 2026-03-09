"use client"
 
import { useEffect, useRef, useState } from "react"
import "./highlight.css"
import greenTick from "../../../../assets/image/packagesSection/Highlight/tick.png"
import cableCar from "../../../../assets/image/packagesSection/Highlight/highlight.png"
import { packageSectionApi, type PackageSectionById } from "../../../../Query/Slice/PackageSection/PackageSectionSlice"
import { ImageURL } from "../../../../Query/Url/baseURL"
import { Crudbutton } from "../../../../Admin/AdminComponents/Buttons/Crudbutton"
import UpdateButton from "../../../../Admin/AdminComponents/Buttons/Updatebutton"
import { PackageFeatureForm } from "../../../../Admin/Modals/PackageFeature/PackageFeatureModal"
import { PackageSectionForm } from "../../../../Admin/Modals/PackageSection/PackageSectionModal"
import { useDispatch } from "react-redux"

 
interface Prop {
  highlightsData: PackageSectionById;
  packageId: number;
}
 
export const TourDetailsSection = ({ highlightsData, packageId }: Prop) => {
  const sectionRef = useRef(null)
 
  const [showSectionEdit,  setShowSectionEdit]  = useState(false)
  const [showFeatureModal, setShowFeatureModal] = useState(false)
 
  
    const dispatch = useDispatch();
  
    const refetchSection = () => {
      dispatch(
        packageSectionApi.util.invalidateTags([
          { type: "PackageSectionDetail", id: highlightsData.id! } 
        ])
      )
    }

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-animated")
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.2 }
    )
 
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => { if (sectionRef.current) observer.unobserve(sectionRef.current) }
  }, [])

    useEffect(() => {
  
  refetchSection();
    
  }, [showFeatureModal])

  
 
  return (
    <>
      <section ref={sectionRef} className="TDS-tour-details-section">
        <div className="TDS-main-content">
 
          <div style={{ position: "relative" }}>
            <h2 className="TDS-main-title">{highlightsData.text}</h2>
            <div className="L-admin-controls" style={{ position: "absolute", top: 0, right: 0, display: "flex", gap: "0.4rem" }}>
              <UpdateButton onClick={() => setShowSectionEdit(true)} />
            </div>
          </div>
 
          <div className="TDS-content-wrapper">
            <div className="TDS-text-content">
              <p className="TDS-description">{highlightsData.subtext}</p>
 
              <div className="TDS-highlights">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <h3 className="TDS-highlights-title" style={{ margin: 0 }}>Trip Highlights :</h3>
                  <div className="L-admin-controls">
                    <Crudbutton onClick={() => setShowFeatureModal(true)} />
                  </div>
                </div>
 
                <ul className="TDS-highlights-list">
                  {highlightsData.features?.map((highlight, index) => (
                    <li key={highlight.id ?? index} className="TDS-highlight-item">
                      <img src={greenTick} alt="Check" className="TDS-check-icon" />
                      <div className="TDS-highlight-content">
                        <span className="TDS-highlight-title">{highlight.text}:</span>
                        <span className="TDS-highlight-description">{highlight.subtext}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
 
            <div className="TDS-image-content">
              <img
                src={highlightsData.image ? `${ImageURL}/${highlightsData.image}` : cableCar}
                alt="Cable car over green hills"
                className="TDS-cable-car-image"
              />
            </div>
          </div>
 
        </div>
      </section>
 

      {showSectionEdit && (
        <PackageSectionForm
          packageId={packageId}
          item={highlightsData}
          onClose={() => setShowSectionEdit(false)}
        />
      )}
 

      {showFeatureModal && highlightsData.id && (
        <PackageFeatureForm
          sectionId={packageId}
          onClose={() => setShowFeatureModal(false)}
          onSucess={refetchSection}
        />
      )}
    </>
  )
}
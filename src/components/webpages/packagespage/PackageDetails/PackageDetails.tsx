"use client"

import { useEffect, useRef } from "react"
import { useAppSelector } from "../../../../Query/Store/Store";


export const PackageDetailsSection = () => {
  const sectionRef = useRef(null)

   const Data = useAppSelector((state) => state.package.selectedPackage);

   
  const tourInfo = [
    { label: "Tour code", value: "T0394843" },
    { label: "Start", value: Data?.start_location},
    { label: "End", value: Data?.end_location },
    { label: "Tour Type", value: Data?.theme },
    { label: "Age Range", value: Data?.age_Group },
    { label: "Group Size", value: Data?.group_Size },
    { label: "Language", value: Data?.language },
    { label: "Duration", value: Data?.duration },
    // { label: "Activity", value: Data },
  ]
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-animated")
            observer.unobserve(entry.target) // run once
          }
        })
      },
      { threshold: 0.2 } // Trigger when 20% of the section is visible
    )

    if (sectionRef.current) {
      observer.observe(sectionRef.current)
    }

    return () => {
      if (sectionRef.current) observer.unobserve(sectionRef.current)
    }
  }, [])

  return (
    <section ref={sectionRef} className="TDS-tour-details-section">

      <div className="TDS-tour-header">
        <div className="TDS-tour-info-grid">
          {tourInfo.map((item, index) => (
            <div key={index} className="TDS-tour-info-wrapper">
              <div className="TDS-tour-info-item">
                <div className="TDS-tour-info-value">{item.value}</div>
                <div className="TDS-tour-info-label">{item.label}</div>
              </div>
              {index < tourInfo.length - 1 && <div className="TDS-vertical-divider"></div>}
            </div>
          ))}
        </div>
      </div>
    
    
    </section>
  )
}

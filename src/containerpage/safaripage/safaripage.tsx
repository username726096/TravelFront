"use client"

import { useEffect } from "react"
import { SafariHero } from "../../components/webpages/safari/safaripage"
import { SafariContentSection } from "../../components/webpages/safari/safaricontextpage/safaricontext"
import { SafariStorySection } from "../../components/webpages/safari/safariarticlecontextpage/safaricontext"

import "./safaripage.css"
import { useParams } from "react-router-dom";
import { useGetAllExperienceDetailsByExperienceIdQuery } from "../../Query/Slice/Experience/ExperienceDetailsSlice"
import Errorpage from "../Error/Error"
import { useGetPackageByExperienceIdQuery } from "../../Query/Slice/Package/PackageSlice"

export const Safari = () => {
  // Force scroll to top when this component mounts
  useEffect(() => {
    const forceScrollToTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" })
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0

      // Handle Lenis if it exists
      if (window.lenis) {
        window.lenis.scrollTo(0, { immediate: true })
      }
    }

    forceScrollToTop()

    // Multiple attempts to ensure it works
    const timeouts = [0, 50, 100, 200].map((delay) => setTimeout(forceScrollToTop, delay))

    return () => {
      timeouts.forEach(clearTimeout)
    }
  }, [])


  const { id } = useParams();

  
  
  const exploreId = Number(id); 
 const {
    data: experienceDetails,
    isError,
  } = useGetAllExperienceDetailsByExperienceIdQuery(exploreId, {
    skip: !exploreId || isNaN(exploreId), // Skip if ID is invalid
  })

 const {
    data: packages,
   isError :  isErrorPackage,
  } = useGetPackageByExperienceIdQuery(exploreId, {
    skip: !exploreId || isNaN(exploreId), // Skip if ID is invalid
  })

    
  
 if (isError) {
    return (
      <div className="safari-error">
<Errorpage/>
      </div>
    )
  }

  if (!experienceDetails) {
    return (
      <div className="safari-no-data">
        <Errorpage/>
      </div>
    )
  }
  return (
    <div className="Safari-container">
      <section id="Safari1" className="Safari-section">
       <SafariHero experienceDetails={experienceDetails} />
      </section>
      <section id="Safari2" className="Safari-section">
        <SafariContentSection experienceDetails={experienceDetails} />
      </section>
      {!isErrorPackage && packages && (
      <section id="Safari3" className="Safari-section">
        <SafariStorySection packages= {packages}/>
      </section>
)}
    </div>
  )
}

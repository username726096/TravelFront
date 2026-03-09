"use client"

import { useEffect } from "react"
import { useParams } from "react-router-dom"
import { ArticleHeroSection } from "../../../components/webpages/wonderworldpage/herosection/herodetail"
import { DestinationSections } from "../../../components/webpages/wonderworldpage/sectiontext/sectiontext"
import { SimilarBlog } from "../../../components/webpages/wonderworldpage/similarblog/similarblog"
import "./wonderdetails.css"

export const Wonderdetails = () => {
  const { id } = useParams<{ id: string }>()
  const blogId = Number(id)

  useEffect(() => {
    const forceScrollToTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" })
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
      if (window.lenis) {
        window.lenis.scrollTo(0, { immediate: true })
      }
    }

    forceScrollToTop()
    const timeouts = [0, 50, 100, 200].map((delay) => setTimeout(forceScrollToTop, delay))
    return () => timeouts.forEach(clearTimeout)
  }, [])

  return (
    <div className="wonderdetails-container">
      <section id="wonderdetails1" className="wonderdetails-section">
        <ArticleHeroSection blogId={blogId} />
      </section>
      <section id="wonderdetails2" className="wonderdetails-section">
        <DestinationSections blogId={blogId} />
      </section>
      <section id="wonderdetails3" className="wonderdetails-section">
        <SimilarBlog />
      </section>
    </div>
  )
}
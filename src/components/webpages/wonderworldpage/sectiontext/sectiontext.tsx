"use client"
import { useState, useEffect } from "react"
import "./sectiontext.css"
import { ImageURL } from "../../../../Query/Url/baseURL"
import {
  useGetAllBlogSectionsQuery,
  useRemoveBlogSectionMutation,
  type BlogSectionResponse,
} from "../../../../Query/Slice/Blog/BlogSection/BlogSectionSlice"
import { Crudbutton } from "../../../../Admin/AdminComponents/Buttons/Crudbutton"
import UpdateButton from "../../../../Admin/AdminComponents/Buttons/Updatebutton"
import { Deletebutton } from "../../../../Admin/AdminComponents/Buttons/Deletebutton"
import useToaster from "../../../../Admin/AdminComponents/Toaster/useToaster"
import { BlogSectionForm } from "../../../../Admin/Modals/BlogSection/BlogSectionModal"

interface Props {
  blogId: number
}

export const DestinationSections = ({ blogId }: Props) => {
  const { handleToast } = useToaster()
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedForEdit, setSelectedForEdit] = useState<BlogSectionResponse | null>(null)

  const { data: sections = [] } = useGetAllBlogSectionsQuery(blogId)
  const [removeBlogSection] = useRemoveBlogSectionMutation()

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("DS-visible")
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.2 }
    )
    const items = document.querySelectorAll(".DS-destination-item")
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [sections])

  const handleDelete = async (id: number) => {
    try {
      const result = await removeBlogSection(id).unwrap()
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Section deleted successfully")
      } else {
        handleToast("error", result.message || "Failed to delete section")
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }

  const getImage = (section: BlogSectionResponse) =>
    section.image ? `${ImageURL}/${section.image}` : null

  // Pair sections: odd index = text-left (with image), even = full-width (no image)
  // But follow actual data — if Image exists show split layout, else full-width
  const getLayout = (section: BlogSectionResponse): "split" | "full-width" =>
    section.image ? "split" : "full-width"

  return (
    <>
      <section className="DS-destinations">
        {/* Admin Add Button */}
        <div className="L-admin-controls" style={{ padding: "1rem" }}>
          <Crudbutton onClick={() => setShowAddModal(true)} />
        </div>

        <div className="DS-container">
          {sections.length === 0 && (
            <p style={{ textAlign: "center", color: "#888", padding: "2rem" }}>
              No sections found.
            </p>
          )}

   {sections.map((section, index) => {
  const layout = getLayout(section)
  const image = getImage(section)
  const isEven = index % 2 === 0

  return (
    <div
      key={section.id}
      className={`DS-destination-item DS-layout-${layout}`}
      style={{ animationDelay: `${index * 0.2}s`, position: "relative" }}
    >
      <div className="L-admin-controls" style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }}>
        <UpdateButton onClick={() => setSelectedForEdit(section)} />
        <Deletebutton onClick={() => handleDelete(section.id)} />
      </div>

      <div className="DS-content-wrapper">
        {layout === "full-width" ? (
          <div className="DS-full-width-content">
            <h2 className="DS-destination-title">{section.sequence}. {section.text}</h2>
            <p className="DS-destination-text">{section.subtext}</p>
          </div>
        ) : isEven ? (
      <>
            <div className="DS-text-content">
              <h2 className="DS-destination-title">{section.sequence}. {section.text}</h2>
              <p className="DS-destination-text">{section.subtext}</p>
            </div>
            {image && (
              <div className="DS-image-content">
                <img src={image} alt={section.text} className="DS-destination-image" />
              </div>
            )}
          </>
        ) : (
        
            <>
            {image && (
              <div className="DS-image-content">
                <img src={image} alt={section.text} className="DS-destination-image" />
              </div>
            )}
            <div className="DS-text-content">
              <h2 className="DS-destination-title">{section.sequence}. {section.text}</h2>
              <p className="DS-destination-text">{section.subtext}</p>
            </div>
          </>
        )}
      </div>
    </div>
  )
})}
        </div>
      </section>

      {showAddModal && (
        <BlogSectionForm
          blogId={blogId}
          onClose={() => setShowAddModal(false)}
        />
      )}

      {selectedForEdit && (
        <BlogSectionForm
          blogId={blogId}
          item={selectedForEdit}
          onClose={() => setSelectedForEdit(null)}
        />
      )}
    </>
  )
}
import { useState } from "react"
import { ImageURL } from "../../Query/Url/baseURL"
import UpdateButton from "../../Admin/AdminComponents/Buttons/Updatebutton"
import { Deletebutton } from "../../Admin/AdminComponents/Buttons/Deletebutton"
import { SectionForm } from "../../Admin/Modals/Section/SectionModal"
import { useRemoveSectionMutation } from "../../Query/Slice/Section/SectionSlice"
import useToaster from "../../Admin/AdminComponents/Toaster/useToaster"
import "./SectionHome.css"

type SectionHomeProps = {
  id: number;
  text: string;
  name?: string;
  image?: string | null;
  altText?: string | null;
};

export const SectionHome = ({ id, text, name, image, altText }: SectionHomeProps) => {
  const [showEditModal, setShowEditModal] = useState(false)

  const { handleToast } = useToaster()
  const [removeSection] = useRemoveSectionMutation()

  const sectionItem = {
    id,
    text,
    name,
    altText: altText ?? "",
    imageUrl: image ?? "",
  }

  const handleDelete = async () => {
    try {
      const result = await removeSection(id).unwrap()
      if (result.statusCode === 200) {
        handleToast("success", result.message || "Deleted successfully")
      } else {
        handleToast("error", result.message || "Failed to delete")
      }
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }

  return (
    <>
      <div className="SH-block" id={`section-${id}`}>

        <div className="L-admin-controls SH-controls">
          <UpdateButton onClick={() => setShowEditModal(true)} />
          <Deletebutton onClick={handleDelete}                 />
        </div>

        <div className="SH-body">
          <div className="SH-text">
            <h2 className="SH-title">{text}</h2>
            {altText && <p className="SH-description">{altText}</p>}
          </div>

          {image && (
            <div className="SH-image-wrapper">
              <img src={`${ImageURL}/${image}`} alt={text} className="SH-image" />
            </div>
          )}
        </div>
      </div>

      {showEditModal && (
        <SectionForm
          item={sectionItem as any}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </>
  )
}
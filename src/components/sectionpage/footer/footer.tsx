"use client"

import "./footer.css"
import logo from "../../../assets/icon/menulogo.png"
import locationIcon from "../../../assets/icon/location.png"
import phoneIcon from "../../../assets/icon/phone.png"
import emailIcon from "../../../assets/icon/email.png"

import { useNavigate } from "react-router-dom"
import {  useState } from "react"

import {
  useRemoveSocialMutation,
  type ResponseSocialDTO,
} from "../../../Query/Slice/Social/SocialSlice"
import {
  useRemoveFooterMutation,
  type ResponseFooterDTO,
} from "../../../Query/Slice/Footer/FooterSlice"
import { ImageURL } from "../../../Query/Url/baseURL"

import UpdateButton from "../../../Admin/AdminComponents/Buttons/Updatebutton"
import { Crudbutton } from "../../../Admin/AdminComponents/Buttons/Crudbutton"
import { Deletebutton } from "../../../Admin/AdminComponents/Buttons/Deletebutton"
import { FooterForm, FooterTextForm } from "../../../Admin/Modals/Footer/FooterModal"
import useToaster from "../../../Admin/AdminComponents/Toaster/useToaster"
import { SocialForm } from "../../../Admin/Modals/SocialModal/SocialModal"
import { useAppSelector } from "../../../Query/Store/Store"

export const Footer = () => {
  const navigate = useNavigate()
  const { handleToast } = useToaster()

  const footerText  = useAppSelector((state) => state.Footer.FooterText)
  const socials     = useAppSelector((state) => state.Footer.Socials)
  const footerItems = useAppSelector((state) => state.Footer.FooterDetails)

  const [showAddSocialModal,    setShowAddSocialModal]    = useState(false)
  const [selectedSocialForEdit, setSelectedSocialForEdit] = useState<ResponseSocialDTO | null>(null)
  const [showAddFooterModal,    setShowAddFooterModal]    = useState(false)
  const [selectedFooterForEdit, setSelectedFooterForEdit] = useState<ResponseFooterDTO | null>(null)
  const [showFooterTextModal,   setShowFooterTextModal]   = useState(false)

  const [removeSocial] = useRemoveSocialMutation()
  const [removeFooter] = useRemoveFooterMutation()




  const handleDeleteSocial = async (id: number) => {
    try {
      const result = await removeSocial(id).unwrap()
      handleToast(result.statusCode === 200 ? "success" : "error", result.message || (result.statusCode === 200 ? "Social deleted" : "Failed to delete social"))
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }

  const handleDeleteFooter = async (id: number) => {
    try {

      const result = await removeFooter(id).unwrap()
      handleToast(result.statusCode === 200 ? "success" : "error", result.message || (result.statusCode === 200 ? "Footer item deleted" : "Failed to delete footer item"))
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred while deleting")
    }
  }

  const getContactIcon = (text: string) => {
    const lower = text.toLowerCase()
    if (lower.includes("phone") || lower.includes("tel"))   return phoneIcon
    if (lower.includes("email") || lower.includes("mail"))  return emailIcon
    return locationIcon
  }

  return (
    <>
      <footer className="F-footer">
        <div className="F-container">

          <div className="F-logo">
            <div onClick={() => navigate("/")}>
              <img src={logo} alt="Himalayan Journeys" />
            </div>
            <div>
              {footerText && <div className="F-footer-text">{footerText}</div>}
              <div className="L-admin-controls">
                <UpdateButton onClick={() => setShowFooterTextModal(true)} />
              </div>
            </div>
          </div>

          <div className="F-nav-sections">
            <div className="F-nav-column">
              <h3 className="F-nav-title">Packages</h3>
              <ul className="F-nav-list">
                <li><div onClick={() => navigate("/")}                                                        className="F-nav-link">— Home</div></li>
                <li><div onClick={() => navigate("/packages?country=All&filter=Limited%20Editions")}          className="F-nav-link">— Limited Editions</div></li>
                <li><div onClick={() => navigate("/packages?country=All&filter=All")}                         className="F-nav-link">— Packages</div></li>
                <li><div onClick={() => navigate("/destination")}                                              className="F-nav-link">— Destinations</div></li>
              </ul>
            </div>

            <div className="F-nav-column">
              <h3 className="F-nav-title">Experiences</h3>
              <ul className="F-nav-list">
                <li><div onClick={() => navigate("/trek")}    className="F-nav-link">— Activities</div></li>
                <li><div onClick={() => navigate("/gallery")} className="F-nav-link">— Gallery</div></li>
              </ul>
            </div>

            <div className="F-nav-column">
              <h3 className="F-nav-title">Travel Tales</h3>
              <ul className="F-nav-list">
                <li><div onClick={() => navigate("/blog?filter=All")} className="F-nav-link">— Blogs & Articles</div></li>
              </ul>
              <div className="F-newsletter" style={{paddingTop:"1.5rem"}}>
                <h3 className="F-newsletter-title">Newsletter</h3>
                <div className="F-newsletter-form">
                  <input type="email" placeholder="Your Email Address" className="F-newsletter-input" />
                  <button className="F-newsletter-btn">SUBSCRIBE</button>
                </div>
              </div>
            </div>
      
            <div className="F-nav-column" style={{ position: "relative" }}>
             <div className="L-admin-controls" style={{ position: "absolute",top:'-2rem' }}>
                <Crudbutton onClick={() => setShowAddFooterModal(true)} />
              </div>
              <h3 className="F-nav-title">Office Location</h3>
              
              <div className="F-contact-info">
           
                {footerItems.map((item) => (
                  <div key={item.id} className="F-contact-item" style={{ position: "relative" }}>
                    <img
                      src={item.image ? `${ImageURL}/${item.image}` : getContactIcon(item.text ?? "")}
                      alt={item.text ?? ""}
                    />
                    <span>{item.text}</span>
                    <div className="L-admin-controls" style={{ marginLeft: "auto" ,position:'absolute',left:"-3rem"}}>
                      <UpdateButton onClick={() => setSelectedFooterForEdit(item)} />
                      <Deletebutton onClick={() => handleDeleteFooter(item.id)} />
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>

          <div className="F-social-section" style={{ position: "relative" }}>
            <div className="L-admin-controls">
              <Crudbutton onClick={() => setShowAddSocialModal(true)} />
            </div>
            <div className="F-social-media">
              {socials.map((social) => (
                <div key={social.id} style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
                  <div
                    className="F-social-link"
                    onClick={() => social.url && window.open(`https://${social.url}`, "_blank", "noopener,noreferrer")}
                  >
                    {social.image
                      ? <img src={`${ImageURL}/${social.image}`} alt={social.text ?? ""} />
                      : <span>{social.text}</span>
                    }
                  </div>
                  <div className="L-admin-controls">
                    <UpdateButton onClick={() => setSelectedSocialForEdit({ ...social })} />
                    <Deletebutton onClick={() => handleDeleteSocial(social.id)} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="F-bottom">
            <p className="F-copyright">
              © Curated by{" "}
              <span className="F-brand">
                <span className="F-umbrella">Umbrella</span>{" "}
                <span className="F-solutions">Solutions</span>
              </span>
            </p>
          </div>

        </div>
      </footer>

      {showAddSocialModal && (
        <SocialForm onClose={() => setShowAddSocialModal(false)} />
      )}
      {selectedSocialForEdit && (
        <SocialForm
          item={selectedSocialForEdit}
          onClose={() => setSelectedSocialForEdit(null)}
        />
      )}

      {showAddFooterModal && (
        <FooterForm onClose={() => setShowAddFooterModal(false)} />
      )}
      {selectedFooterForEdit && (
        <FooterForm
          item={selectedFooterForEdit}
          onClose={() => setSelectedFooterForEdit(null)}
        />
      )}

      {showFooterTextModal && (
        <FooterTextForm onClose={() => setShowFooterTextModal(false)} />
      )}
    </>
  )
}
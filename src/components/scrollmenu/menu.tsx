import { useState, useEffect, useRef } from "react"
import "./menu.css"
import logo from "../../assets/icon/menulogo.png"
import background from "../../assets/image/menubackground.png"
import menubutton from "../../assets/icon/menubutton.png"
import locationIcon from "../../assets/icon/location.png"
import phoneIcon from "../../assets/icon/phone.png"
import emailIcon from "../../assets/icon/email.png"
import instagram from "../../assets/icon/instagram.png"
import facebook from "../../assets/icon/facebook.png"
import linkedin from "../../assets/icon/linkedin.png"
import x from "../../assets/icon/x.png"
import arrow from "../../assets/icon/arrowmenuicon.png"
import { useNavigate } from "react-router-dom"
import { useAppSelector } from "../../Query/Store/Store"
import { ImageURL } from "../../Query/Url/baseURL"
import { Crudbutton } from "../../Admin/AdminComponents/Buttons/Crudbutton"
import { Deletebutton } from "../../Admin/AdminComponents/Buttons/Deletebutton"
import UpdateButton from "../../Admin/AdminComponents/Buttons/Updatebutton"
import { SocialForm } from "../../Admin/Modals/SocialModal/SocialModal"
import { FooterForm } from "../../Admin/Modals/Footer/FooterModal"
import useToaster from "../../Admin/AdminComponents/Toaster/useToaster"
import { useRemoveSocialMutation, type ResponseSocialDTO } from "../../Query/Slice/Social/SocialSlice"
import { useRemoveFooterMutation, type ResponseFooterDTO } from "../../Query/Slice/Footer/FooterSlice"

type SubItem = { label: string; href: string }
type NavItem = {
  label: string
  href: string
  hasSubmenu?: boolean
  submenu?: SubItem[]
}

export const ScrollMenu = () => {
  const [isVisible, setIsVisible] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [activeItem, setActiveItem] = useState<string | null>(null)
  const scrollPositionRef = useRef(0)

  // Modals
  const [showAddSocialModal,    setShowAddSocialModal]    = useState(false)
  const [selectedSocialForEdit, setSelectedSocialForEdit] = useState<ResponseSocialDTO | undefined>(undefined)
  const [showAddFooterModal,    setShowAddFooterModal]    = useState(false)
  const [selectedFooterForEdit, setSelectedFooterForEdit] = useState<ResponseFooterDTO | undefined>(undefined)

  const { handleToast } = useToaster()
  const [removeSocial] = useRemoveSocialMutation()
  const [removeFooter] = useRemoveFooterMutation()

  const socials     = useAppSelector((state) => state.Footer.Socials)
  const footerItems = useAppSelector((state) => state.Footer.FooterDetails)

  const isDesktop = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 1025px)").matches

  useEffect(() => {
    setActiveItem(isDesktop() ? "Packages" : null)
  }, [])

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1025px)")
    const handleChange = () => {
      setActiveItem(prev => {
        if (mq.matches) return prev ?? "Packages"
        return null
      })
    }
    mq.addEventListener("change", handleChange)
    return () => mq.removeEventListener("change", handleChange)
  }, [])

  useEffect(() => {
    const handleOpenScrollMenu = () => setIsOpen(true)
    window.addEventListener("openScrollMenu", handleOpenScrollMenu)
    return () => window.removeEventListener("openScrollMenu", handleOpenScrollMenu)
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 500)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    if (isOpen) {
      scrollPositionRef.current = window.pageYOffset
      document.body.classList.add("L-no-scroll")
      document.body.style.top = `-${scrollPositionRef.current}px`
      if (isDesktop() && !activeItem) setActiveItem("Packages")
    } else {
      document.body.classList.remove("L-no-scroll")
      document.body.style.top = ""
      window.scrollTo(0, scrollPositionRef.current)
    }
    return () => {
      document.body.classList.remove("L-no-scroll")
      document.body.style.top = ""
    }
  }, [isOpen])

  useEffect(() => {
    const preventScroll = (e: Event) => {
      if (isOpen) {
        const target = e.target as Element
        if (!target.closest(".L-sidebar-scrollable")) e.preventDefault()
      }
    }
    if (isOpen) {
      document.addEventListener("touchmove", preventScroll, { passive: false })
      document.addEventListener("wheel", preventScroll, { passive: false })
    }
    return () => {
      document.removeEventListener("touchmove", preventScroll)
      document.removeEventListener("wheel", preventScroll)
    }
  }, [isOpen])

  const handleDeleteSocial = async (id: number) => {
    try {
      const result = await removeSocial(id).unwrap()
      handleToast(result.statusCode === 200 ? "success" : "error", result.message || "Done")
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred")
    }
  }

  const handleDeleteFooter = async (id: number) => {
    try {
      const result = await removeFooter(id).unwrap()
      handleToast(result.statusCode === 200 ? "success" : "error", result.message || "Done")
    } catch (error: any) {
      handleToast("error", error?.data?.message || "An error occurred")
    }
  }

  const getContactIcon = (text: string) => {
    const lower = text.toLowerCase()
    if (lower.includes("phone") || lower.includes("tel"))  return phoneIcon
    if (lower.includes("email") || lower.includes("mail")) return emailIcon
    return locationIcon
  }

  const navigate = useNavigate()

  const navigateToArea = (area: string) => navigate(area)

  const handleMenuButtonClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsOpen(prev => !prev)
  }

  const handleCloseMenu = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    setIsOpen(false)
    setActiveItem(isDesktop() ? "Packages" : null)
  }

  const handleDelayedNavigation = (e: React.MouseEvent, href: string) => {
    e.preventDefault()
    e.stopPropagation()
    ;(e.currentTarget as HTMLElement).blur?.()
    setIsOpen(false)
    setActiveItem(isDesktop() ? "Packages" : null)
    setTimeout(() => navigateToArea(href), 400)
  }

  const navigationItems: NavItem[] = [
    { label: "Home", href: "/" },
    {
      label: "Packages",
      href: "/packages",
      hasSubmenu: true,
      submenu: [
        { label: "Limited Editions", href: "/packages?filter=Limited%20Editions" },
        { label: "Packages",         href: "/packages" },
        { label: "Destinations",     href: "/destination" },
      ],
    },
    {
      label: "Experiences",
      href: "/Experiences",
      hasSubmenu: false,
    },
    {
      label: "Travel Tales",
      href: "/travel-tales",
      hasSubmenu: true,
      submenu: [
        { label: "Blogs & Article", href: "/blog?filter=All" },
        { label: "Gallery",         href: "/gallery" },
      ],
    },
    { label: "Contacts", href: "/contact?" },
  ]

  const activeSubmenu =
    navigationItems.find((item) => item.hasSubmenu && item.label === activeItem)?.submenu || []

  return (
    <>
      {isOpen && (
        <div
          className="L-menu-overlay"
          onClick={handleCloseMenu}
          onTouchStart={(e) => e.stopPropagation()}
        />
      )}

      {isVisible && (
        <button
          type="button"
          className="L-menu-button-wrapper"
          onClick={handleMenuButtonClick}
          aria-label="Toggle menu"
        >
          <img src={menubutton} alt="Menu" className="L-menu-button-image" draggable={false} />
        </button>
      )}

      <div
        className={`L-sidebar-menu ${isOpen ? "L-menu-open" : ""}`}
        style={{
          backgroundImage: `url(${background})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div
          className="L-sidebar-scrollable"
          onTouchStart={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          onWheel={(e) => e.stopPropagation()}
        >
          <div className="L-sidebar-header">
            <div
              className="L-sidebar-logo"
              onClick={(e) => handleDelayedNavigation(e, "/")}
              style={{ cursor: "pointer" }}
            >
              <img src={logo} alt="Himalayan Journeys" className="L-logo-icon" />
            </div>
            <button
              type="button"
              className="L-close-btn"
              onClick={handleCloseMenu}
              aria-label="Close menu"
            >
              ×
            </button>
          </div>

          <div className="L-sidebar-content">
            <nav className="L-sidebar-nav">
              {navigationItems.map((item, index) => (
                <div key={index} className="L-nav-item">
                  <div
                    onClick={(e) => {
                      (e.currentTarget as HTMLElement).blur?.()
                      if (item.hasSubmenu) {
                        e.preventDefault()
                        if (!isDesktop()) {
                          setActiveItem(activeItem === item.label ? null : item.label)
                        } else {
                          setActiveItem(item.label)
                        }
                      } else {
                        handleDelayedNavigation(e, item.href)
                      }
                    }}
                    className={`L-nav-link ${activeItem === item.label ? "L-nav-highlighted" : ""}`}
                  >
                    {item.label}
                    {item.hasSubmenu && (
                      <span
                        className={`L-dropdown-icon ${
                          activeItem === item.label ? "L-rotate-right" : "L-rotate-down"
                        }`}
                      >
                        <img src={arrow} alt="Arrow" className="L-arrow-button-image" />
                      </span>
                    )}
                  </div>

                  {item.hasSubmenu && (
                    <div
                      className={`L-submenu-below ${
                        activeItem === item.label ? "L-submenu-open" : ""
                      }`}
                    >
                      {item.submenu?.map((sub, i) => (
                        <div
                          key={i}
                          className="L-additional-link"
                          onClick={(e) => handleDelayedNavigation(e, sub.href)}
                        >
                          {sub.label}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>

            <div className="L-vertical-divider" />

            <div className="L-sidebar-additional">
              {activeSubmenu.map((sub, i) => (
                <div
                  key={i}
                  className="L-additional-link"
                  onClick={(e) => handleDelayedNavigation(e, sub.href)}
                >
                  {sub.label}
                </div>
              ))}
            </div>

            <div className="L-vertical-divider" />

            {/* Office Location — populated from Redux */}
            <div className="L-office-section">
              <div className="L-admin-controls" style={{ marginBottom: 8 }}>
                <Crudbutton onClick={() => setShowAddFooterModal(true)} />
              </div>
              <h3 className="L-office-title">Office Location</h3>
              <div className="L-office-info">
                {footerItems.length > 0 ? (
                  footerItems.map((item) => (
                    <div key={item.id} className="L-office-item">
                      <img
                        src={item.image ? `${ImageURL}/${item.image}` : getContactIcon(item.text ?? "")}
                        alt={item.text ?? ""}
                        className="L-office-icon"
                      />
                      <span>{item.text}</span>
                      <div className="L-admin-controls" style={{ marginLeft: "auto" }}>
                        <UpdateButton onClick={() => setSelectedFooterForEdit(item)} />
                        <Deletebutton onClick={() => handleDeleteFooter(item.id)} />
                      </div>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="L-office-item">
                      <img src={locationIcon} alt="Location" className="L-office-icon" />
                      <span>Kathmandu, Nepal</span>
                    </div>
                    <div className="L-office-item">
                      <img src={emailIcon} alt="Email" className="L-office-icon" />
                      <span>info@himalayanjourneys.com</span>
                    </div>
                    <div className="L-office-item">
                      <img src={phoneIcon} alt="Phone" className="L-office-icon" />
                      <span>065-580457, 065-580457</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Socials — populated from Redux */}
          <div className="L-social-section">
            <div className="L-admin-controls" style={{ marginBottom: 8 }}>
              <Crudbutton onClick={() => setShowAddSocialModal(true)} />
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {socials.length > 0 ? (
                socials.map((social) => (
                  <div key={social.id} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                   <a
                      href={social.url ?? "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="L-social-link"
                    >
                      {social.image
                        ? <img src={`${ImageURL}/${social.image}`} alt={social.text ?? "social"} className="L-social-icon" />
                        : social.text?.toLowerCase().includes("facebook")
                          ? <img src={facebook}  alt="Facebook"  className="L-social-icon" />
                          : social.text?.toLowerCase().includes("instagram")
                            ? <img src={instagram} alt="Instagram" className="L-social-icon" />
                            : social.text?.toLowerCase().includes("linkedin")
                              ? <img src={linkedin}  alt="LinkedIn"  className="L-social-icon" />
                              : <img src={x}         alt="X"         className="L-social-icon" />
                      }
                    </a>
                    <div className="L-admin-controls">
                      <UpdateButton onClick={() => setSelectedSocialForEdit(social)} />
                      <Deletebutton onClick={() => handleDeleteSocial(social.id)} />
                    </div>
                  </div>
                ))
              ) : (
                <>
                  <a href="#" className="L-social-link" aria-label="Facebook">
                    <img src={facebook}  alt="Facebook"  className="L-social-icon" />
                  </a>
                  <a href="#" className="L-social-link" aria-label="Twitter">
                    <img src={x}         alt="Twitter"   className="L-social-icon" />
                  </a>
                  <a href="#" className="L-social-link" aria-label="Instagram">
                    <img src={instagram} alt="Instagram" className="L-social-icon" />
                  </a>
                  <a href="#" className="L-social-link" aria-label="LinkedIn">
                    <img src={linkedin}  alt="LinkedIn"  className="L-social-icon" />
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showAddSocialModal && (
        <SocialForm onClose={() => setShowAddSocialModal(false)} />
      )}
      {selectedSocialForEdit && (
        <SocialForm
          item={selectedSocialForEdit}
          onClose={() => setSelectedSocialForEdit(undefined)}
        />
      )}

      {showAddFooterModal && (
        <FooterForm onClose={() => setShowAddFooterModal(false)} />
      )}
      {selectedFooterForEdit && (
        <FooterForm
          item={selectedFooterForEdit}
          onClose={() => setSelectedFooterForEdit(undefined)}
        />
      )}
    </>
  )
}
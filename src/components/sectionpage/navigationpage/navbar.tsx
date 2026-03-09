import { useState, useEffect, useRef } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import logo from "../../../../src/assets/image/journey.png"
import "./navbar.css"
import { isAuthenticated, removeAuthToken } from "../../../Helper/auth"

export const Navbar = () => {
  const location = useLocation()
  const isPackagesPage = location.pathname.startsWith("/packages")
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [showNavbar, setShowNavbar] = useState(true)
  const lastScrollTop = useRef(0)

  const handleDropdownToggle = (dropdown: string) => {
    setActiveDropdown((prev) => (prev === dropdown ? null : dropdown))
  }

  useEffect(() => {
    const handleScroll = () => {
      const currentScroll = window.pageYOffset || document.documentElement.scrollTop
      if (currentScroll > lastScrollTop.current && currentScroll > 60) {
        setShowNavbar(false)
      } else {
        setShowNavbar(true)
      }
      lastScrollTop.current = currentScroll <= 0 ? 0 : currentScroll
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest(".navbar-dropdown")) {
        setActiveDropdown(null)
      }
    }

    document.addEventListener("click", handleClickOutside)
    return () => {
      document.removeEventListener("click", handleClickOutside)
    }
  }, [])

  useEffect(() => {
    setActiveDropdown(null)
  }, [location.pathname])

  const navigate = useNavigate()
  function navigatetoArea(area: string) {
    navigate(`${area}`)
  }

  return (
    <nav
      className={`navbar ${isPackagesPage ? "navbar--packages" : ""} ${
        showNavbar ? "navbar--visible" : "navbar--hidden"
      }`}
    >
      <div className="navbar-container">
        <div className="navbar-content">
          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <img src={logo} alt="Himalayan Journeys" className="logo-image" />
          </Link>

          {/* Navigation Menu */}
          {isAuthenticated() && (
            <button className="P-discover-btn" onClick={() => removeAuthToken()}>
              Logout
            </button>
          )}

          <div className="navbar-menu">
            <Link to="/" className="navbar-link">
              Home
            </Link>

            {/* Packages Dropdown */}
            <div className="navbar-dropdown">
              <button
                className="navbar-dropdown-button"
                onClick={() => handleDropdownToggle("packages")}
              >
                <span>Packages</span>
                <svg className="dropdown-icon" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {activeDropdown === "packages" && (
                <div className="dropdown-menu">
                  <div
                    onClick={() => navigatetoArea("/packages?filter=Limited%20Editions")}
                    className="dropdown-item"
                  >
                    Limited Edition
                  </div>
                  <div onClick={() => navigatetoArea("/packages")} className="dropdown-item">
                    Packages
                  </div>
                  <div onClick={() => navigatetoArea("/destination")} className="dropdown-item">
                    Destinations
                  </div>
                </div>
              )}
            </div>

            <div className="navbar-dropdown">
              <Link
                to="/Experiences"
                className="navbar-dropdown-button"
                onClick={() => handleDropdownToggle("experiences")}
                style={{ textDecoration: "none" }}
              >
                <span>Experiences</span>
              </Link>
            </div>

            {/* Travel Tales Dropdown */}
            <div className="navbar-dropdown">
              <button
                className="navbar-dropdown-button"
                onClick={() => handleDropdownToggle("travel-tales")}
              >
                <span>Travel Tales</span>
                <svg className="dropdown-icon" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {activeDropdown === "travel-tales" && (
                <div className="dropdown-menu">
                  <div
                    onClick={() => navigatetoArea("/blog?filter=All")}
                    className="dropdown-item"
                  >
                    Blog & Article
                  </div>
                  <div onClick={() => navigatetoArea("/gallery")} className="dropdown-item">
                    Gallery
                  </div>
                </div>
              )}
            </div>

            <div onClick={() => navigatetoArea("/contact?")} className="navbar-link">
              Contacts
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="mobile-menu-button">
            <button
              className="mobile-button"
              onClick={() => {
                const event = new CustomEvent("openScrollMenu")
                window.dispatchEvent(event)
              }}
              aria-label="Open menu"
            >
              <svg className="mobile-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
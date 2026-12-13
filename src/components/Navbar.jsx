import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import "../styles/Navbar.css";
import parulLogo from "../assets/parul_logo.png";
import piercLogo from "../assets/PIERC.svg";
import eclubLogo from "../assets/eclub_logo.png";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Initiatives", href: "#initiatives" },
  { label: "Community", href: "#community" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState("#home");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth > 960) setMenuOpen(false);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handleNavClick = (href) => {
    setActiveHash(href);
    setMenuOpen(false);
  };

  return (
    <>
      <header
        className={`site-header ${scrolled ? "is-scrolled" : ""} ${
          menuOpen ? "menu-active" : ""
        }`}
      >
        <div className="header-inner">
          {/* Column 1 (Start): Brand Logos (Parul University | PIERC | eClub) */}
          <div className="brand-group">
            <a
              className="brand-university"
              href="#home"
              aria-label="Parul University home"
              onClick={() => handleNavClick("#home")}
            >
              <img
                src={parulLogo}
                alt="Parul University"
                className="brand-logo-img brand-logo-parul"
                draggable="false"
              />
            </a>

            <span className="brand-divider" aria-hidden="true" />

            <a
              className="brand-pierc"
              href="#home"
              aria-label="Parul Innovation & Entrepreneurship Research Centre home"
              onClick={() => handleNavClick("#home")}
            >
              <img
                src={piercLogo}
                alt="PIERC — Parul Innovation & Entrepreneurship Research Centre"
                className="brand-logo-img brand-logo-pierc"
                draggable="false"
              />
            </a>

            <span className="brand-divider" aria-hidden="true" />

            <a
              className="brand-eclub"
              href="#home"
              aria-label="eClub home"
              onClick={() => handleNavClick("#home")}
            >
              <img
                src={eclubLogo}
                alt="eClub"
                className="brand-logo-img brand-logo-eclub"
                draggable="false"
              />
            </a>
          </div>

          {/* Column 2 (Center): Desktop Pill Navigation */}
          <nav className="main-nav" aria-label="Primary">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={activeHash === item.href ? "is-active" : ""}
                onClick={() => handleNavClick(item.href)}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Column 3 (End): Login CTA + Mobile Menu Button */}
          <div className="header-actions">
            <Link className="login-button" to="/login">
              <span>Login</span>
            </Link>

            <button
              className={`menu-toggle ${menuOpen ? "is-open" : ""}`}
              type="button"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Drawer rendered via Portal to avoid backdrop-filter clipping */}
      {typeof document !== "undefined" &&
        createPortal(
          <div
            id="mobile-navigation"
            className={`mobile-drawer ${menuOpen ? "is-open" : ""}`}
            aria-hidden={!menuOpen}
          >
            <nav className="mobile-drawer-links" aria-label="Mobile Primary">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={activeHash === item.href ? "is-active" : ""}
                  onClick={() => handleNavClick(item.href)}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="mobile-drawer-footer">
              <Link
                className="mobile-login-button"
                to="/login"
                onClick={() => setMenuOpen(false)}
              >
                Member Login ↗
              </Link>
              <Link
                className="mobile-join-button"
                to="/join"
                onClick={() => setMenuOpen(false)}
              >
                Join E-Club →
              </Link>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
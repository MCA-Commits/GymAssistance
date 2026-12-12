/**
 * Responsive Navbar with GSAP slide-down entrance and scroll-aware styling.
 */
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Dumbbell, Menu, User, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { gsap, prefersReducedMotion } from "../utils/gsapConfig";
import { showSuccessAlert } from "../utils/swal";

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef(null);
  const navigate = useNavigate();

  // Slide down navbar on initial mount
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(navRef.current, {
        y: -70,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, navRef);
    return () => ctx.revert();
  }, []);

  // Toggle scrolled class based on window scroll position
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    showSuccessAlert("Logged out", "See you at your next training session!");
    navigate("/");
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header ref={navRef} className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={closeMenu}>
          <span className="brand-icon">
            <Dumbbell size={20} />
          </span>
          <span>
            FIT<span className="text-accent">ZONE</span>
          </span>
        </Link>

        <ul className={`nav-links ${menuOpen ? "open" : ""}`}>
          <li>
            <NavLink to="/" end className="nav-link" onClick={closeMenu}>
              Home
            </NavLink>
          </li>
          {user?.role !== "trainer" && (
            <li>
              <NavLink to="/plans" className="nav-link" onClick={closeMenu}>
                Plans
              </NavLink>
            </li>
          )}
          <li>
            <NavLink to="/trainers" className="nav-link" onClick={closeMenu}>
              Trainers
            </NavLink>
          </li>
          <li>
            <NavLink to="/schedule" className="nav-link" onClick={closeMenu}>
              Schedule
            </NavLink>
          </li>
          {user?.role !== "trainer" && (
            <li>
              <NavLink to="/bmi" className="nav-link" onClick={closeMenu}>
                BMI Calculator
              </NavLink>
            </li>
          )}
          {isAuthenticated && user?.role === "trainer" && (
            <li>
              <NavLink to="/trainer-portal" className="nav-link" onClick={closeMenu}>
                Trainer Portal
              </NavLink>
            </li>
          )}
          {menuOpen && (
            <li style={{ display: "flex", gap: "0.65rem", paddingTop: "0.5rem" }}>
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="btn btn-primary btn-sm" onClick={closeMenu}>
                    Dashboard
                  </Link>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                    Logout
                  </button>
                </>
              ) : (
                <Link to="/login" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Join / Login
                </Link>
              )}
            </li>
          )}
        </ul>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="btn btn-secondary btn-sm">
                <User size={16} />
                {user?.first_name || user?.username}
              </Link>
              <button type="button" className="btn btn-outline-accent btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Login
              </Link>
              <Link to="/plans" className="btn btn-primary btn-sm">
                Join Now
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}

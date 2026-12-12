/**
 * Global FitZone Footer with navigation links, gym hours, and contact info.
 */
import { Link } from "react-router-dom";
import { Dumbbell, Mail, MapPin, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-logo" style={{ marginBottom: "0.85rem" }}>
              <span className="brand-icon">
                <Dumbbell size={20} />
              </span>
              <span>
                FIT<span className="text-accent">ZONE</span>
              </span>
            </Link>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem", maxWidth: "300px" }}>
              High-performance strength, conditioning, and recovery studio built to help you break plateaus.
            </p>
          </div>

          <div>
            <h4 style={{ marginBottom: "0.85rem", fontSize: "0.95rem" }}>Explore</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
              <Link to="/plans">Membership Plans</Link>
              <Link to="/trainers">Meet Trainers</Link>
              <Link to="/schedule">Class Schedule</Link>
              <Link to="/bmi">BMI Calculator</Link>
            </div>
          </div>

          <div>
            <h4 style={{ marginBottom: "0.85rem", fontSize: "0.95rem" }}>Club Hours</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
              <span>Mon – Fri: 5:00 AM – 11:00 PM</span>
              <span>Saturday: 6:00 AM – 10:00 PM</span>
              <span>Sunday: 7:00 AM – 8:00 PM</span>
            </div>
          </div>

          <div>
            <h4 style={{ marginBottom: "0.85rem", fontSize: "0.95rem" }}>Contact</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                <MapPin size={15} className="text-accent" /> 420 Ironworks Ave, Metro City
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                <Phone size={15} className="text-accent" /> (555) 234-8900
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                <Mail size={15} className="text-accent" /> hello@fitzone.gym
              </span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} FitZone Athletics. All rights reserved.</span>
          <span>Train Hard. Recover Smart. Stay Consistent.</span>
        </div>
      </div>
    </footer>
  );
}

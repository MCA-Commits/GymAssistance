/**
 * Reusable trainer profile card component with availability, training place, and booking link.
 */
import { Link } from "react-router-dom";
import { Award, CalendarPlus, MapPin } from "lucide-react";

const FALLBACK_PHOTO =
  "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=700&q=80";

export default function TrainerCard({ trainer }) {
  const isAvailable = trainer.is_available !== false;

  return (
    <article className="card trainer-card">
      <div className="trainer-img-wrap">
        <img
          src={trainer.photo_url || FALLBACK_PHOTO}
          alt={trainer.name}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_PHOTO;
          }}
        />
        <span className="trainer-exp-badge">{trainer.experience_years}+ Yrs Exp</span>
        <span
          style={{
            position: "absolute",
            top: "0.9rem",
            left: "0.9rem",
            background: isAvailable ? "rgba(34, 197, 94, 0.9)" : "rgba(100, 116, 139, 0.88)",
            color: "#090a0f",
            fontSize: "0.72rem",
            fontWeight: 700,
            padding: "0.24rem 0.65rem",
            borderRadius: "999px",
          }}
        >
          {isAvailable ? "Available" : "Unavailable"}
        </span>
      </div>

      <div className="trainer-body">
        <span className="trainer-specialty">{trainer.specialty}</span>
        <h3 style={{ fontSize: "1.3rem", fontWeight: 700 }}>{trainer.name}</h3>
        {trainer.available_location && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.35rem",
              fontSize: "0.82rem",
              color: "var(--text-secondary)",
            }}
          >
            <MapPin size={14} className="text-accent" />
            <span>Place: {trainer.available_location}</span>
          </div>
        )}
        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", flex: 1 }}>
          {trainer.bio}
        </p>
        {trainer.certifications && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.45rem",
              fontSize: "0.8rem",
              color: "var(--accent-lime)",
              marginTop: "0.25rem",
              paddingTop: "0.6rem",
              borderTop: "1px solid var(--border-subtle)",
            }}
          >
            <Award size={15} />
            <span>{trainer.certifications}</span>
          </div>
        )}
        <Link
          to={`/schedule?trainer_id=${trainer.id}`}
          className="btn btn-outline-accent btn-sm"
          style={{ width: "100%", marginTop: "0.65rem" }}
        >
          <CalendarPlus size={15} />
          Book Training Place
        </Link>
      </div>
    </article>
  );
}

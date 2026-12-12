/**
 * Reusable weekly class schedule table with GSAP staggered row reveal on filter change.
 */
import { useEffect, useRef } from "react";
import { Calendar, Clock, MapPin } from "lucide-react";
import { gsap, prefersReducedMotion } from "../utils/gsapConfig";

function formatTime(timeStr) {
  if (!timeStr) return "";
  const [hours, minutes] = timeStr.split(":");
  const h = Number(hours);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${minutes} ${ampm}`;
}

export default function ScheduleTable({
  classes,
  bookedIds = new Set(),
  onBook,
  bookingId,
  isTrainer = false,
  trainerProfileId = null,
  onViewBooked,
}) {
  const tbodyRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !tbodyRef.current || classes.length === 0) return;
    const rows = tbodyRef.current.querySelectorAll("tr");
    const ctx = gsap.context(() => {
      gsap.fromTo(
        rows,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.055,
          ease: "power2.out",
          clearProps: "transform",
        }
      );
    }, tbodyRef);
    return () => ctx.revert();
  }, [classes]);

  if (classes.length === 0) {
    return (
      <div className="card" style={{ textAlign: "center", padding: "3rem 1.5rem" }}>
        <p style={{ color: "var(--text-secondary)" }}>
          No classes scheduled for this day filter. Try selecting another day!
        </p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="schedule-table">
        <thead>
          <tr>
            <th>Day</th>
            <th>Time</th>
            <th>Class</th>
            <th>Trainer</th>
            <th>Place of Training</th>
            <th>Spots</th>
            <th>Intensity</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody ref={tbodyRef}>
          {classes.map((item) => {
            const isBooked = bookedIds.has(item.id);
            const isFull = item.booked_count >= item.capacity;
            const intensityClass = `badge-${item.intensity.toLowerCase()}`;

            return (
              <tr key={item.id}>
                <td>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontWeight: 600 }}>
                    <Calendar size={15} className="text-accent" />
                    {item.day_of_week}
                  </span>
                </td>
                <td style={{ color: "var(--text-secondary)", whiteSpace: "nowrap" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                    <Clock size={15} />
                    {formatTime(item.start_time)} – {formatTime(item.end_time)}
                  </span>
                </td>
                <td style={{ fontWeight: 700 }}>{item.title}</td>
                <td style={{ color: "var(--text-secondary)" }}>{item.trainer_name}</td>
                <td style={{ color: "var(--text-secondary)" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                    <MapPin size={14} className="text-accent" />
                    {item.room}
                  </span>
                </td>
                <td style={{ color: "var(--text-secondary)", fontSize: "0.85rem", whiteSpace: "nowrap" }}>
                  {item.spots_left ?? Math.max(0, item.capacity - item.booked_count)} / {item.capacity} left
                </td>
                <td>
                  <span className={`badge ${intensityClass}`}>{item.intensity}</span>
                </td>
                <td>
                  {isTrainer && trainerProfileId && item.trainer === trainerProfileId ? (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-accent"
                      onClick={() => onViewBooked && onViewBooked(item)}
                    >
                      Booked Persons ({item.booked_count})
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={`btn btn-sm ${isBooked ? "btn-secondary" : "btn-primary"}`}
                      disabled={isBooked || isFull || bookingId === item.id}
                      onClick={() => onBook(item)}
                    >
                      {isBooked
                        ? "Booked"
                        : isFull
                        ? "Full"
                        : bookingId === item.id
                        ? "Booking..."
                        : "Book Class"}
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

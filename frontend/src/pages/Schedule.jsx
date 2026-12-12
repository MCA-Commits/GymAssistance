/**
 * Schedule Page: Weekly class timetable with day/trainer filter, trainer session creation, and trainee booking.
 */
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PlusCircle, Users, X } from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import ScheduleTable from "../components/ScheduleTable";
import { TRAINING_PLACES } from "./TrainerPortal";
import { showSuccessAlert } from "../utils/swal";

const DAYS = ["All", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function Schedule() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const trainerIdParam = searchParams.get("trainer_id");

  const [selectedDay, setSelectedDay] = useState("All");
  const [selectedPlace, setSelectedPlace] = useState("All");
  const [classes, setClasses] = useState([]);
  const [bookedIds, setBookedIds] = useState(new Set());
  const [trainerBookings, setTrainerBookings] = useState([]);
  const [showBookedPanel, setShowBookedPanel] = useState(false);
  const [selectedSessionFilter, setSelectedSessionFilter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingId, setBookingId] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Trainer create session form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [sessionForm, setSessionForm] = useState({
    title: "",
    day_of_week: "Monday",
    start_time: "09:00",
    end_time: "10:00",
    room: user?.trainer_profile?.available_location || "Main Arena",
    capacity: 20,
    intensity: "Medium",
  });

  const fetchSchedule = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedDay !== "All" && selectedDay !== "Booked") {
        params.day = selectedDay;
      }
      if (trainerIdParam) {
        params.trainer_id = trainerIdParam;
      }
      const { data } = await axiosClient.get("/schedule/", { params });
      setClasses(data);
    } catch {
      setMessage({ type: "error", text: "Could not load class schedule." });
    } finally {
      setLoading(false);
    }
  }, [selectedDay, trainerIdParam]);

  const fetchUserBookings = useCallback(async () => {
    if (!isAuthenticated) {
      setBookedIds(new Set());
      setTrainerBookings([]);
      return;
    }
    try {
      const { data } = await axiosClient.get("/bookings/");
      setBookedIds(new Set(data.map((b) => b.class_schedule)));
      if (user?.role === "trainer") {
        const tbRes = await axiosClient.get("/trainer/bookings/");
        setTrainerBookings(tbRes.data);
      }
    } catch {
      // Ignore if token expired
    }
  }, [isAuthenticated, user?.role]);

  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  useEffect(() => {
    fetchUserBookings();
  }, [fetchUserBookings]);

  const handleBook = async (classItem) => {
    setMessage({ type: "", text: "" });
    if (!isAuthenticated) {
      navigate("/login", { state: { from: "/schedule" } });
      return;
    }
    setBookingId(classItem.id);
    try {
      await axiosClient.post("/bookings/", { class_schedule: classItem.id });
      setBookedIds((prev) => new Set(prev).add(classItem.id));
      setMessage({
        type: "success",
        text: `Booked "${classItem.title}" at ${classItem.room} on ${classItem.day_of_week}!`,
      });
      showSuccessAlert(
        "Good job!",
        `Booked "${classItem.title}" at ${classItem.room} on ${classItem.day_of_week}!`
      );
      fetchSchedule();
    } catch (err) {
      const detail =
        err.response?.data?.non_field_errors?.[0] ||
        err.response?.data?.detail ||
        "Could not book this class.";
      setMessage({ type: "error", text: detail });
    } finally {
      setBookingId(null);
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setCreating(true);
    try {
      await axiosClient.post("/schedule/", {
        ...sessionForm,
        capacity: Number(sessionForm.capacity) || 20,
      });
      setMessage({ type: "success", text: `Training session "${sessionForm.title}" created!` });
      showSuccessAlert("Good job!", `Training session "${sessionForm.title}" is now live!`);
      setShowCreateForm(false);
      setSessionForm((prev) => ({ ...prev, title: "" }));
      fetchSchedule();
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.detail || "Could not create training session.",
      });
    } finally {
      setCreating(false);
    }
  };

  const dayFiltered =
    selectedDay === "Booked"
      ? classes.filter((item) => bookedIds.has(item.id))
      : classes;

  const visibleClasses =
    selectedPlace === "All"
      ? dayFiltered
      : dayFiltered.filter((item) => item.room === selectedPlace);

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Weekly Timetable</span>
          <h1 className="section-title">CLASS SCHEDULE</h1>
          <p className="section-subtitle">
            Filter by day, pick a training place, and reserve your spot in seconds.
          </p>
        </div>

        <div className="filter-pills" role="tablist" aria-label="Filter classes by day">
          {DAYS.map((day) => (
            <button
              key={day}
              type="button"
              className={`filter-pill ${selectedDay === day ? "active" : ""}`}
              onClick={() => setSelectedDay(day)}
            >
              {day}
            </button>
          ))}
          <button
            type="button"
            className={`filter-pill ${selectedDay === "Booked" ? "active" : ""}`}
            onClick={() => setSelectedDay("Booked")}
          >
            Booked{isAuthenticated && bookedIds.size > 0 ? ` (${bookedIds.size})` : ""}
          </button>
        </div>

        <div className="filter-pills" role="tablist" aria-label="Filter classes by place of training">
          {["All", ...TRAINING_PLACES].map((place) => (
            <button
              key={place}
              type="button"
              className={`filter-pill ${selectedPlace === place ? "active" : ""}`}
              onClick={() => setSelectedPlace(place)}
            >
              {place === "All" ? "All Places" : place}
            </button>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "0.75rem",
            marginBottom: "1.25rem",
          }}
        >
          <div>
            {trainerIdParam && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSearchParams({})}
              >
                <X size={15} /> Clear Trainer Filter
              </button>
            )}
          </div>

          {user?.role === "trainer" && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
              <button
                type="button"
                className="btn btn-outline-accent btn-sm"
                onClick={() => {
                  setSelectedSessionFilter(null);
                  setShowBookedPanel((prev) => !prev);
                }}
              >
                <Users size={16} />
                Booked Persons ({trainerBookings.length})
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setShowCreateForm((prev) => !prev)}
              >
                <PlusCircle size={16} />
                {showCreateForm ? "Close Session Form" : "Create Training Session"}
              </button>
            </div>
          )}
        </div>

        {showBookedPanel && user?.role === "trainer" && (
          <div className="card" style={{ marginBottom: "1.75rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Users size={20} className="text-lime" />
                <h2 style={{ fontSize: "1.25rem", fontWeight: 700 }}>
                  {selectedSessionFilter
                    ? `Booked Persons — ${selectedSessionFilter.title}`
                    : `All Booked Persons (${trainerBookings.length})`}
                </h2>
              </div>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                {selectedSessionFilter && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSelectedSessionFilter(null)}
                  >
                    Show All
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowBookedPanel(false)}
                >
                  <X size={15} /> Close
                </button>
              </div>
            </div>

            {(() => {
              const filtered = selectedSessionFilter
                ? trainerBookings.filter((tb) => tb.class_schedule === selectedSessionFilter.id)
                : trainerBookings;

              if (filtered.length === 0) {
                return (
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                    No trainees have booked {selectedSessionFilter ? "this session" : "your sessions"} yet.
                  </p>
                );
              }

              return (
                <div className="grid-2">
                  {filtered.map((tb) => (
                    <div
                      key={tb.id}
                      style={{
                        padding: "0.95rem 1rem",
                        borderRadius: "var(--radius-sm)",
                        background: "var(--bg-secondary)",
                        border: "1px solid var(--border-subtle)",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                        <div style={{ fontWeight: 700 }}>
                          {tb.trainee_name}{" "}
                          <span style={{ color: "var(--text-muted)", fontWeight: 500 }}>
                            @{tb.trainee_username}
                          </span>
                        </div>
                        <span className="badge badge-low">{tb.class_details.room}</span>
                      </div>
                      <div style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: "0.3rem" }}>
                        Session: <strong>{tb.class_details.title}</strong> ({tb.class_details.day_of_week} •{" "}
                        {tb.class_details.start_time.slice(0, 5)})
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.3rem" }}>
                        Email: {tb.trainee_email || "—"} • Phone: {tb.trainee_phone || "—"}
                      </div>
                      {tb.trainee_fitness_goal && (
                        <div style={{ fontSize: "0.8rem", color: "var(--accent-lime)", marginTop: "0.25rem" }}>
                          Goal: {tb.trainee_fitness_goal}
                        </div>
                      )}
                      <div style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
                        Booked on: {new Date(tb.booked_at).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

        {showCreateForm && user?.role === "trainer" && (
          <form className="card" style={{ marginBottom: "1.75rem" }} onSubmit={handleCreateSession}>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "1rem" }}>
              Host a New Training Session
            </h2>
            <div className="grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="sc-title">Session Title *</label>
                <input
                  id="sc-title"
                  type="text"
                  placeholder="e.g., Morning Kettlebell Burn"
                  className="form-input"
                  value={sessionForm.title}
                  onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="sc-day">Day *</label>
                <select
                  id="sc-day"
                  className="form-select"
                  value={sessionForm.day_of_week}
                  onChange={(e) => setSessionForm({ ...sessionForm, day_of_week: e.target.value })}
                >
                  {DAYS.filter((d) => d !== "All").map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="sc-room">Place of Training *</label>
                <select
                  id="sc-room"
                  className="form-select"
                  value={sessionForm.room}
                  onChange={(e) => setSessionForm({ ...sessionForm, room: e.target.value })}
                >
                  {TRAINING_PLACES.map((place) => (
                    <option key={place} value={place}>{place}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid-4">
              <div className="form-group">
                <label className="form-label" htmlFor="sc-start">Start Time *</label>
                <input
                  id="sc-start"
                  type="time"
                  className="form-input"
                  value={sessionForm.start_time}
                  onChange={(e) => setSessionForm({ ...sessionForm, start_time: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="sc-end">End Time *</label>
                <input
                  id="sc-end"
                  type="time"
                  className="form-input"
                  value={sessionForm.end_time}
                  onChange={(e) => setSessionForm({ ...sessionForm, end_time: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="sc-cap">Capacity</label>
                <input
                  id="sc-cap"
                  type="number"
                  min="1"
                  max="100"
                  className="form-input"
                  value={sessionForm.capacity}
                  onChange={(e) => setSessionForm({ ...sessionForm, capacity: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="sc-int">Intensity</label>
                <select
                  id="sc-int"
                  className="form-select"
                  value={sessionForm.intensity}
                  onChange={(e) => setSessionForm({ ...sessionForm, intensity: e.target.value })}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? "Creating..." : "Publish Training Session"}
            </button>
          </form>
        )}

        {message.text && (
          <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`}>
            {message.text}
          </div>
        )}

        {selectedDay === "Booked" && !isAuthenticated && (
          <div
            className="alert alert-info"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.75rem",
            }}
          >
            <span>Please log in to view your booked classes.</span>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => navigate("/login", { state: { from: "/schedule" } })}
            >
              Login
            </button>
          </div>
        )}

        {loading ? (
          <div className="spinner-wrap">
            <div className="spinner" />
            <span>Loading timetable...</span>
          </div>
        ) : (
          <ScheduleTable
            classes={visibleClasses}
            bookedIds={bookedIds}
            bookingId={bookingId}
            onBook={handleBook}
            isTrainer={user?.role === "trainer"}
            trainerProfileId={user?.trainer_profile?.id}
            onViewBooked={(classItem) => {
              setSelectedSessionFilter(classItem);
              setShowBookedPanel(true);
            }}
          />
        )}
      </div>
    </section>
  );
}

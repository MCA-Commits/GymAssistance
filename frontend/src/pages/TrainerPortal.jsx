/**
 * Dedicated Trainer Portal Page (/trainer-portal):
 * - Select Training Place (Boxing Ring, Turf Zone, Iron Pit, Main Arena, Zen Studio)
 * - Set "Available Here" status & trainer profile
 * - Create & manage training sessions for those places
 * - View trainees who booked the trainer's sessions
 */
import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Dumbbell, MapPin, PlusCircle, Save, Trash2, Users } from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import { showSuccessAlert } from "../utils/swal";

export const TRAINING_PLACES = [
  "Boxing Ring",
  "Turf Zone",
  "Iron Pit",
  "Main Arena",
  "Zen Studio",
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function TrainerPortal() {
  const { user, refreshProfile } = useAuth();

  const [trainerSessions, setTrainerSessions] = useState([]);
  const [trainerBookings, setTrainerBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [savingTrainer, setSavingTrainer] = useState(false);
  const [creatingSession, setCreatingSession] = useState(false);
  const [error, setError] = useState("");

  const [trainerForm, setTrainerForm] = useState({
    name: "",
    specialty: "",
    experience_years: 1,
    available_location: "Main Arena",
    is_available: true,
    certifications: "",
    bio: "",
  });

  const [sessionForm, setSessionForm] = useState({
    title: "",
    day_of_week: "Monday",
    start_time: "09:00",
    end_time: "10:00",
    room: "Main Arena",
    capacity: 20,
    intensity: "Medium",
  });

  const loadTrainerData = useCallback(async () => {
    if (!user?.trainer_profile?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [sessRes, bookRes] = await Promise.all([
        axiosClient.get("/schedule/", { params: { trainer_id: user.trainer_profile.id } }),
        axiosClient.get("/trainer/bookings/"),
      ]);
      setTrainerSessions(sessRes.data);
      setTrainerBookings(bookRes.data);
    } catch {
      setError("Could not load trainer portal data.");
    } finally {
      setLoading(false);
    }
  }, [user?.trainer_profile?.id]);

  useEffect(() => {
    loadTrainerData();
  }, [loadTrainerData]);

  useEffect(() => {
    if (user?.trainer_profile) {
      const tp = user.trainer_profile;
      const place = TRAINING_PLACES.includes(tp.available_location)
        ? tp.available_location
        : "Main Arena";
      setTrainerForm({
        name: tp.name || "",
        specialty: tp.specialty || "",
        experience_years: tp.experience_years ?? 1,
        available_location: place,
        is_available: tp.is_available !== false,
        certifications: tp.certifications || "",
        bio: tp.bio || "",
      });
      setSessionForm((prev) => ({ ...prev, room: place }));
    }
  }, [user]);

  if (user && user.role !== "trainer") {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSelectPlace = (place) => {
    setTrainerForm((prev) => ({ ...prev, available_location: place }));
    setSessionForm((prev) => ({ ...prev, room: place }));
  };

  const handleTrainerSave = async (e) => {
    e.preventDefault();
    setError("");
    setSavingTrainer(true);
    try {
      await axiosClient.put("/trainers/me/", {
        ...trainerForm,
        experience_years: Number(trainerForm.experience_years) || 1,
      });
      await refreshProfile();
      showSuccessAlert(
        "Good job!",
        `You are marked ${trainerForm.is_available ? "Available" : "Unavailable"} at ${trainerForm.available_location}.`
      );
    } catch {
      setError("Could not update trainer availability.");
    } finally {
      setSavingTrainer(false);
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    setError("");
    setCreatingSession(true);
    try {
      await axiosClient.post("/schedule/", {
        ...sessionForm,
        capacity: Number(sessionForm.capacity) || 20,
      });
      showSuccessAlert(
        "Good job!",
        `Session "${sessionForm.title}" published at ${sessionForm.room}!`
      );
      setSessionForm((prev) => ({ ...prev, title: "" }));
      loadTrainerData();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not create training session.");
    } finally {
      setCreatingSession(false);
    }
  };

  const handleDeleteSession = async (sessionId) => {
    try {
      await axiosClient.delete(`/schedule/${sessionId}/`);
      setTrainerSessions((prev) => prev.filter((s) => s.id !== sessionId));
      showSuccessAlert("Session Removed", "Your training session has been deleted.");
    } catch {
      setError("Could not delete session.");
    }
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-header" style={{ marginBottom: "2rem" }}>
          <span className="section-eyebrow">Trainer Portal</span>
          <h1 className="section-title">MANAGE TRAINING PLACES &amp; SESSIONS</h1>
          <p className="section-subtitle">
            Select your training zone, mark yourself available, and publish sessions for trainees to book.
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Quick Training Place Selector */}
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
            <MapPin size={20} className="text-accent" />
            <h2 style={{ fontSize: "1.25rem", fontWeight: 700 }}>
              Select Your Active Place of Training
            </h2>
          </div>
          <div className="filter-pills" style={{ justifyContent: "flex-start", marginBottom: 0 }}>
            {TRAINING_PLACES.map((place) => (
              <button
                key={place}
                type="button"
                className={`filter-pill ${trainerForm.available_location === place ? "active" : ""}`}
                onClick={() => handleSelectPlace(place)}
              >
                {place}
              </button>
            ))}
          </div>
        </div>

        {/* Availability & Create Session Forms */}
        <div className="grid-2" style={{ alignItems: "start", marginBottom: "2rem" }}>
          <form className="card" onSubmit={handleTrainerSave}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
              <MapPin size={20} className="text-lime" />
              <h2 style={{ fontSize: "1.3rem", fontWeight: 700 }}>
                Availability &amp; Trainer Profile
              </h2>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="tp-avail">Availability Status</label>
                <select
                  id="tp-avail"
                  className="form-select"
                  value={trainerForm.is_available ? "true" : "false"}
                  onChange={(e) =>
                    setTrainerForm({ ...trainerForm, is_available: e.target.value === "true" })
                  }
                >
                  <option value="true">I am available here</option>
                  <option value="false">Unavailable</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="tp-place">Place of Training *</label>
                <select
                  id="tp-place"
                  className="form-select"
                  value={trainerForm.available_location}
                  onChange={(e) => handleSelectPlace(e.target.value)}
                >
                  {TRAINING_PLACES.map((place) => (
                    <option key={place} value={place}>{place}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="tp-spec">Specialty *</label>
                <input
                  id="tp-spec"
                  type="text"
                  className="form-input"
                  value={trainerForm.specialty}
                  onChange={(e) => setTrainerForm({ ...trainerForm, specialty: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="tp-exp">Experience (Years)</label>
                <input
                  id="tp-exp"
                  type="number"
                  min="1"
                  className="form-input"
                  value={trainerForm.experience_years}
                  onChange={(e) =>
                    setTrainerForm({ ...trainerForm, experience_years: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tp-bio">Bio</label>
              <textarea
                id="tp-bio"
                rows="3"
                className="form-input"
                value={trainerForm.bio}
                onChange={(e) => setTrainerForm({ ...trainerForm, bio: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={savingTrainer}>
              <Save size={16} />
              {savingTrainer ? "Saving..." : "Save Availability"}
            </button>
          </form>

          <form className="card" onSubmit={handleCreateSession}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
              <PlusCircle size={20} className="text-accent" />
              <h2 style={{ fontSize: "1.3rem", fontWeight: 700 }}>
                Create Bookable Training Session
              </h2>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="tps-title">Session Title *</label>
                <input
                  id="tps-title"
                  type="text"
                  placeholder="e.g., Heavy Bag & Conditioning"
                  className="form-input"
                  value={sessionForm.title}
                  onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="tps-day">Day</label>
                <select
                  id="tps-day"
                  className="form-select"
                  value={sessionForm.day_of_week}
                  onChange={(e) => setSessionForm({ ...sessionForm, day_of_week: e.target.value })}
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="tps-start">Start Time</label>
                <input
                  id="tps-start"
                  type="time"
                  className="form-input"
                  value={sessionForm.start_time}
                  onChange={(e) => setSessionForm({ ...sessionForm, start_time: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="tps-end">End Time</label>
                <input
                  id="tps-end"
                  type="time"
                  className="form-input"
                  value={sessionForm.end_time}
                  onChange={(e) => setSessionForm({ ...sessionForm, end_time: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="tps-cap">Capacity</label>
                <input
                  id="tps-cap"
                  type="number"
                  min="1"
                  max="100"
                  className="form-input"
                  value={sessionForm.capacity}
                  onChange={(e) => setSessionForm({ ...sessionForm, capacity: e.target.value })}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="tps-room">Place of Training *</label>
                <select
                  id="tps-room"
                  className="form-select"
                  value={sessionForm.room}
                  onChange={(e) => setSessionForm({ ...sessionForm, room: e.target.value })}
                >
                  {TRAINING_PLACES.map((place) => (
                    <option key={place} value={place}>{place}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="tps-int">Intensity</label>
                <select
                  id="tps-int"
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

            <button type="submit" className="btn btn-primary" disabled={creatingSession}>
              <Dumbbell size={16} />
              {creatingSession ? "Publishing..." : "Publish Session"}
            </button>
          </form>
        </div>

        {/* Hosted Sessions & Trainees Who Booked */}
        <div className="grid-2" style={{ alignItems: "start" }}>
          <div className="card">
            <h2 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: "1rem" }}>
              My Hosted Sessions ({trainerSessions.length})
            </h2>
            {loading ? (
              <div className="spinner-wrap" style={{ padding: "1.5rem" }}>
                <div className="spinner" />
              </div>
            ) : trainerSessions.length === 0 ? (
              <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                No sessions created yet. Use the form above to publish a training session.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {trainerSessions.map((s) => (
                  <div
                    key={s.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.75rem",
                      padding: "0.85rem 1rem",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--bg-secondary)",
                      border: "1px solid var(--border-subtle)",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>{s.title}</div>
                      <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                        {s.day_of_week} • {s.start_time.slice(0, 5)} • <strong>{s.room}</strong> ({s.booked_count}/{s.capacity} booked)
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      aria-label="Delete session"
                      onClick={() => handleDeleteSession(s.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
              <Users size={19} className="text-lime" />
              <h2 style={{ fontSize: "1.3rem", fontWeight: 700 }}>
                Trainees Who Booked ({trainerBookings.length})
              </h2>
            </div>
            {loading ? (
              <div className="spinner-wrap" style={{ padding: "1.5rem" }}>
                <div className="spinner" />
              </div>
            ) : trainerBookings.length === 0 ? (
              <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                No trainees have booked your sessions yet.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {trainerBookings.map((tb) => (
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
                        {tb.trainee_name} <span style={{ color: "var(--text-muted)", fontWeight: 500 }}>@{tb.trainee_username}</span>
                      </div>
                      <span className="badge badge-low">{tb.class_details.room}</span>
                    </div>
                    <div style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: "0.3rem" }}>
                      Session: <strong>{tb.class_details.title}</strong> ({tb.class_details.day_of_week} • {tb.class_details.start_time.slice(0, 5)})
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
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

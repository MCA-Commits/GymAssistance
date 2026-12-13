/**
 * Member Dashboard (Protected):
 * - Trainee: Membership status, booked classes, BMI chart, profile edit, logout
 * - Trainer: Trainer availability & training place, create session, hosted sessions & trainee bookings
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  CalendarCheck,
  Crown,
  Dumbbell,
  LogOut,
  MapPin,
  PlusCircle,
  Save,
  Trash2,
  Users,
} from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import BMIChart from "../components/BMIChart";
import { gsap, prefersReducedMotion } from "../utils/gsapConfig";
import { showSuccessAlert } from "../utils/swal";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function Dashboard() {
  const { user, logout, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [bmiHistory, setBmiHistory] = useState([]);
  const [trainerSessions, setTrainerSessions] = useState([]);
  const [trainerBookings, setTrainerBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });

  // Trainer availability & profile state
  const [savingTrainer, setSavingTrainer] = useState(false);
  const [trainerMsg, setTrainerMsg] = useState({ type: "", text: "" });
  const [trainerForm, setTrainerForm] = useState({
    name: "",
    specialty: "",
    experience_years: 1,
    available_location: "Main Arena",
    is_available: true,
    certifications: "",
    bio: "",
  });

  // Trainer create session state
  const [creatingSession, setCreatingSession] = useState(false);
  const [sessionMsg, setSessionMsg] = useState({ type: "", text: "" });
  const [sessionForm, setSessionForm] = useState({
    title: "",
    day_of_week: "Monday",
    start_time: "09:00",
    end_time: "10:00",
    room: "Main Arena",
    capacity: 20,
    intensity: "Medium",
  });

  const [profileForm, setProfileForm] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    age: user?.age ?? "",
    gender: user?.gender || "",
    fitness_goal: user?.fitness_goal || "",
  });

  const statsRef = useRef(null);
  const isTrainer = user?.role === "trainer";

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const requests = [
        axiosClient.get("/bookings/"),
        axiosClient.get("/bmi/"),
      ];
      if (isTrainer && user?.trainer_profile?.id) {
        requests.push(
          axiosClient.get("/schedule/", { params: { trainer_id: user.trainer_profile.id } }),
          axiosClient.get("/trainer/bookings/")
        );
      }
      const results = await Promise.all(requests);
      setBookings(results[0].data);
      setBmiHistory(results[1].data);
      if (isTrainer && user?.trainer_profile?.id) {
        setTrainerSessions(results[2]?.data || []);
        setTrainerBookings(results[3]?.data || []);
      }
    } catch {
      // Handled gracefully
    } finally {
      setLoading(false);
    }
  }, [isTrainer, user?.trainer_profile?.id]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        phone: user.phone || "",
        age: user.age ?? "",
        gender: user.gender || "",
        fitness_goal: user.fitness_goal || "",
      });
      if (user.trainer_profile) {
        const tp = user.trainer_profile;
        setTrainerForm({
          name: tp.name || "",
          specialty: tp.specialty || "",
          experience_years: tp.experience_years ?? 1,
          available_location: tp.available_location || "Main Arena",
          is_available: tp.is_available !== false,
          certifications: tp.certifications || "",
          bio: tp.bio || "",
        });
        setSessionForm((prev) => ({
          ...prev,
          room: tp.available_location || prev.room,
        }));
      }
    }
  }, [user]);

  // GSAP stat card fade-in & counter animation
  useEffect(() => {
    if (loading || prefersReducedMotion() || !statsRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".dash-stat-card", {
        y: 24,
        opacity: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: "power2.out",
        clearProps: "transform",
      });

      const counters = statsRef.current.querySelectorAll("[data-count-target]");
      counters.forEach((el) => {
        const target = parseFloat(el.getAttribute("data-count-target") || "0");
        const isFloat = el.getAttribute("data-is-float") === "true";
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 0.9,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = isFloat ? obj.val.toFixed(1) : Math.round(obj.val).toString();
          },
        });
      });
    }, statsRef);
    return () => ctx.revert();
  }, [loading]);

  const handleCancelBooking = async (bookingId) => {
    try {
      await axiosClient.delete(`/bookings/${bookingId}/`);
      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
      showSuccessAlert("Booking Cancelled", "Your class reservation has been removed.");
    } catch {
      // Ignore error
    }
  };

  const handleTrainerSave = async (e) => {
    e.preventDefault();
    setSavingTrainer(true);
    setTrainerMsg({ type: "", text: "" });
    try {
      await axiosClient.put("/trainers/me/", {
        ...trainerForm,
        experience_years: Number(trainerForm.experience_years) || 1,
      });
      await refreshProfile();
      setTrainerMsg({
        type: "success",
        text: "Availability & trainer profile updated! Trainees can now see your status.",
      });
      showSuccessAlert("Good job!", "Availability & place of training updated!");
    } catch {
      setTrainerMsg({ type: "error", text: "Could not update trainer availability." });
    } finally {
      setSavingTrainer(false);
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    setCreatingSession(true);
    setSessionMsg({ type: "", text: "" });
    try {
      await axiosClient.post("/schedule/", {
        ...sessionForm,
        capacity: Number(sessionForm.capacity) || 20,
      });
      setSessionMsg({ type: "success", text: `Session "${sessionForm.title}" published!` });
      showSuccessAlert("Good job!", `Training session "${sessionForm.title}" is now live!`);
      setSessionForm((prev) => ({ ...prev, title: "" }));
      loadDashboardData();
    } catch (err) {
      setSessionMsg({
        type: "error",
        text: err.response?.data?.detail || "Could not create session.",
      });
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
      // Ignore error
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg({ type: "", text: "" });
    try {
      const payload = {
        ...profileForm,
        age: profileForm.age === "" ? null : Number(profileForm.age),
      };
      await axiosClient.put("/profile/", payload);
      await refreshProfile();
      setProfileMsg({ type: "success", text: "Profile updated successfully!" });
      showSuccessAlert("Good job!", "Profile updated successfully!");
    } catch {
      setProfileMsg({ type: "error", text: "Failed to update profile." });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = () => {
    logout();
    showSuccessAlert("Logged out", "See you at your next training session!");
    navigate("/");
  };

  const membership = user?.active_membership;
  const latestBmi = bmiHistory[0];

  return (
    <section className="section">
      <div className="container">
        {/* Welcome Header */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            marginBottom: "2.25rem",
          }}
        >
          <div>
            <span className="section-eyebrow">
              {isTrainer ? "Trainer Studio & Dashboard" : "Trainee Dashboard"}
            </span>
            <h1 className="section-title" style={{ marginBottom: "0.2rem" }}>
              WELCOME, {user?.first_name || user?.username}
            </h1>
            <p style={{ color: "var(--text-secondary)" }}>
              Role:{" "}
              <strong className="text-accent" style={{ textTransform: "capitalize" }}>
                {user?.role || "trainee"}
              </strong>{" "}
              • Membership Status:{" "}
              <strong className={membership ? "text-lime" : "text-accent"}>
                {membership ? `Active (${membership.plan.name})` : "No Active Plan"}
              </strong>
            </p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={handleLogout}>
            <LogOut size={17} /> Logout
          </button>
        </div>

        {/* Stat Cards */}
        <div ref={statsRef} className="grid-3" style={{ marginBottom: "2rem" }}>
          <div className="card dash-stat-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
              <span style={{ color: "var(--text-secondary)", fontSize: "0.88rem" }}>Current Plan</span>
              <Crown size={20} className="text-accent" />
            </div>
            {membership ? (
              <>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "2.3rem", lineHeight: 1 }}>
                  {membership.plan.name}
                </div>
                <div style={{ color: "var(--text-muted)", fontSize: "0.84rem", marginTop: "0.45rem" }}>
                  Expires on {membership.expiry_date}
                </div>
              </>
            ) : (
              <>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "2rem", lineHeight: 1 }}>
                  Free Tier
                </div>
                <Link to="/plans" className="btn btn-primary btn-sm" style={{ marginTop: "0.75rem" }}>
                  Choose a Plan
                </Link>
              </>
            )}
          </div>

          <div className="card dash-stat-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
              <span style={{ color: "var(--text-secondary)", fontSize: "0.88rem" }}>
                {isTrainer ? "Trainee Bookings" : "Booked Classes"}
              </span>
              <CalendarCheck size={20} className="text-lime" />
            </div>
            <div
              data-count-target={isTrainer ? trainerBookings.length : bookings.length}
              style={{ fontFamily: "var(--font-display)", fontSize: "2.6rem", lineHeight: 1 }}
            >
              {isTrainer ? trainerBookings.length : bookings.length}
            </div>
            <div style={{ color: "var(--text-muted)", fontSize: "0.84rem", marginTop: "0.45rem" }}>
              {isTrainer ? "Trainees booked in your sessions" : "Active upcoming reservations"}
            </div>
          </div>

          <div className="card dash-stat-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
              <span style={{ color: "var(--text-secondary)", fontSize: "0.88rem" }}>Latest BMI</span>
              <Activity size={20} className="text-accent" />
            </div>
            {latestBmi ? (
              <>
                <div
                  data-count-target={latestBmi.bmi_value}
                  data-is-float="true"
                  style={{ fontFamily: "var(--font-display)", fontSize: "2.6rem", lineHeight: 1 }}
                >
                  {latestBmi.bmi_value}
                </div>
                <div style={{ color: "var(--accent-lime)", fontSize: "0.84rem", marginTop: "0.45rem" }}>
                  {latestBmi.category} • {bmiHistory.length} total logs
                </div>
              </>
            ) : (
              <>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "2rem", lineHeight: 1 }}>
                  —
                </div>
                <Link to="/bmi" className="btn btn-outline-accent btn-sm" style={{ marginTop: "0.75rem" }}>
                  Calculate BMI
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Trainer Studio (Visible to Trainers) */}
        {isTrainer && (
          <div style={{ marginBottom: "2rem" }}>
            <div className="grid-2" style={{ alignItems: "start", marginBottom: "2rem" }}>
              {/* Availability & Training Place Form */}
              <form className="card" onSubmit={handleTrainerSave}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", marginBottom: "1rem" }}>
                  <MapPin size={20} className="text-accent" />
                  <h2 style={{ fontSize: "1.3rem", fontWeight: 700 }}>
                    My Availability &amp; Place of Training
                  </h2>
                </div>
                {trainerMsg.text && (
                  <div className={`alert ${trainerMsg.type === "error" ? "alert-error" : "alert-success"}`}>
                    {trainerMsg.text}
                  </div>
                )}
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="tr-dash-avail">Availability Status</label>
                    <select
                      id="tr-dash-avail"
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
                    <label className="form-label" htmlFor="tr-dash-loc">Place of Training</label>
                    <input
                      id="tr-dash-loc"
                      type="text"
                      className="form-input"
                      value={trainerForm.available_location}
                      onChange={(e) =>
                        setTrainerForm({ ...trainerForm, available_location: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="tr-dash-spec">Specialty</label>
                    <input
                      id="tr-dash-spec"
                      type="text"
                      className="form-input"
                      value={trainerForm.specialty}
                      onChange={(e) => setTrainerForm({ ...trainerForm, specialty: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="tr-dash-exp">Experience (Years)</label>
                    <input
                      id="tr-dash-exp"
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
                  <label className="form-label" htmlFor="tr-dash-bio">Bio</label>
                  <textarea
                    id="tr-dash-bio"
                    rows="2"
                    className="form-input"
                    value={trainerForm.bio}
                    onChange={(e) => setTrainerForm({ ...trainerForm, bio: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={savingTrainer}>
                  <Save size={16} />
                  {savingTrainer ? "Saving..." : "Update Availability"}
                </button>
              </form>

              {/* Create Training Session Form */}
              <form className="card" onSubmit={handleCreateSession}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", marginBottom: "1rem" }}>
                  <PlusCircle size={20} className="text-lime" />
                  <h2 style={{ fontSize: "1.3rem", fontWeight: 700 }}>Create Training Session</h2>
                </div>
                {sessionMsg.text && (
                  <div className={`alert ${sessionMsg.type === "error" ? "alert-error" : "alert-success"}`}>
                    {sessionMsg.text}
                  </div>
                )}
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="ds-title">Session Title *</label>
                    <input
                      id="ds-title"
                      type="text"
                      placeholder="e.g., Power Strength 60"
                      className="form-input"
                      value={sessionForm.title}
                      onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="ds-day">Day</label>
                    <select
                      id="ds-day"
                      className="form-select"
                      value={sessionForm.day_of_week}
                      onChange={(e) =>
                        setSessionForm({ ...sessionForm, day_of_week: e.target.value })
                      }
                    >
                      {DAYS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid-3">
                  <div className="form-group">
                    <label className="form-label" htmlFor="ds-start">Start</label>
                    <input
                      id="ds-start"
                      type="time"
                      className="form-input"
                      value={sessionForm.start_time}
                      onChange={(e) =>
                        setSessionForm({ ...sessionForm, start_time: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="ds-end">End</label>
                    <input
                      id="ds-end"
                      type="time"
                      className="form-input"
                      value={sessionForm.end_time}
                      onChange={(e) => setSessionForm({ ...sessionForm, end_time: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="ds-cap">Capacity</label>
                    <input
                      id="ds-cap"
                      type="number"
                      min="1"
                      className="form-input"
                      value={sessionForm.capacity}
                      onChange={(e) => setSessionForm({ ...sessionForm, capacity: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="ds-room">Place of Training</label>
                    <input
                      id="ds-room"
                      type="text"
                      className="form-input"
                      value={sessionForm.room}
                      onChange={(e) => setSessionForm({ ...sessionForm, room: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="ds-int">Intensity</label>
                    <select
                      id="ds-int"
                      className="form-select"
                      value={sessionForm.intensity}
                      onChange={(e) =>
                        setSessionForm({ ...sessionForm, intensity: e.target.value })
                      }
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

            {/* Hosted Sessions & Trainee Bookings */}
            <div className="grid-2" style={{ alignItems: "start" }}>
              <div className="card">
                <h2 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: "1rem" }}>
                  My Hosted Training Sessions
                </h2>
                {trainerSessions.length === 0 ? (
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                    You haven&apos;t created any training sessions yet.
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
                            {s.day_of_week} • {s.start_time.slice(0, 5)} • {s.room} ({s.booked_count}/{s.capacity} booked)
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
                    Trainees Who Booked My Place
                  </h2>
                </div>
                {trainerBookings.length === 0 ? (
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
                        <div style={{ fontWeight: 700 }}>
                          {tb.trainee_name} <span style={{ color: "var(--text-muted)", fontWeight: 500 }}>@{tb.trainee_username}</span>
                        </div>
                        <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>
                          {tb.class_details.title} • {tb.class_details.day_of_week} • {tb.class_details.room}
                        </div>
                        <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
                          Email: {tb.trainee_email || "—"} • Phone: {tb.trainee_phone || "—"}
                        </div>
                        {tb.trainee_fitness_goal && (
                          <div style={{ fontSize: "0.78rem", color: "var(--accent-lime)", marginTop: "0.2rem" }}>
                            Goal: {tb.trainee_fitness_goal}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Booked Classes & BMI Chart */}
        <div className="grid-2" style={{ marginBottom: "2rem", alignItems: "start" }}>
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h2 style={{ fontSize: "1.3rem", fontWeight: 700 }}>My Booked Classes</h2>
              <Link to="/schedule" className="btn btn-secondary btn-sm">
                Book More
              </Link>
            </div>
            {loading ? (
              <div className="spinner-wrap" style={{ padding: "1.5rem" }}>
                <div className="spinner" />
              </div>
            ) : bookings.length === 0 ? (
              <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                You haven&apos;t booked any classes yet. Visit the Schedule page to reserve a spot!
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {bookings.map((b) => (
                  <div
                    key={b.id}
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
                      <div style={{ fontWeight: 700 }}>{b.class_details.title}</div>
                      <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                        {b.class_details.day_of_week} • {b.class_details.start_time.slice(0, 5)} •{" "}
                        {b.class_details.room} • {b.class_details.trainer_name}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      aria-label="Cancel booking"
                      onClick={() => handleCancelBooking(b.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h2 style={{ fontSize: "1.3rem", fontWeight: 700 }}>BMI History Chart</h2>
              <Link to="/bmi" className="btn btn-secondary btn-sm">
                Log New BMI
              </Link>
            </div>
            <BMIChart records={bmiHistory} />
          </div>
        </div>

        {/* Profile Edit */}
        <div className="card">
          <h2 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: "1rem" }}>
            Edit Profile
          </h2>
          {profileMsg.text && (
            <div className={`alert ${profileMsg.type === "error" ? "alert-error" : "alert-success"}`}>
              {profileMsg.text}
            </div>
          )}

          <form onSubmit={handleProfileSave}>
            <div className="grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="prof-first">First Name</label>
                <input
                  id="prof-first"
                  type="text"
                  className="form-input"
                  value={profileForm.first_name}
                  onChange={(e) => setProfileForm({ ...profileForm, first_name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-last">Last Name</label>
                <input
                  id="prof-last"
                  type="text"
                  className="form-input"
                  value={profileForm.last_name}
                  onChange={(e) => setProfileForm({ ...profileForm, last_name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-email">Email</label>
                <input
                  id="prof-email"
                  type="email"
                  className="form-input"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                />
              </div>
            </div>

            <div className="grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="prof-phone">Phone</label>
                <input
                  id="prof-phone"
                  type="text"
                  className="form-input"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-age">Age</label>
                <input
                  id="prof-age"
                  type="number"
                  min="10"
                  max="120"
                  className="form-input"
                  value={profileForm.age}
                  onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-gender">Gender</label>
                <select
                  id="prof-gender"
                  className="form-select"
                  value={profileForm.gender}
                  onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
                >
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-goal">Fitness Goal</label>
              <input
                id="prof-goal"
                type="text"
                className="form-input"
                value={profileForm.fitness_goal}
                onChange={(e) => setProfileForm({ ...profileForm, fitness_goal: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={savingProfile}>
              <Save size={17} />
              {savingProfile ? "Saving Changes..." : "Save Profile"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

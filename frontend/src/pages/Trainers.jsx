/**
 * Trainers Page: Displays certified coaches with availability filter & Trainer Profile creation.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PlusCircle, Save } from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import TrainerCard from "../components/TrainerCard";
import { gsap, prefersReducedMotion } from "../utils/gsapConfig";
import { showSuccessAlert } from "../utils/swal";

export default function Trainers() {
  const { isAuthenticated, user, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [trainers, setTrainers] = useState([]);
  const [filterAvailable, setFilterAvailable] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const gridRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    specialty: "",
    experience_years: 2,
    available_location: "Main Arena",
    is_available: true,
    certifications: "",
    photo_url: "",
    bio: "",
  });

  const fetchTrainers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get("/trainers/");
      setTrainers(data);
    } catch {
      setError("Unable to load trainers. Please ensure the backend server is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrainers();
  }, [fetchTrainers]);

  useEffect(() => {
    if (user?.trainer_profile) {
      const tp = user.trainer_profile;
      setForm({
        name: tp.name || "",
        specialty: tp.specialty || "",
        experience_years: tp.experience_years ?? 2,
        available_location: tp.available_location || "Main Arena",
        is_available: tp.is_available !== false,
        certifications: tp.certifications || "",
        photo_url: tp.photo_url || "",
        bio: tp.bio || "",
      });
    } else if (user) {
      const fullName = `${user.first_name || ""} ${user.last_name || ""}`.trim() || user.username;
      setForm((prev) => ({ ...prev, name: fullName }));
    }
  }, [user]);

  useEffect(() => {
    if (loading || prefersReducedMotion() || !gridRef.current?.children.length) return;
    const ctx = gsap.context(() => {
      gsap.from(gridRef.current.children, {
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: gridRef.current,
          start: "top 85%",
          once: true,
        },
      });
    }, gridRef);
    return () => ctx.revert();
  }, [loading, trainers]);

  const handleOpenAddForm = () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: "/trainers" } });
      return;
    }
    setShowAddForm((prev) => !prev);
  };

  const handleSaveTrainer = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      await axiosClient.post("/trainers/", {
        ...form,
        experience_years: Number(form.experience_years) || 1,
      });
      await refreshProfile();
      await fetchTrainers();
      setSuccess("Trainer profile & availability saved!");
      setShowAddForm(false);
      showSuccessAlert("Good job!", "Trainer profile & availability saved!");
    } catch (err) {
      setError(err.response?.data?.detail || "Could not save trainer profile.");
    } finally {
      setSaving(false);
    }
  };

  const visibleTrainers = filterAvailable
    ? trainers.filter((t) => t.is_available !== false)
    : trainers;

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Coaching Roster</span>
          <h1 className="section-title">TRAIN WITH THE BEST</h1>
          <p className="section-subtitle">
            Browse available coaches, see their training place, and book a session directly.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            marginBottom: "1.75rem",
          }}
        >
          <div className="filter-pills" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className={`filter-pill ${!filterAvailable ? "active" : ""}`}
              onClick={() => setFilterAvailable(false)}
            >
              All Trainers ({trainers.length})
            </button>
            <button
              type="button"
              className={`filter-pill ${filterAvailable ? "active" : ""}`}
              onClick={() => setFilterAvailable(true)}
            >
              Available Now
            </button>
          </div>

          {user?.role === "trainer" && (
            <button type="button" className="btn btn-primary btn-sm" onClick={handleOpenAddForm}>
              <PlusCircle size={16} />
              {user?.trainer_profile ? "Update My Trainer Availability" : "Add Trainer Profile"}
            </button>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {showAddForm && user?.role === "trainer" && (
          <form className="card" style={{ marginBottom: "2rem" }} onSubmit={handleSaveTrainer}>
            <h2 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: "1rem" }}>
              Trainer Availability &amp; Profile
            </h2>
            <div className="grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="tr-name">Display Name *</label>
                <input
                  id="tr-name"
                  type="text"
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="tr-spec">Specialty *</label>
                <input
                  id="tr-spec"
                  type="text"
                  placeholder="e.g., Strength & HIIT"
                  className="form-input"
                  value={form.specialty}
                  onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="tr-loc">Training Place / Studio *</label>
                <input
                  id="tr-loc"
                  type="text"
                  placeholder="e.g., Iron Pit, Turf Zone"
                  className="form-input"
                  value={form.available_location}
                  onChange={(e) => setForm({ ...form, available_location: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="tr-exp">Experience (Years)</label>
                <input
                  id="tr-exp"
                  type="number"
                  min="1"
                  max="50"
                  className="form-input"
                  value={form.experience_years}
                  onChange={(e) => setForm({ ...form, experience_years: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="tr-cert">Certifications</label>
                <input
                  id="tr-cert"
                  type="text"
                  placeholder="e.g., NASM-CPT, CSCS"
                  className="form-input"
                  value={form.certifications}
                  onChange={(e) => setForm({ ...form, certifications: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="tr-avail">Availability Status</label>
                <select
                  id="tr-avail"
                  className="form-select"
                  value={form.is_available ? "true" : "false"}
                  onChange={(e) => setForm({ ...form, is_available: e.target.value === "true" })}
                >
                  <option value="true">Available Here Now</option>
                  <option value="false">Currently Unavailable</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tr-bio">Bio *</label>
              <textarea
                id="tr-bio"
                rows="3"
                className="form-input"
                placeholder="Describe your coaching style and what trainees can expect..."
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                required
              />
            </div>

            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={16} />
                {saving ? "Saving..." : "Save Trainer Profile"}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="spinner-wrap">
            <div className="spinner" />
            <span>Loading trainers...</span>
          </div>
        ) : (
          <div ref={gridRef} className="grid-4">
            {visibleTrainers.map((trainer) => (
              <TrainerCard key={trainer.id} trainer={trainer} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

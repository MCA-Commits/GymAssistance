/**
 * Login & Register Page with form validation and JWT authentication.
 */
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LogIn, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { TRAINING_PLACES } from "./TrainerPortal";
import { showSuccessAlert } from "../utils/swal";

export default function Auth() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/dashboard";

  const [mode, setMode] = useState("login");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [regForm, setRegForm] = useState({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    role: "trainee",
    fitness_goal: "",
    specialty: "",
    available_location: "Main Arena",
    password: "",
    password2: "",
  });

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!loginForm.username.trim() || !loginForm.password) {
      setError("Please enter both username and password.");
      return;
    }
    setSubmitting(true);
    try {
      const profile = await login(loginForm.username.trim(), loginForm.password);
      await showSuccessAlert("Good job!", "You have logged in to FitZone.");
      const target = profile?.role === "trainer" ? "/trainer-portal" : redirectTo;
      navigate(target, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.detail || "Invalid username or password. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (regForm.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (regForm.password !== regForm.password2) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const profile = await register(regForm);
      await showSuccessAlert("Good job!", "Your FitZone account has been created.");
      navigate(profile?.role === "trainer" ? "/trainer-portal" : "/dashboard", { replace: true });
    } catch (err) {
      const data = err.response?.data;
      if (data && typeof data === "object") {
        const firstMsg = Object.values(data).flat()[0];
        setError(String(firstMsg || "Registration failed."));
      } else {
        setError("Registration failed. Please check your inputs.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "500px" }}>
        <div className="card">
          <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
            <button
              type="button"
              className={`btn ${mode === "login" ? "btn-primary" : "btn-secondary"}`}
              style={{ flex: 1 }}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              <LogIn size={17} /> Login
            </button>
            <button
              type="button"
              className={`btn ${mode === "register" ? "btn-primary" : "btn-secondary"}`}
              style={{ flex: 1 }}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              <UserPlus size={17} /> Register
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          {mode === "login" ? (
            <form onSubmit={handleLoginSubmit}>
              <h1 style={{ fontFamily: "var(--font-display)", fontSize: "2.2rem", marginBottom: "0.35rem" }}>
                WELCOME BACK
              </h1>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "1.25rem" }}>
                Sign in to access your membership, bookings, and BMI tracker.
              </p>

              <div className="form-group">
                <label className="form-label" htmlFor="login-username">
                  Username or Email
                </label>
                <input
                  id="login-username"
                  type="text"
                  placeholder="Enter username or email"
                  className="form-input"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="login-password">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  className="form-input"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={submitting}>
                {submitting ? "Signing in..." : "Login to FitZone"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit}>
              <h1 style={{ fontFamily: "var(--font-display)", fontSize: "2.2rem", marginBottom: "0.35rem" }}>
                JOIN FITZONE
              </h1>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "1.25rem" }}>
                Create your athlete account in under a minute.
              </p>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-first">
                    First Name
                  </label>
                  <input
                    id="reg-first"
                    type="text"
                    className="form-input"
                    value={regForm.first_name}
                    onChange={(e) => setRegForm({ ...regForm, first_name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-last">
                    Last Name
                  </label>
                  <input
                    id="reg-last"
                    type="text"
                    className="form-input"
                    value={regForm.last_name}
                    onChange={(e) => setRegForm({ ...regForm, last_name: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-username">
                  Username *
                </label>
                <input
                  id="reg-username"
                  type="text"
                  className="form-input"
                  value={regForm.username}
                  onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-email">
                  Email *
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className="form-input"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-role">
                  Account Type *
                </label>
                <select
                  id="reg-role"
                  className="form-select"
                  value={regForm.role}
                  onChange={(e) => setRegForm({ ...regForm, role: e.target.value })}
                >
                  <option value="trainee">Trainee (Book Classes &amp; Training Places)</option>
                  <option value="trainer">Trainer (Add Profile, Availability &amp; Host Sessions)</option>
                </select>
              </div>

              {regForm.role === "trainer" ? (
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="reg-specialty">
                      Coaching Specialty
                    </label>
                    <input
                      id="reg-specialty"
                      type="text"
                      placeholder="e.g., Strength & HIIT"
                      className="form-input"
                      value={regForm.specialty}
                      onChange={(e) => setRegForm({ ...regForm, specialty: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="reg-location">
                      Training Place / Studio
                    </label>
                    <select
                      id="reg-location"
                      className="form-select"
                      value={regForm.available_location}
                      onChange={(e) => setRegForm({ ...regForm, available_location: e.target.value })}
                    >
                      {TRAINING_PLACES.map((place) => (
                        <option key={place} value={place}>
                          {place}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-goal">
                    Primary Fitness Goal
                  </label>
                  <input
                    id="reg-goal"
                    type="text"
                    placeholder="e.g., Build muscle, Fat loss, Athletic conditioning"
                    className="form-input"
                    value={regForm.fitness_goal}
                    onChange={(e) => setRegForm({ ...regForm, fitness_goal: e.target.value })}
                  />
                </div>
              )}

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-pass">
                    Password *
                  </label>
                  <input
                    id="reg-pass"
                    type="password"
                    className="form-input"
                    value={regForm.password}
                    onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-pass2">
                    Confirm Password *
                  </label>
                  <input
                    id="reg-pass2"
                    type="password"
                    className="form-input"
                    value={regForm.password2}
                    onChange={(e) => setRegForm({ ...regForm, password2: e.target.value })}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={submitting}>
                {submitting ? "Creating account..." : "Create Account"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

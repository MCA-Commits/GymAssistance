/**
 * Reusable BMI Calculator Form with GSAP animated counter & SVG gauge needle.
 */
import { useEffect, useRef, useState } from "react";
import { Activity, BookmarkCheck } from "lucide-react";
import { gsap, prefersReducedMotion } from "../utils/gsapConfig";

function evaluateBmi(bmi) {
  if (bmi < 18.5) {
    return {
      category: "Underweight",
      color: "#38bdf8",
      tip: "Focus on nutrient-dense, calorie-surplus meals paired with progressive strength training.",
    };
  }
  if (bmi < 25) {
    return {
      category: "Normal",
      color: "#b8ff3c",
      tip: "Great balance! Maintain your routine with 3–4 weekly workouts and consistent protein intake.",
    };
  }
  if (bmi < 30) {
    return {
      category: "Overweight",
      color: "#f59e0b",
      tip: "Combine high-intensity interval training (HIIT) with a sustainable 300–500 kcal daily deficit.",
    };
  }
  return {
    category: "Obese",
    color: "#ef4444",
    tip: "Start with low-impact cardio (cycling, swimming, brisk walking) and guided strength sessions.",
  };
}

// Map BMI (12..40) to gauge angle (-90deg..+90deg)
function bmiToAngle(bmi) {
  const clamped = Math.min(40, Math.max(12, bmi));
  return ((clamped - 12) / (40 - 12)) * 180 - 90;
}

export default function BMIForm({ isAuthenticated, onSave, saving, savedMessage }) {
  const [heightCm, setHeightCm] = useState("175");
  const [weightKg, setWeightKg] = useState("72");
  const [age, setAge] = useState("25");
  const [gender, setGender] = useState("male");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const counterRef = useRef(null);
  const needleRef = useRef(null);

  const handleCalculate = (e) => {
    e.preventDefault();
    setError("");
    const h = parseFloat(heightCm);
    const w = parseFloat(weightKg);
    const a = age ? parseInt(age, 10) : null;

    if (Number.isNaN(h) || h < 40 || h > 280) {
      setError("Please enter a valid height between 40 cm and 280 cm.");
      return;
    }
    if (Number.isNaN(w) || w < 15 || w > 350) {
      setError("Please enter a valid weight between 15 kg and 350 kg.");
      return;
    }

    const bmiValue = Number((w / ((h / 100) * (h / 100))).toFixed(1));
    const evaluation = evaluateBmi(bmiValue);
    setResult({
      height_cm: h,
      weight_kg: w,
      age: a,
      gender,
      bmi_value: bmiValue,
      ...evaluation,
    });
  };

  // Animate BMI counter and gauge needle when result updates
  useEffect(() => {
    if (!result || !counterRef.current || !needleRef.current) return;
    const targetAngle = bmiToAngle(result.bmi_value);

    if (prefersReducedMotion()) {
      counterRef.current.textContent = result.bmi_value.toFixed(1);
      needleRef.current.setAttribute("transform", `rotate(${targetAngle} 120 120)`);
      return;
    }

    const counter = { val: 0 };
    const ctx = gsap.context(() => {
      gsap.to(counter, {
        val: result.bmi_value,
        duration: 0.9,
        ease: "power2.out",
        onUpdate: () => {
          if (counterRef.current) {
            counterRef.current.textContent = counter.val.toFixed(1);
          }
        },
      });
      gsap.fromTo(
        needleRef.current,
        { rotation: -90, transformOrigin: "120px 120px" },
        {
          rotation: targetAngle,
          transformOrigin: "120px 120px",
          duration: 1.0,
          ease: "elastic.out(1, 0.7)",
        }
      );
    });
    return () => ctx.revert();
  }, [result]);

  return (
    <div className="grid-2" style={{ alignItems: "start" }}>
      <form className="card" onSubmit={handleCalculate}>
        <h3 style={{ fontSize: "1.35rem", fontWeight: 700, marginBottom: "1rem" }}>
          Body Mass Index Inputs
        </h3>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label" htmlFor="bmi-height">
              Height (cm)
            </label>
            <input
              id="bmi-height"
              type="number"
              step="0.1"
              className="form-input"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="bmi-weight">
              Weight (kg)
            </label>
            <input
              id="bmi-weight"
              type="number"
              step="0.1"
              className="form-input"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label" htmlFor="bmi-age">
              Age
            </label>
            <input
              id="bmi-age"
              type="number"
              min="10"
              max="120"
              className="form-input"
              value={age}
              onChange={(e) => setAge(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="bmi-gender">
              Gender
            </label>
            <select
              id="bmi-gender"
              className="form-select"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "0.5rem" }}>
          <Activity size={18} />
          Calculate BMI
        </button>
      </form>

      <div className="card" style={{ textAlign: "center" }}>
        <h3 style={{ fontSize: "1.35rem", fontWeight: 700, marginBottom: "0.75rem" }}>
          Your BMI Result
        </h3>

        {/* Semicircle SVG Gauge */}
        <svg viewBox="0 0 240 140" style={{ width: "100%", maxWidth: "280px", margin: "0 auto" }}>
          {/* Gauge arcs: Underweight, Normal, Overweight, Obese */}
          <path d="M 25 120 A 95 95 0 0 1 65 44" fill="none" stroke="#38bdf8" strokeWidth="14" strokeLinecap="round" />
          <path d="M 70 40 A 95 95 0 0 1 135 26" fill="none" stroke="#b8ff3c" strokeWidth="14" strokeLinecap="round" />
          <path d="M 140 27 A 95 95 0 0 1 190 56" fill="none" stroke="#f59e0b" strokeWidth="14" strokeLinecap="round" />
          <path d="M 194 61 A 95 95 0 0 1 215 120" fill="none" stroke="#ef4444" strokeWidth="14" strokeLinecap="round" />

          {/* Needle */}
          <g ref={needleRef} transform="rotate(-90 120 120)">
            <line x1="120" y1="120" x2="120" y2="38" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="120" cy="120" r="8" fill="#ff5a1f" />
          </g>
        </svg>

        {result ? (
          <div style={{ marginTop: "0.5rem" }}>
            <div
              ref={counterRef}
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "3.6rem",
                lineHeight: 1,
                color: result.color,
              }}
            >
              {result.bmi_value.toFixed(1)}
            </div>
            <div
              style={{
                display: "inline-block",
                marginTop: "0.4rem",
                padding: "0.25rem 0.9rem",
                borderRadius: "999px",
                fontWeight: 700,
                fontSize: "0.85rem",
                background: "rgba(255,255,255,0.06)",
                color: result.color,
              }}
            >
              {result.category}
            </div>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem", marginTop: "1rem" }}>
              {result.tip}
            </p>

            {savedMessage && (
              <div className="alert alert-success" style={{ marginTop: "1rem", marginBottom: 0 }}>
                {savedMessage}
              </div>
            )}

            {isAuthenticated ? (
              <button
                type="button"
                className="btn btn-outline-accent"
                style={{ width: "100%", marginTop: "1.15rem" }}
                disabled={saving}
                onClick={() =>
                  onSave({
                    height_cm: result.height_cm,
                    weight_kg: result.weight_kg,
                    age: result.age,
                    gender: result.gender,
                  })
                }
              >
                <BookmarkCheck size={17} />
                {saving ? "Saving..." : "Save to My Dashboard"}
              </button>
            ) : (
              <p style={{ color: "var(--text-muted)", fontSize: "0.84rem", marginTop: "1rem" }}>
                Log in to save your BMI history and track progress on your dashboard.
              </p>
            )}
          </div>
        ) : (
          <p style={{ color: "var(--text-secondary)", marginTop: "1rem" }}>
            Enter your measurements and click <strong>Calculate BMI</strong> to view your score and personalized tip.
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * BMI Calculator Page: Interactive BMI evaluation with optional saving for logged-in members.
 */
import { useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import BMIForm from "../components/BMIForm";
import { showSuccessAlert } from "../utils/swal";

export default function BMICalculator() {
  const { isAuthenticated } = useAuth();
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");
  const [error, setError] = useState("");

  const handleSave = async (payload) => {
    setSaving(true);
    setSavedMessage("");
    setError("");
    try {
      await axiosClient.post("/bmi/", payload);
      setSavedMessage("BMI result saved to your Dashboard history!");
      showSuccessAlert("Good job!", "Your BMI result has been saved to your Dashboard.");
    } catch (err) {
      setError(err.response?.data?.detail || "Could not save BMI result.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Body Metrics</span>
          <h1 className="section-title">BMI CALCULATOR</h1>
          <p className="section-subtitle">
            Measure your Body Mass Index and get actionable training & nutrition guidance.
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <BMIForm
          isAuthenticated={isAuthenticated}
          onSave={handleSave}
          saving={saving}
          savedMessage={savedMessage}
        />
      </div>
    </section>
  );
}

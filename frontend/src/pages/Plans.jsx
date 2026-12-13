/**
 * Plans Page: Displays all membership plans with GSAP ScrollTrigger stagger and Join Now flow.
 */
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import PlanCard from "../components/PlanCard";
import { gsap, prefersReducedMotion } from "../utils/gsapConfig";
import { showSuccessAlert } from "../utils/swal";

export default function Plans() {
  const { isAuthenticated, user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [joiningId, setJoiningId] = useState(null);
  const gridRef = useRef(null);

  useEffect(() => {
    let active = true;
    axiosClient
      .get("/plans/")
      .then((res) => {
        if (active) setPlans(res.data);
      })
      .catch(() => {
        if (active) setError("Unable to load membership plans. Ensure the backend server is running.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loading || prefersReducedMotion() || !gridRef.current?.children.length) return;
    const ctx = gsap.context(() => {
      gsap.from(gridRef.current.children, {
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.14,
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
  }, [loading, plans]);

  const handleJoin = async (plan) => {
    setError("");
    setSuccess("");
    if (!isAuthenticated) {
      navigate("/login", { state: { from: "/plans" } });
      return;
    }
    setJoiningId(plan.id);
    try {
      await axiosClient.post("/memberships/", { plan_id: plan.id });
      await refreshProfile();
      setSuccess(`You are now subscribed to the ${plan.name} plan!`);
      showSuccessAlert("Good job!", `You are now subscribed to the ${plan.name} plan!`);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to activate membership plan.");
    } finally {
      setJoiningId(null);
    }
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Membership Tiers</span>
          <h1 className="section-title">INVEST IN YOUR STRENGTH</h1>
          <p className="section-subtitle">
            Every plan includes full locker access, digital progress tracking, and zero long-term lock-ins.
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && (
          <div className="alert alert-success" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
            <span>{success}</span>
            <Link to="/dashboard" className="btn btn-sm btn-primary">
              Go to Dashboard
            </Link>
          </div>
        )}

        {loading ? (
          <div className="spinner-wrap">
            <div className="spinner" />
            <span>Loading membership plans...</span>
          </div>
        ) : (
          <div ref={gridRef} className="grid-3">
            {plans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                joining={joiningId === plan.id}
                isCurrentPlan={user?.active_membership?.plan?.id === plan.id}
                onJoin={handleJoin}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

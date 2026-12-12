/**
 * Reusable membership plan card component.
 */
import { CheckCircle2 } from "lucide-react";

export default function PlanCard({ plan, onJoin, joining, isCurrentPlan }) {
  return (
    <div className={`card plan-card ${plan.is_popular ? "popular" : ""}`}>
      {plan.is_popular && <span className="popular-badge">Most Popular</span>}

      <div>
        <h3 style={{ fontSize: "1.45rem", fontWeight: 700 }}>{plan.name}</h3>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginTop: "0.35rem" }}>
          {plan.description}
        </p>

        <div className="plan-price">
          ${Number(plan.price).toFixed(0)}
          <span style={{ fontSize: "0.95rem", fontFamily: "var(--font-body)", color: "var(--text-secondary)", fontWeight: 500 }}>
            {" "}
            / {plan.duration_label}
          </span>
        </div>

        <ul className="plan-features">
          {(plan.features || []).map((feature, idx) => (
            <li key={idx}>
              <CheckCircle2 size={17} className="text-lime" style={{ flexShrink: 0 }} />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        className={`btn ${plan.is_popular ? "btn-primary" : "btn-outline-accent"}`}
        style={{ width: "100%" }}
        disabled={joining || isCurrentPlan}
        onClick={() => onJoin(plan)}
      >
        {isCurrentPlan ? "Current Active Plan" : joining ? "Activating..." : "Join Now"}
      </button>
    </div>
  );
}

/**
 * Home Page: GSAP Hero timeline, highlights, featured plans, top trainers, testimonials, CTA.
 */
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Flame, ShieldCheck, Star, Zap } from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import PlanCard from "../components/PlanCard";
import TrainerCard from "../components/TrainerCard";
import { gsap, prefersReducedMotion } from "../utils/gsapConfig";
import { showSuccessAlert } from "../utils/swal";

const HIGHLIGHTS = [
  {
    icon: Flame,
    title: "Elite Equipment",
    desc: "Competition-grade racks, calibrated plates, turf lanes, and smart cardio consoles.",
  },
  {
    icon: Zap,
    title: "High-Output Classes",
    desc: "Daily HIIT, boxing, Olympic lifting, and mobility sessions led by certified coaches.",
  },
  {
    icon: ShieldCheck,
    title: "Recovery & Tracking",
    desc: "Sauna lounge, BMI tracking dashboard, and personalized progress milestones.",
  },
];

const TESTIMONIALS = [
  {
    name: "Jordan K.",
    role: "Standard Member • 14 Months",
    quote:
      "FitZone completely changed my consistency. Booking classes takes seconds and the coaches actually push your form.",
  },
  {
    name: "Priya S.",
    role: "Premium Member • 8 Months",
    quote:
      "Having my BMI history, class schedule, and trainer check-ins in one place kept me accountable from week one.",
  },
  {
    name: "Carlos M.",
    role: "Basic Member • 1 Year",
    quote:
      "Best iron pit in the city. Zero waiting for squat racks even during the 6 PM rush.",
  },
];

export default function Home() {
  const { isAuthenticated, user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joiningId, setJoiningId] = useState(null);
  const [toast, setToast] = useState("");

  const heroRef = useRef(null);
  const plansGridRef = useRef(null);
  const trainersGridRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [plansRes, trainersRes] = await Promise.all([
          axiosClient.get("/plans/"),
          axiosClient.get("/trainers/"),
        ]);
        if (active) {
          setPlans(plansRes.data.slice(0, 3));
          setTrainers(trainersRes.data.slice(0, 4));
        }
      } catch {
        // Handled gracefully with empty fallback
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  // GSAP Hero entrance timeline
  useEffect(() => {
    if (prefersReducedMotion() || !heroRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-anim", {
        y: 32,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        clearProps: "transform",
      }).from(
        ".hero-visual-anim",
        {
          scale: 0.95,
          opacity: 0,
          duration: 0.85,
          clearProps: "transform",
        },
        "-=0.45"
      );
    }, heroRef);
    return () => ctx.revert();
  }, []);

  // GSAP ScrollTrigger stagger for featured plans & trainers
  useEffect(() => {
    if (loading || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (plansGridRef.current?.children.length) {
        gsap.from(plansGridRef.current.children, {
          y: 34,
          opacity: 0,
          duration: 0.65,
          stagger: 0.14,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: plansGridRef.current,
            start: "top 85%",
            once: true,
          },
        });
      }
      if (trainersGridRef.current?.children.length) {
        gsap.from(trainersGridRef.current.children, {
          y: 34,
          opacity: 0,
          duration: 0.65,
          stagger: 0.12,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: trainersGridRef.current,
            start: "top 85%",
            once: true,
          },
        });
      }
    });
    return () => ctx.revert();
  }, [loading]);

  const handleJoinPlan = async (plan) => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: "/plans" } });
      return;
    }
    setJoiningId(plan.id);
    try {
      await axiosClient.post("/memberships/", { plan_id: plan.id });
      await refreshProfile();
      setToast(`Activated ${plan.name} membership! Check your Dashboard for details.`);
      showSuccessAlert("Good job!", `Activated ${plan.name} membership!`);
    } catch {
      setToast("Could not activate membership. Please try again.");
    } finally {
      setJoiningId(null);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section ref={heroRef} className="hero">
        <div className="container hero-grid">
          <div>
            <span className="section-eyebrow hero-anim">
              <Flame size={14} /> Built For Peak Performance
            </span>
            <h1 className="hero-title hero-anim">
              FORGE YOUR <span className="text-accent">STRONGEST</span> SELF AT FITZONE.
            </h1>
            <p className="hero-subtitle hero-anim">
              Train with championship coaches, book high-octane group classes in seconds, and track your body composition inside one unified fitness platform.
            </p>
            <div className="hero-cta-row hero-anim">
              <Link to="/plans" className="btn btn-primary">
                Start Membership <ArrowRight size={18} />
              </Link>
              <Link to="/schedule" className="btn btn-secondary">
                Explore Class Schedule
              </Link>
            </div>
            <div className="hero-stats hero-anim">
              <div>
                <div className="hero-stat-val">18,000+</div>
                <div className="hero-stat-label">Sq. Ft. Training Floor</div>
              </div>
              <div>
                <div className="hero-stat-val">40+</div>
                <div className="hero-stat-label">Weekly Classes</div>
              </div>
              <div>
                <div className="hero-stat-val">24/7</div>
                <div className="hero-stat-label">Member Tracking</div>
              </div>
            </div>
          </div>

          <div className="hero-visual hero-visual-anim">
            <img
              src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=80"
              alt="Athlete training inside FitZone gym"
            />
            <div className="hero-visual-badge">
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>Next Live Session</div>
                <div style={{ color: "var(--text-secondary)", fontSize: "0.82rem" }}>
                  Inferno HIIT 45 • Turf Zone
                </div>
              </div>
              <Link to="/schedule" className="btn btn-primary btn-sm">
                Book Spot
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="section" style={{ background: "var(--bg-secondary)" }}>
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Why FitZone</span>
            <h2 className="section-title">EVERYTHING YOU NEED TO DOMINATE</h2>
            <p className="section-subtitle">
              No gimmicks. Just world-class strength zones, science-backed programming, and a driven community.
            </p>
          </div>
          <div className="grid-3">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="card">
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 12,
                      display: "grid",
                      placeItems: "center",
                      background: "rgba(255, 90, 31, 0.14)",
                      color: "var(--accent-orange)",
                      marginBottom: "1rem",
                    }}
                  >
                    <Icon size={22} />
                  </div>
                  <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.45rem" }}>
                    {item.title}
                  </h3>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Plans */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Memberships</span>
            <h2 className="section-title">CHOOSE YOUR TRAINING TIER</h2>
            <p className="section-subtitle">
              Flexible monthly plans with zero hidden fees. Upgrade or switch anytime.
            </p>
          </div>

          {toast && <div className="alert alert-success">{toast}</div>}

          {loading ? (
            <div className="spinner-wrap">
              <div className="spinner" />
              <span>Loading plans...</span>
            </div>
          ) : (
            <div ref={plansGridRef} className="grid-3">
              {plans.map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  joining={joiningId === plan.id}
                  isCurrentPlan={user?.active_membership?.plan?.id === plan.id}
                  onJoin={handleJoinPlan}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Top Trainers */}
      <section className="section" style={{ background: "var(--bg-secondary)" }}>
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Coaching Staff</span>
            <h2 className="section-title">MEET OUR ELITE TRAINERS</h2>
            <p className="section-subtitle">
              Certified specialists in strength, metabolic conditioning, combat fitness, and mobility.
            </p>
          </div>
          {!loading && (
            <div ref={trainersGridRef} className="grid-4">
              {trainers.map((trainer) => (
                <TrainerCard key={trainer.id} trainer={trainer} />
              ))}
            </div>
          )}
          <div style={{ textAlign: "center", marginTop: "2.25rem" }}>
            <Link to="/trainers" className="btn btn-secondary">
              View All Trainers
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Member Stories</span>
            <h2 className="section-title">REAL RESULTS. REAL PEOPLE.</h2>
          </div>
          <div className="grid-3">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="card">
                <div style={{ display: "flex", gap: "0.2rem", color: "var(--accent-lime)", marginBottom: "0.85rem" }}>
                  {[...Array(5)].map((_, idx) => (
                    <Star key={idx} size={16} fill="currentColor" />
                  ))}
                </div>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.94rem", marginBottom: "1.25rem" }}>
                  “{t.quote}”
                </p>
                <div style={{ fontWeight: 700 }}>{t.name}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{t.role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="section" style={{ paddingTop: "1rem" }}>
        <div className="container">
          <div
            className="card"
            style={{
              background:
                "linear-gradient(135deg, rgba(255, 90, 31, 0.2), rgba(184, 255, 60, 0.08))",
              borderColor: "var(--border-accent)",
              textAlign: "center",
              padding: "3.5rem 1.5rem",
            }}
          >
            <h2 className="section-title">READY TO START YOUR TRANSFORMATION?</h2>
            <p
              style={{
                color: "var(--text-secondary)",
                maxWidth: "560px",
                margin: "0 auto 1.75rem",
              }}
            >
              Calculate your baseline BMI, pick a plan, and lock in your first class today.
            </p>
            <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "1rem" }}>
              <Link to="/bmi" className="btn btn-primary">
                Check Your BMI
              </Link>
              <Link to="/login" className="btn btn-secondary">
                Create Free Account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

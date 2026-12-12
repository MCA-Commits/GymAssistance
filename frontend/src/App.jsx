/**
 * Root Application component with React Router and GSAP page transitions.
 */
import { useEffect, useRef } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Plans from "./pages/Plans";
import Trainers from "./pages/Trainers";
import Schedule from "./pages/Schedule";
import BMICalculator from "./pages/BMICalculator";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import TrainerPortal from "./pages/TrainerPortal";
import { gsap, prefersReducedMotion } from "./utils/gsapConfig";

function AppShell() {
  const location = useLocation();
  const pageRef = useRef(null);

  // Scroll to top & run smooth GSAP page transition on route change
  useEffect(() => {
    window.scrollTo(0, 0);
    if (prefersReducedMotion() || !pageRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        pageRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", clearProps: "transform" }
      );
    }, pageRef);
    return () => ctx.revert();
  }, [location.pathname]);

  return (
    <>
      <Navbar />
      <main ref={pageRef} className="main-content">
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/plans" element={<Plans />} />
          <Route path="/trainers" element={<Trainers />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/bmi" element={<BMICalculator />} />
          <Route path="/login" element={<Auth />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/trainer-portal"
            element={
              <ProtectedRoute>
                <TrainerPortal />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AuthProvider>
  );
}

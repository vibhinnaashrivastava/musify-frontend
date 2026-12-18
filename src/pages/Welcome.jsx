import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { AudioWaveform, ArrowRight, Headphones, ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Welcome = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <main className="auth-page welcome-page">
      <div className="auth-glow auth-glow-one"></div>
      <div className="auth-glow auth-glow-two"></div>

      <section className="auth-container welcome-container">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <AudioWaveform size={32} strokeWidth={2.2} />
          </div>
          <h1 className="auth-brand-name">
            Musi<span>fy</span>
          </h1>
        </div>

        <div className="welcome-hero">
          <span className="welcome-eyebrow">
            <Sparkles size={14} /> Real-time music, your way
          </span>
          <h2>
            Your sound.
            <br />
            <span>Your space.</span>
          </h2>
          <p>
            Stream your library, save the tracks you love, and manage the whole
            experience from one place.
          </p>
        </div>

        <div className="welcome-features">
          <div className="welcome-feature">
            <Headphones size={18} />
            <span>Seamless listening</span>
          </div>
          <div className="welcome-feature">
            <ShieldCheck size={18} />
            <span>Role-based access</span>
          </div>
        </div>

        {isAuthenticated() ? (
          <button
            className="auth-submit welcome-cta"
            onClick={() => navigate(isAdmin() ? "/admin" : "/")}
          >
            Continue to {isAdmin() ? "Admin Studio" : "Listening"}
            <ArrowRight size={18} className="ml-2" />
          </button>
        ) : (
          <Link className="auth-submit welcome-cta" to="/role-select">
            Get started
            <ArrowRight size={18} className="ml-2" />
          </Link>
        )}

        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/role-select" className="auth-link">
            Choose your role
          </Link>
        </p>
      </section>
    </main>
  );
};

export default Welcome;

import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  AudioWaveform,
  Headphones,
  ShieldCheck,
} from "lucide-react";

const RoleSelect = () => {
  return (
    <main className="auth-page">
      <div className="auth-glow auth-glow-one"></div>
      <div className="auth-glow auth-glow-two"></div>

      <section className="auth-container role-container">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <AudioWaveform size={32} strokeWidth={2.2} />
          </div>
          <h1 className="auth-brand-name">
            Musi<span>fy</span>
          </h1>
        </div>

        <div className="auth-heading">
          <h2>How are you here?</h2>
          <p>Choose your role to continue</p>
        </div>

        <div className="role-grid">
          <Link className="role-card" to="/login">
            <span className="role-icon user">
              <Headphones size={24} />
            </span>
            <h3>Listener</h3>
            <p>Stream music, save favourites and follow your top tracks.</p>
            <span className="role-action">
              User login <ArrowRight size={16} />
            </span>
          </Link>

          <Link className="role-card" to="/admin/login">
            <span className="role-icon admin">
              <ShieldCheck size={24} />
            </span>
            <h3>Administrator</h3>
            <p>Manage songs, albums, podcasts and the whole library.</p>
            <span className="role-action">
              Admin login <ArrowRight size={16} />
            </span>
          </Link>
        </div>

        <p className="auth-switch">
          Need an admin account?{" "}
          <Link to="/admin/signup" className="auth-link">
            Admin signup
          </Link>
        </p>

        <div className="mt-6 text-center">
          <Link to="/welcome" className="section-link">
            Back to welcome
          </Link>
        </div>
      </section>
    </main>
  );
};

export default RoleSelect;

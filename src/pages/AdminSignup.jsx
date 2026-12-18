import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AudioWaveform,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import {
  validateConfirmPassword,
  validateEmail,
  validatePassword,
  validateUsername,
} from "../utils/validators";

const AdminSignup = () => {
  const navigate = useNavigate();
  const { registerAdmin, loading } = useAuth();

  const [form, setForm] = useState({
    userName: "",
    userEmail: "",
    userPassword: "",
    confirmPassword: "",
    adminKey: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const update = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !form.userName.trim() ||
      !form.userEmail.trim() ||
      !form.userPassword ||
      !form.adminKey.trim()
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (!validateUsername(form.userName)) {
      toast.error("Username must contain at least 3 characters.");
      return;
    }
    if (!validateEmail(form.userEmail.trim())) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (!validatePassword(form.userPassword)) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }
    if (!/[A-Z]/.test(form.userPassword) || !/[0-9]/.test(form.userPassword)) {
      toast.error("Password needs an uppercase letter and a number.");
      return;
    }
    if (!validateConfirmPassword(form.userPassword, form.confirmPassword)) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      const result = await registerAdmin(
        form.userName.trim(),
        form.userEmail.trim(),
        form.userPassword,
        form.adminKey.trim()
      );

      if (result.success) {
        toast.success("Admin account created. Sign in to continue.");
        navigate("/admin/login", { replace: true });
      } else {
        toast.error(result.message || "Admin signup failed.");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-glow auth-glow-one"></div>
      <div className="auth-glow auth-glow-two"></div>

      <section className="auth-container">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <AudioWaveform size={32} strokeWidth={2.2} />
          </div>
          <h1 className="auth-brand-name">
            Musi<span>fy</span>
          </h1>
        </div>

        <div className="auth-heading">
          <h2>Create admin account</h2>
          <p>Invite-only access to the music studio</p>
        </div>

        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="role-notice">
            <ShieldCheck size={18} />
            <span>An admin invitation key is required</span>
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="admin-name">
              Admin name
            </label>
            <input
              id="admin-name"
              type="text"
              className="auth-input"
              placeholder="Enter admin name"
              value={form.userName}
              onChange={(event) => update("userName", event.target.value)}
              autoComplete="name"
              required
            />
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="admin-signup-email">
              Email Address
            </label>
            <input
              id="admin-signup-email"
              type="email"
              className="auth-input"
              placeholder="Enter your email"
              value={form.userEmail}
              onChange={(event) => update("userEmail", event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="admin-signup-password">
              Password
            </label>
            <div className="auth-input-wrapper">
              <input
                id="admin-signup-password"
                type={showPassword ? "text" : "password"}
                className="auth-input has-toggle"
                placeholder="Create a password"
                value={form.userPassword}
                onChange={(event) =>
                  update("userPassword", event.target.value)
                }
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="auth-eye-button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="admin-confirm-password">
              Confirm Password
            </label>
            <input
              id="admin-confirm-password"
              type="password"
              className="auth-input"
              placeholder="Confirm your password"
              value={form.confirmPassword}
              onChange={(event) =>
                update("confirmPassword", event.target.value)
              }
              autoComplete="new-password"
              required
            />
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="admin-key">
              Admin invitation key
            </label>
            <div className="auth-input-wrapper">
              <KeyRound
                size={18}
                className="auth-input-icon"
                aria-hidden="true"
              />
              <input
                id="admin-key"
                type={showKey ? "text" : "password"}
                className="auth-input has-toggle has-icon"
                placeholder="Enter admin key"
                value={form.adminKey}
                onChange={(event) => update("adminKey", event.target.value)}
                required
              />
              <button
                type="button"
                className="auth-eye-button"
                onClick={() => setShowKey((value) => !value)}
                aria-label={showKey ? "Hide key" : "Show key"}
              >
                {showKey ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            <p className="auth-help-text left">
              Backend default key: {defaultKey}. Change it with
              ADMIN_SIGNUP_KEY in your backend environment.
            </p>
          </div>

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Creating admin..." : "Create Admin Account"}
          </button>

          <p className="auth-switch">
            Already an admin?{" "}
            <Link to="/admin/login" className="auth-link">
              Sign in here
            </Link>
          </p>
          <p className="auth-switch">
            <Link to="/role-select" className="auth-link">
              Change role
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
};

export default AdminSignup;

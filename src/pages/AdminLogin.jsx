import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AudioWaveform, Eye, EyeOff, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import { validateEmail } from "../utils/validators";

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login, logout, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!email.trim() || !password) {
      toast.error("Please fill in all fields.");
      return;
    }
    if (!validateEmail(email.trim())) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    try {
      const result = await login(email.trim(), password);

      if (!result.success) {
        toast.error(result.message || "Admin login failed.");
        return;
      }

      if (String(result.user?.role || "").toUpperCase() !== "ADMIN") {
        logout();
        toast.error("This account is not an admin. Please use user login.");
        navigate("/login", { replace: true });
        return;
      }

      toast.success(result.message || "Admin login successful!");
      navigate("/admin", { replace: true });
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  const useSeededAdmin = () => {
    setEmail("adminmusify@gmail.com");
    setPassword("Admin@123");
    toast("Seeded admin details filled in.", { icon: "ℹ️" });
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
          <h2>Admin sign in</h2>
          <p>Manage your Musify library</p>
        </div>

        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="role-notice">
            <ShieldCheck size={18} />
            <span>Administrator access only</span>
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="admin-email">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              className="auth-input"
              placeholder="admin@musify.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="admin-password">
              Password
            </label>
            <div className="auth-input-wrapper">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                className="auth-input has-toggle"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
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

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Signing in..." : "Admin Login"}
          </button>

          <button
            type="button"
            className="auth-demo-button"
            onClick={useSeededAdmin}
          >
            Use seeded admin credentials
          </button>
          <p className="auth-help-text">
            Seeded locally: adminmusify@gmail.com / Admin@123
          </p>

          <p className="auth-switch">
            Not an admin?{" "}
            <Link to="/login" className="auth-link">
              User login
            </Link>
          </p>
          <p className="auth-switch">
            Need an admin account?{" "}
            <Link to="/admin/signup" className="auth-link">
              Admin signup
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

export default AdminLogin;

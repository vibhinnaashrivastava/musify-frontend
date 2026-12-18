
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AudioWaveform,
  Eye,
  EyeOff
} from "lucide-react";

import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      toast.error("Please fill in all fields.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    try {
      const result = await login(email.trim(), password);

      if (result.success) {
        if (String(result.user?.role || "").toUpperCase() === "ADMIN") {
          toast("Admins should use the admin login page.", { icon: "ℹ️" });
          navigate("/admin/login", { replace: true });
          return;
        }
        toast.success(result.message || "Login successful!");
        navigate("/", { replace: true });
      } else {
        toast.error(result.message || "Login failed.");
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

        {/* Brand */}
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <AudioWaveform size={32} strokeWidth={2.2} />
          </div>

          <h1 className="auth-brand-name">
            Musi<span>fy</span>
          </h1>
        </div>

        {/* Heading */}
        <div className="auth-heading">
          <h2>Welcome back</h2>
          <p>Sign in to continue listening</p>
        </div>

        {/* Login Card */}
        <form className="auth-card" onSubmit={handleSubmit}>

          {/* Email */}
          <div className="auth-field">
            <label className="auth-label" htmlFor="email">
              Email Address
            </label>

            <input
              id="email"
              type="email"
              className="auth-input"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          {/* Password */}
          <div className="auth-field">
            <label className="auth-label" htmlFor="password">
              Password
            </label>

            <div className="auth-input-wrapper">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className="auth-input has-toggle"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="auth-eye-button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword
                  ? <EyeOff size={19} />
                  : <Eye size={19} />
                }
              </button>
            </div>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Login"}
          </button>

          {/* Register Link */}
          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/register" className="auth-link">
              Sign up here
            </Link>
          </p>

        </form>

      </section>
    </main>
  );
};

export default Login;

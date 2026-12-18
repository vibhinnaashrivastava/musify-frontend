import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  AudioWaveform,
  Disc3,
  LayoutDashboard,
  LogOut,
  Music2,
  Podcast,
  UserRound,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/albums", label: "Albums", icon: Disc3 },
  { to: "/admin/songs", label: "Songs", icon: Music2 },
  { to: "/admin/podcasts", label: "Podcasts", icon: Podcast },
  { to: "/admin/profile", label: "Profile", icon: UserRound },
];

const AdminLayout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleSignOut = () => {
    logout();
    toast.success("Admin signed out.");
    navigate("/welcome", { replace: true });
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <NavLink to="/admin" className="admin-side-brand">
          <span className="auth-brand-icon">
            <AudioWaveform size={26} />
          </span>
          <span>
            Musi<strong>fy</strong>
            <small>Admin Studio</small>
          </span>
        </NavLink>

        <nav className="admin-side-nav">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `admin-side-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-side-footer">
          <div className="admin-side-user">
            <div className="admin-side-avatar">
              {(user?.userName || user?.userEmail || "A").slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p>{user?.userName || "Admin"}</p>
              <span>{user?.userEmail || "admin"}</span>
            </div>
          </div>
          <button className="admin-side-logout" onClick={handleSignOut}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;

import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  Disc3,
  KeyRound,
  Mail,
  Music2,
  Podcast,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";

const AdminProfile = () => {
  const navigate = useNavigate();
  const { user, token, logout } = useAuth();

  const displayName =
    user?.userName || user?.userEmail?.split("@")[0] || "Administrator";
  const initials = displayName.slice(0, 2).toUpperCase();

  const handleSignOut = () => {
    logout();
    toast.success("Admin signed out.");
    navigate("/welcome", { replace: true });
  };

  return (
    <section className="admin-page">
      <div className="admin-header">
        <div>
          <h1>Admin profile</h1>
          <p>Your account information and studio permissions.</p>
        </div>
        <span className="admin-badge"><ShieldCheck size={14} /> Verified admin</span>
      </div>

      <div className="admin-profile-grid">
        <div className="admin-card admin-profile-card">
          <div className="profile-avatar">{initials}</div>
          <h2>{displayName}</h2>
          <p className="profile-role">
            <ShieldCheck size={14} /> Administrator
          </p>

          <div className="admin-profile-details">
            <p><Mail size={16} /> {user?.userEmail || "—"}</p>
            <p><UserRound size={16} /> Role: {String(user?.role || "ADMIN").toUpperCase()}</p>
            <p><KeyRound size={16} /> Session: {token ? "Active JWT" : "None"}</p>
            <p><CalendarCheck size={16} /> Access: Full library management</p>
          </div>

          <button className="topbar-pill muted mt-6 w-full justify-center" onClick={handleSignOut}>
            <ArrowRight size={15} /> Sign out
          </button>
        </div>

        <div className="admin-card">
          <h2>Permissions</h2>
          <p className="admin-card-sub">Actions available to your admin role.</p>
          <div className="admin-permission-list">
            <div><Music2 size={18} /> Create, update and delete songs</div>
            <div><Disc3 size={18} /> Create, update and delete albums</div>
            <div><Podcast size={18} /> Create, update and delete podcasts</div>
            <div><ShieldCheck size={18} /> Access admin dashboard and profile</div>
          </div>
          <div className="admin-profile-links">
            <Link to="/admin/songs">Manage songs <ArrowRight size={15} /></Link>
            <Link to="/admin/albums">Manage albums <ArrowRight size={15} /></Link>
            <Link to="/admin/podcasts">Manage podcasts <ArrowRight size={15} /></Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdminProfile;

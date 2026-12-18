import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Disc3,
  Music2,
  Podcast,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { musicApi } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const statCards = [
  { label: "Albums", to: "/admin/albums", icon: Disc3, tone: "green" },
  { label: "Songs", to: "/admin/songs", icon: Music2, tone: "blue" },
  { label: "Podcasts", to: "/admin/podcasts", icon: Podcast, tone: "purple" },
];

const AdminDashboard = () => {
  const { user } = useAuth();
  const [counts, setCounts] = useState({ albums: 0, songs: 0, podcasts: 0 });
  const [recentSongs, setRecentSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    Promise.allSettled([
      musicApi.getAlbums(),
      musicApi.getSongs(),
      musicApi.getPodcasts(),
    ]).then(([albums, songs, podcasts]) => {
      const albumList = Array.isArray(albums.value?.data?.albums)
        ? albums.value.data.albums
        : [];
      const songList = Array.isArray(songs.value?.data?.songs)
        ? songs.value.data.songs
        : [];
      const podcastList = Array.isArray(podcasts.value?.data?.podcasts)
        ? podcasts.value.data.podcasts
        : [];

      setCounts({
        albums: albumList.length,
        songs: songList.length,
        podcasts: podcastList.length,
      });
      setRecentSongs(songList.slice(0, 5));
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const adminName =
    user?.userName || user?.userEmail?.split("@")[0] || "Administrator";

  return (
    <section className="admin-page">
      <div className="admin-hero">
        <div>
          <span className="admin-badge">
            <ShieldCheck size={14} /> Admin workspace
          </span>
          <h1>Welcome back, {adminName}</h1>
          <p>
            Your music studio is ready. Create, update and organise everything
            your listeners see.
          </p>
        </div>
        <button className="topbar-pill muted" onClick={load} disabled={loading}>
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="admin-stat-grid">
        {statCards.map(({ label, to, icon: Icon, tone }) => (
          <Link className={`admin-stat-link ${tone}`} to={to} key={label}>
            <span className="admin-stat-icon"><Icon size={22} /></span>
            <span>
              <small>{label}</small>
              <strong>{counts[label.toLowerCase()]}</strong>
            </span>
            <ArrowRight size={18} className="ml-auto" />
          </Link>
        ))}
      </div>

      <div className="admin-dash-grid">
        <div className="admin-card">
          <h2>Quick actions</h2>
          <p className="admin-card-sub">Jump straight into managing content.</p>
          <div className="admin-quick-actions">
            <Link to="/admin/songs"><Music2 size={18} /> Upload song</Link>
            <Link to="/admin/albums"><Disc3 size={18} /> Create album</Link>
            <Link to="/admin/podcasts"><Podcast size={18} /> Publish podcast</Link>
            <Link to="/admin/profile"><ShieldCheck size={18} /> View profile</Link>
          </div>
        </div>

        <div className="admin-card">
          <h2>Recent songs</h2>
          <p className="admin-card-sub">Latest tracks in the library.</p>
          {recentSongs.length ? (
            <div className="admin-list">
              {recentSongs.map((song) => (
                <div className="admin-list-item" key={song.songId}>
                  {song.image ? (
                    <img className="admin-list-thumb" src={song.image} alt="" />
                  ) : (
                    <div className="admin-list-thumb fallback"><Music2 size={20} /></div>
                  )}
                  <div className="admin-list-meta">
                    <p className="admin-list-title">{song.songName}</p>
                    <p className="admin-list-sub">{song.songAlbum || "No album"}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#9aa3a0]">
              No songs yet. Upload one to get started.
            </p>
          )}
        </div>
      </div>
    </section>
  );
};

export default AdminDashboard;

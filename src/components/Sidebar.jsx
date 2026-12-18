import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home,
  Search,
  Library,
  Plus,
  X,
  Disc3,
  Heart,
  ListMusic,
  UserRound,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";

const Sidebar = () => {
  const [showSearchInput, setShowSearchInput] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { favorites } = useFavorites();
  const likedCount = favorites?.songs?.length || 0;
  const isAdmin = String(user?.role || "").toUpperCase() === "ADMIN";

  const handleSearchClick = () => {
    setShowSearchInput(true);
    navigate("/search");
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      navigate(`/search?search=${encodeURIComponent(query)}`);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setShowSearchInput(false);
    navigate("/");
  };

  return (
    <aside className="sidebar">
      {/* Navigation Section */}
      <div className="sidebar-block sidebar-nav">
        <button
          onClick={() => navigate("/")}
          className={`sidebar-nav-item ${
            location.pathname === "/" ? "active" : ""
          }`}
        >
          <Home size={24} />
          <span>Home</span>
        </button>

        {!showSearchInput ? (
          <button
            onClick={handleSearchClick}
            className={`sidebar-nav-item ${
              location.pathname === "/search" ? "active" : ""
            }`}
          >
            <Search size={24} />
            <span>Search</span>
          </button>
        ) : (
          <form onSubmit={handleSearchSubmit} className="sidebar-search-form">
            <Search size={19} className="shrink-0 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="What do you want to listen to?"
              autoFocus
              className="sidebar-search-input"
            />
            <button
              type="button"
              onClick={handleClearSearch}
              className="sidebar-icon-btn"
              aria-label="Clear search"
            >
              <X size={18} />
            </button>
          </form>
        )}
      </div>

      {/* Library Section */}
      <div className="sidebar-block sidebar-library">
        <div className="sidebar-library-header">
          <button
            onClick={() => navigate("/songs")}
            className="sidebar-library-title"
          >
            <Library size={24} />
            <span>Your Library</span>
          </button>

          <div className="sidebar-library-actions">
            <button
              className="sidebar-icon-btn"
              onClick={() => navigate("/admin")}
              aria-label="Open studio"
              title="Open studio"
            >
              <Disc3 size={20} />
            </button>
            <button
              className="sidebar-icon-btn"
              onClick={() =>
                isAdmin ? navigate("/admin") : navigate("/search")
              }
              aria-label="Add music"
              title="Add music"
            >
              <Plus size={22} />
            </button>
          </div>
        </div>

        <div className="sidebar-library-links">
          <button
            onClick={() => navigate("/songs")}
            className={`sidebar-library-link ${
              location.pathname === "/songs" ? "active" : ""
            }`}
          >
            <ListMusic size={19} />
            <span>Songs</span>
          </button>

          <button
            onClick={() => navigate("/albums")}
            className={`sidebar-library-link ${
              location.pathname === "/albums" ? "active" : ""
            }`}
          >
            <Disc3 size={19} />
            <span>Albums</span>
          </button>

          <button
            onClick={() => navigate("/profile")}
            className={`sidebar-library-link ${
              location.pathname === "/profile" ? "active" : ""
            }`}
          >
            <UserRound size={19} />
            <span>Profile</span>
          </button>

          <button
            onClick={() => navigate("/profile")}
            className="sidebar-library-link"
          >
            <Heart size={19} />
            <span>Liked Songs</span>
            <span className="sidebar-counter">{likedCount}</span>
          </button>
        </div>

        <div className="sidebar-card">
          <h4>Your listening, your way</h4>
          <p>Save songs, follow podcasts and track your top listens.</p>
          <button
            onClick={() => navigate("/profile")}
            className="sidebar-pill-btn"
          >
            Open profile
          </button>
        </div>

        <div className="sidebar-card">
          <h4>Find something new</h4>
          <p>Discover albums and tracks from your library.</p>
          <button
            onClick={() => navigate("/search")}
            className="sidebar-pill-btn"
          >
            Browse all
          </button>
        </div>

        <p className="sidebar-footer-note">
          Musify • Your sound, your space.
          <br />
          Built for real-time listening.
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;

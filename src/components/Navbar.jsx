import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,

  Crown,
  LogOut,
  Home,
  Search,
  Disc3,
  Music2,
  UserRound,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const userName =
    user?.userName ||
    user?.username ||
    user?.userEmail?.split("@")[0] ||
    "User";

  const initials = userName.slice(0, 2).toUpperCase();
  const isAdmin = String(user?.role || "").toUpperCase() === "ADMIN";

  useEffect(() => {
    const onDocClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const mobileLinks = [
    { to: "/", label: "Home", icon: Home },
    { to: "/search", label: "Search", icon: Search },
    { to: "/songs", label: "Songs", icon: Music2 },
    { to: "/albums", label: "Albums", icon: Disc3 },
    { to: "/profile", label: "Profile", icon: UserRound },
    { to: "/admin", label: "Studio", icon: Disc3, adminOnly: true },
  ].filter((item) => !item.adminOnly || isAdmin);

  return (
    <nav className="topbar">
      {/* Navigation Buttons */}
      <div className="topbar-left">
        <button
          onClick={() => navigate(-1)}
          className="topbar-nav-btn"
          aria-label="Go back"
        >
          <ChevronLeft size={22} />
        </button>

        <button
          onClick={() => navigate(1)}
          className="topbar-nav-btn"
          aria-label="Go forward"
        >
          <ChevronRight size={22} />
        </button>

        <div className="topbar-mobile-nav">
          {mobileLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`topbar-mobile-link ${
                location.pathname === to ? "active" : ""
              }`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Right Navigation */}
      <div className="topbar-right">
        <button
          onClick={() => navigate("/admin")}
          className={`topbar-pill ${isAdmin ? "" : "muted"}`}
        >
          <Crown size={16} />
          {isAdmin ? "Music Studio" : "Explore Premium"}
        </button>

        <div className="topbar-user" ref={menuRef}>
          <button
            onClick={() => setShowUserMenu((prev) => !prev)}
            className="topbar-user-btn"
          >
            <span className="topbar-avatar">{initials}</span>
            <span className="topbar-user-name">{userName}</span>
          </button>

          {showUserMenu && (
            <div className="topbar-menu">
              <div className="topbar-menu-header">
                {user?.userEmail || "My Account"}
                {isAdmin ? " • Admin" : ""}
              </div>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  navigate("/profile");
                }}
                className="topbar-menu-item"
              >
                <UserRound size={17} />
                <span>View profile</span>
              </button>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  navigate(isAdmin ? "/admin" : "/songs");
                }}
                className="topbar-menu-item"
              >
                <Disc3 size={17} />
                {isAdmin ? "Music Studio" : "Browse songs"}
              </button>
              <button
                onClick={handleLogout}
                className="topbar-menu-item danger"
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>

        <button
          onClick={handleLogout}
          className="topbar-pill muted"
          title="Logout"
        >
          <LogOut size={16} />
          <span className="hidden lg:inline">Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;

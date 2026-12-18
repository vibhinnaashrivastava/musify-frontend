import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";

import {
  AuthContextProvider,
  useAuth,
} from "./context/AuthContext";
import { FavoritesProvider } from "./context/FavoritesContext";
import { PlayerProvider } from "./context/PlayerContext";

import Login from "./components/Login";
import Register from "./components/Register";
import Display from "./components/Display";
import AdminLayout from "./components/admin/AdminLayout";

import Welcome from "./pages/Welcome";
import RoleSelect from "./pages/RoleSelect";
import AdminLogin from "./pages/AdminLogin";
import AdminSignup from "./pages/AdminSignup";
import DisplayHome from "./pages/DisplayHome";
import DisplayAlbum from "./pages/DisplayAlbum";
import DisplaySong from "./pages/DisplaySong";
import DisplaySearch from "./pages/DisplaySearch";
import DisplaySongs from "./pages/DisplaySongs";
import DisplayAlbums from "./pages/DisplayAlbums";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProfile from "./pages/admin/AdminProfile";
import AdminResourcePage from "./pages/admin/AdminResourcePage";

const PublicOnlyRoute = ({ children }) => {
  const { isAuthenticated, isAdmin } = useAuth();
  return isAuthenticated()
    ? <Navigate to={isAdmin() ? "/admin" : "/"} replace />
    : children;
};

const UserRoute = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated()) return <Navigate to="/welcome" replace />;
  if (isAdmin()) return <Navigate to="/admin" replace />;
  return <Outlet />;
};

const AdminRoute = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated()) return <Navigate to="/admin/login" replace />;
  if (!isAdmin()) return <Navigate to="/" replace />;
  return <Outlet />;
};

const DashboardRedirect = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated()) return <Navigate to="/welcome" replace />;
  return <Navigate to={isAdmin() ? "/admin" : "/"} replace />;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/role-select" element={<RoleSelect />} />

      <Route
        path="/login"
        element={<PublicOnlyRoute><Login /></PublicOnlyRoute>}
      />
      <Route
        path="/register"
        element={<PublicOnlyRoute><Register /></PublicOnlyRoute>}
      />
      <Route
        path="/admin/login"
        element={<PublicOnlyRoute><AdminLogin /></PublicOnlyRoute>}
      />
      <Route
        path="/admin/signup"
        element={<PublicOnlyRoute><AdminSignup /></PublicOnlyRoute>}
      />

      <Route element={<UserRoute />}>
        <Route
          element={
            <FavoritesProvider>
              <PlayerProvider>
                <Display />
              </PlayerProvider>
            </FavoritesProvider>
          }
        >
          <Route index element={<DisplayHome />} />
          <Route path="song/:songId" element={<DisplaySong />} />
          <Route path="album/:albumId" element={<DisplayAlbum />} />
          <Route path="search" element={<DisplaySearch />} />
          <Route path="songs" element={<DisplaySongs />} />
          <Route path="albums" element={<DisplayAlbums />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>

      <Route path="/admin" element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="albums" element={<AdminResourcePage resourceKey="albums" />} />
          <Route path="songs" element={<AdminResourcePage resourceKey="songs" />} />
          <Route path="podcasts" element={<AdminResourcePage resourceKey="podcasts" />} />
          <Route path="profile" element={<AdminProfile />} />
        </Route>
      </Route>

      <Route path="/dashboard" element={<DashboardRedirect />} />
      <Route path="*" element={<Navigate to="/welcome" replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <AuthContextProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: "#111620",
              color: "#ffffff",
              border: "1px solid #374151",
            },
            success: {
              iconTheme: { primary: "#22c55e", secondary: "#ffffff" },
            },
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </AuthContextProvider>
  );
};

export default App;

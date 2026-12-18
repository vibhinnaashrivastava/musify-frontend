import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("userToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";
    if (
      status === 401 &&
      !url.includes("/api/auth/login") &&
      !url.includes("/api/auth/register")
    ) {
      localStorage.removeItem("userToken");
      localStorage.removeItem("userData");
      if (
        window.location.pathname !== "/login" &&
        window.location.pathname !== "/admin/login"
      ) {
        window.location.href = window.location.pathname.startsWith("/admin")
          ? "/admin/login"
          : "/welcome";
      }
    }
    return Promise.reject(error);
  }
);

export const musicApi = {
  getAlbums: () => api.get("/api/albums/getAlbums"),
  getAlbumById: (albumId) => api.get(`/api/albums/getAlbum/${albumId}`),
  getSongs: () => api.get("/api/song/getAll"),
  getSongById: (songId) => api.get(`/api/song/getSong/${songId}`),
  getPodcasts: () => api.get("/api/podcasts/getAll"),
  getPodcastById: (podcastId) => api.get(`/api/podcasts/getPodcast/${podcastId}`),

  // Admin
  createAlbum: (formData) =>
    api.post("/api/albums/create", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  updateAlbum: (albumId, formData) =>
    api.put(`/api/albums/update/${albumId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  deleteAlbum: (albumId) => api.delete(`/api/albums/removeAlbums/${albumId}`),
  createSong: (formData) =>
    api.post("/api/song/create", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  updateSong: (songId, formData) =>
    api.put(`/api/song/update/${songId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  deleteSong: (songId) => api.delete(`/api/song/remove/${songId}`),
  createPodcast: (formData) =>
    api.post("/api/podcasts/create", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  updatePodcast: (podcastId, formData) =>
    api.put(`/api/podcasts/update/${podcastId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  deletePodcast: (podcastId) => api.delete(`/api/podcasts/remove/${podcastId}`),
};

export default api;

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "./AuthContext";

const FavoritesContext = createContext(null);

const songKey = (song) => song?.songId || song?.audio || song?.songName;
const podcastKey = (podcast) =>
  podcast?.id || podcast?.podcastId || podcast?.title || podcast?.podcastName;

const readFavorites = (key) => {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "{}");
    return {
      songs: Array.isArray(parsed.songs) ? parsed.songs : [],
      dislikedSongs: Array.isArray(parsed.dislikedSongs)
        ? parsed.dislikedSongs
        : [],
      podcasts: Array.isArray(parsed.podcasts) ? parsed.podcasts : [],
    };
  } catch {
    return { songs: [], dislikedSongs: [], podcasts: [] };
  }
};

export const FavoritesProvider = ({ children }) => {
  const { user } = useAuth();
  const storageKey = `musify_favorites_${
    user?.userEmail || user?.userName || "guest"
  }`;
  const [favorites, setFavorites] = useState(() => readFavorites(storageKey));

  useEffect(() => {
    setFavorites(readFavorites(storageKey));
  }, [storageKey]);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(favorites));
  }, [favorites, storageKey]);

  const toggleSong = useCallback((song) => {
    if (!song) return;
    const id = songKey(song);
    if (!id) return;
    setFavorites((prev) => {
      const alreadyLiked = prev.songs.some((s) => songKey(s) === id);
      return {
        ...prev,
        // Liking a song also removes it from disliked songs.
        dislikedSongs: prev.dislikedSongs.filter((s) => songKey(s) !== id),
        songs: alreadyLiked
          ? prev.songs.filter((s) => songKey(s) !== id)
          : [...prev.songs, song],
      };
    });
  }, []);

  const toggleDislikeSong = useCallback((song) => {
    if (!song) return;
    const id = songKey(song);
    if (!id) return;
    setFavorites((prev) => {
      const alreadyDisliked = prev.dislikedSongs.some((s) => songKey(s) === id);
      return {
        ...prev,
        // Disliking a song also removes it from Liked Songs.
        songs: prev.songs.filter((s) => songKey(s) !== id),
        dislikedSongs: alreadyDisliked
          ? prev.dislikedSongs.filter((s) => songKey(s) !== id)
          : [...prev.dislikedSongs, song],
      };
    });
  }, []);

  const togglePodcast = useCallback((podcast) => {
    if (!podcast) return;
    const id = podcastKey(podcast);
    setFavorites((prev) => ({
      ...prev,
      podcasts: prev.podcasts.some((p) => podcastKey(p) === id)
        ? prev.podcasts.filter((p) => podcastKey(p) !== id)
        : [...prev.podcasts, podcast],
    }));
  }, []);

  const isFavoriteSong = useCallback(
    (song) => {
      if (!song) return false;
      const id = songKey(song);
      return favorites.songs.some((s) => songKey(s) === id);
    },
    [favorites.songs]
  );

  const isDislikedSong = useCallback(
    (song) => {
      if (!song) return false;
      const id = songKey(song);
      return favorites.dislikedSongs.some((s) => songKey(s) === id);
    },
    [favorites.dislikedSongs]
  );

  const isFavoritePodcast = useCallback(
    (podcast) => {
      if (!podcast) return false;
      const id = podcastKey(podcast);
      return favorites.podcasts.some((p) => podcastKey(p) === id);
    },
    [favorites.podcasts]
  );

  const clearDislikes = useCallback(() => {
    setFavorites((prev) => ({ ...prev, dislikedSongs: [] }));
  }, []);

  const value = useMemo(
    () => ({
      favorites,
      toggleSong,
      toggleDislikeSong,
      togglePodcast,
      isFavoriteSong,
      isDislikedSong,
      isFavoritePodcast,
      clearDislikes,
    }),
    [
      favorites,
      toggleSong,
      toggleDislikeSong,
      togglePodcast,
      isFavoriteSong,
      isDislikedSong,
      isFavoritePodcast,
      clearDislikes,
    ]
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error("useFavorites must be used within FavoritesProvider");
  }
  return ctx;
};

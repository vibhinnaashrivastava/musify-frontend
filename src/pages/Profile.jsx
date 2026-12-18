import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Heart,
  Music2,
  Disc3,
  Headphones,
  Radio,
  Play,
  ArrowRight,
  Mic2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { usePlayer } from "../context/PlayerContext";
import { useFavorites } from "../context/FavoritesContext";
import { musicApi } from "../services/api";
import localPodcasts from "../data/podcasts";
import SongList from "../components/SongList";
import SongReactionButtons from "../components/SongReactionButtons";
import { formatDuration } from "../utils/format";

const normalizePodcast = (podcast) => ({
  ...podcast,
  id: podcast.id || podcast.podcastId || podcast.podcastName,
  title: podcast.title || podcast.podcastName,
  description: podcast.description || podcast.podcastDescription || "",
  cover: podcast.cover || podcast.imageUrl || "",
  category: podcast.category || "Podcast",
  episodes: podcast.episodes || 0,
  accent: podcast.accent || "#7c3aed",
});

const Profile = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { currentSong, isPlaying, currentTime, duration, playCounts, playSong } = usePlayer();
  const { favorites, togglePodcast, isFavoritePodcast } = useFavorites();

  const [songs, setSongs] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [podcasts, setPodcasts] = useState(localPodcasts);

  useEffect(() => {
    let mounted = true;
    Promise.allSettled([
      musicApi.getSongs(),
      musicApi.getAlbums(),
      musicApi.getPodcasts(),
    ]).then(([songResult, albumResult, podcastResult]) => {
      if (!mounted) return;

      const songData = songResult.value?.data;
      setSongs(
        Array.isArray(songData?.songs)
          ? songData.songs
          : Array.isArray(songData)
            ? songData
            : []
      );
      setAlbums(
        Array.isArray(albumResult.value?.data?.albums)
          ? albumResult.value.data.albums
          : []
      );

      const apiPodcasts = Array.isArray(podcastResult.value?.data?.podcasts)
        ? podcastResult.value.data.podcasts.map(normalizePodcast)
        : [];
      setPodcasts(apiPodcasts.length ? apiPodcasts : localPodcasts);
    });
    return () => { mounted = false; };
  }, []);

  const userName =
    user?.userName ||
    user?.username ||
    user?.userEmail?.split("@")[0] ||
    "Listener";
  const initials = userName.slice(0, 2).toUpperCase();
  const role = String(user?.role || "USER").toUpperCase();

  const songId = (song) => song?.songId || song?.audio || song?.songName;

  const likedSongs = useMemo(
    () => favorites.songs.map((fav) => songs.find((s) => songId(s) === songId(fav)) || fav),
    [favorites.songs, songs]
  );

  const topSongs = useMemo(() => {
    const entries = Object.entries(playCounts || {})
      .map(([id, count]) => {
        const song = songs.find((s) => songId(s) === id);
        return song ? { ...song, __plays: count } : null;
      })
      .filter(Boolean)
      .sort((a, b) => b.__plays - a.__plays)
      .slice(0, 5);
    if (entries.length) return entries;
    return songs.slice(0, 5).map((song) => ({ ...song, __plays: 0 }));
  }, [playCounts, songs]);

  const maxPlays = Math.max(1, ...topSongs.map((s) => s.__plays || 0));
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handlePodcastFavorite = (podcast) => {
    togglePodcast(podcast);
    toast.success(
      isFavoritePodcast(podcast)
        ? "Removed from favourite podcasts"
        : "Added to favourite podcasts"
    );
  };

  return (
    <section className="profile-page">
      <div className="home-greeting">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-[#7ee2a8]">
          <UserRound size={16} /> Your space
        </p>
        <h1>{userName}&apos;s profile</h1>
        <p>Your details, listening habits and everything you&apos;ve saved.</p>
      </div>

      <div className="profile-grid">
        {/* User details */}
        <div className="profile-card profile-identity">
          <div className="profile-avatar">{initials}</div>
          <div className="min-w-0">
            <h2>{userName}</h2>
            <p className="profile-role">
              {role === "ADMIN" ? <ShieldCheck size={14} /> : <UserRound size={14} />}
              {role === "ADMIN" ? "Admin listener" : "Musify listener"}
            </p>
            <p className="profile-detail"><Mail size={15} /> {user?.userEmail || "—"}</p>
            <p className="profile-detail"><Music2 size={15} /> {songs.length} songs available</p>
            <p className="profile-detail"><Disc3 size={15} /> {albums.length} albums available</p>
          </div>
          <button
            className="topbar-pill muted mt-5 w-full justify-center"
            onClick={() => {
              logout();
              navigate("/login", { replace: true });
            }}
          >
            <ArrowRight size={15} /> Sign out
          </button>
        </div>

        {/* Current listening */}
        <div className="profile-card profile-current">
          <div className="profile-card-head">
            <div>
              <p className="profile-card-label"><Headphones size={14} /> Current listening</p>
              <h3>{currentSong ? "Now playing" : "Nothing playing"}</h3>
            </div>
            {currentSong && (
              <span className={`live-pill ${isPlaying ? "active" : ""}`}>
                {isPlaying ? "Live" : "Paused"}
              </span>
            )}
          </div>

          {currentSong ? (
            <div className="profile-now-playing">
              {currentSong.image ? (
                <img src={currentSong.image} alt={currentSong.songName} />
              ) : (
                <div className="profile-now-fallback"><Music2 size={26} /></div>
              )}
              <div className="min-w-0 flex-1">
                <p className="profile-now-title">{currentSong.songName}</p>
                <p className="profile-now-sub">{currentSong.songAlbum || currentSong.description || "Musify"}</p>
                <div className="mini-progress">
                  <div className="mini-progress-fill" style={{ width: `${progress}%` }} />
                </div>
                <p className="profile-now-time">
                  {formatDuration(currentTime)} / {formatDuration(duration)}
                </p>
              </div>
              <SongReactionButtons song={currentSong} size={20} variant="card" />
            </div>
          ) : (
            <div className="profile-empty-mini">
              <p>Start a song and it will show up here instantly.</p>
              <button className="sidebar-pill-btn" onClick={() => navigate("/songs")}>
                Browse songs
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Top listening */}
      <div className="section-block">
        <div className="section-header">
          <div>
            <h2>Top listening</h2>
            <p>Your most played tracks in this session history</p>
          </div>
        </div>
        <div className="profile-top-list">
          {topSongs.map((song, index) => (
            <div
              className="profile-top-row"
              key={songId(song) || index}
              onClick={() => playSong(song, songs.length ? songs : [song])}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") playSong(song, songs.length ? songs : [song]);
              }}
            >
              <span className="profile-rank">{index + 1}</span>
              {song.image ? (
                <img className="profile-top-thumb" src={song.image} alt="" />
              ) : (
                <div className="profile-top-thumb fallback"><Music2 size={18} /></div>
              )}
              <div className="min-w-0 flex-1">
                <p className="profile-top-title">{song.songName}</p>
                <div className="profile-stat-track">
                  <div
                    className="profile-stat-fill"
                    style={{ width: `${((song.__plays || 0) / maxPlays) * 100}%` }}
                  />
                </div>
              </div>
              <span className="profile-plays">{song.__plays || 0} plays</span>
              <SongReactionButtons song={song} size={16} variant="card" />
            </div>
          ))}
          {!topSongs.length && (
            <div className="empty-state">
              <div className="empty-icon"><Headphones size={28} /></div>
              <h3>No listening history yet</h3>
              <p>Play a few songs and your top tracks will appear here.</p>
            </div>
          )}
        </div>
      </div>

      {/* Liked songs */}
      <div className="section-block">
        <div className="section-header">
          <div>
            <h2>Favourite songs</h2>
            <p>{likedSongs.length} liked {likedSongs.length === 1 ? "track" : "tracks"}</p>
          </div>
          <button className="section-link" onClick={() => navigate("/songs")}>
            Add more <ArrowRight size={14} className="inline" />
          </button>
        </div>
        <SongList songs={likedSongs} />
      </div>

      {/* Podcasts */}
      <div className="section-block">
        <div className="section-header">
          <div>
            <h2>Favourite podcasts</h2>
            <p>Saved shows and curated recommendations</p>
          </div>
          <span className="flex items-center gap-2 text-sm text-[#9aa3a0]">
            <Mic2 size={15} /> {favorites.podcasts.length} saved
          </span>
        </div>

        <div className="podcast-grid">
          {podcasts.map((podcast) => {
            const active = isFavoritePodcast(podcast);
            return (
              <div
                className={`podcast-card ${active ? "saved" : ""}`}
                key={podcast.id}
                style={{ "--podcast-accent": podcast.accent }}
              >
                <div className="podcast-cover">
                  {podcast.cover ? (
                    <img src={podcast.cover} alt={podcast.title} />
                  ) : (
                    <div className="podcast-cover-fallback">
                      <Mic2 size={30} />
                    </div>
                  )}
                  <span className="podcast-badge"><Radio size={12} /> {podcast.category}</span>
                </div>
                <div className="podcast-body">
                  <p className="podcast-creator">{podcast.creator}</p>
                  <h3>{podcast.title}</h3>
                  <p className="podcast-desc">{podcast.description}</p>
                  <div className="podcast-actions">
                    <span>{podcast.episodes} episodes</span>
                    <button
                      className={`podcast-fav ${active ? "active" : ""}`}
                      onClick={() => handlePodcastFavorite(podcast)}
                      aria-label={active ? "Remove podcast" : "Save podcast"}
                    >
                      <Heart size={16} fill={active ? "currentColor" : "none"} />
                      {active ? "Saved" : "Save"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {favorites.podcasts.length > 0 && (
          <div className="profile-saved-podcasts">
            <p className="text-sm font-bold text-white">Your saved shows</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {favorites.podcasts.map((p) => (
                <span
                  className="saved-podcast-chip"
                  key={p.id || p.podcastId || p.title || p.podcastName}
                >
                  <Heart size={13} fill="currentColor" /> {p.title || p.podcastName}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 text-center">
        <Link className="section-link" to="/">
          <Play size={14} className="inline mr-1" /> Back to listening
        </Link>
      </div>
    </section>
  );
};

export default Profile;

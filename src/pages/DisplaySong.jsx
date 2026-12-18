import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Play, Pause, Music2, ArrowLeft, Clock3, Disc3 } from "lucide-react";

import { musicApi } from "../services/api";
import { usePlayer } from "../context/PlayerContext";
import { formatDuration } from "../utils/format";
import SongList from "../components/SongList";

const DisplaySong = () => {
  const { songId } = useParams();
  const navigate = useNavigate();
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayer();

  const [song, setSong] = useState(null);
  const [allSongs, setAllSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    Promise.all([musicApi.getSongById(songId), musicApi.getSongs()])
      .then(([songRes, songsRes]) => {
        if (!mounted) return;
        setSong(songRes.data);
        const data = songsRes.data;
        setAllSongs(
          Array.isArray(data?.songs) ? data.songs : Array.isArray(data) ? data : []
        );
      })
      .catch(() => {
        if (mounted) setError("Song not found or temporarily unavailable.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => { mounted = false; };
  }, [songId]);

  if (loading) {
    return (
      <section className="pt-4">
        <div className="skeleton" style={{ width: 220, height: 220, borderRadius: 12 }} />
        <div className="skeleton skeleton-line mt-6" style={{ maxWidth: 320 }} />
      </section>
    );
  }

  if (error || !song) {
    return (
      <div className="empty-state mt-10">
        <div className="empty-icon"><Music2 size={30} /></div>
        <h3>Track unavailable</h3>
        <p>{error || "This song no longer exists."}</p>
        <button className="sidebar-pill-btn mx-auto mt-5" onClick={() => navigate("/")}>
          Back to home
        </button>
      </div>
    );
  }

  const isActive = currentSong?.songId === song.songId;
  const isThisPlaying = isActive && isPlaying;
  const related = allSongs.filter((s) => s.songId !== song.songId).slice(0, 6);

  const handlePlay = () => {
    if (isActive) togglePlay();
    else playSong(song, allSongs.length ? allSongs : [song]);
  };

  return (
    <section>
      <button className="section-link mb-3" onClick={() => navigate(-1)}>
        <ArrowLeft size={15} className="inline mr-1" /> Back
      </button>

      <div className="song-hero">
        {song.image ? (
          <img className="album-hero-cover" src={song.image} alt={song.songName} />
        ) : (
          <div className="album-hero-cover fallback"><Music2 size={72} /></div>
        )}
        <div className="album-hero-meta">
          <p className="album-hero-type">Song</p>
          <h1 className="album-hero-title">{song.songName}</h1>
          {song.description && <p className="album-hero-desc">{song.description}</p>}
          <div className="album-hero-stats">
            <Disc3 size={16} />
            <span>{song.songAlbum || "Musify"}</span>
            <span className="dot">•</span>
            <Clock3 size={15} />
            <span>{formatDuration(song.duration)}</span>
          </div>
        </div>
      </div>

      <div className="album-actions">
        <button className="play-big-btn" onClick={handlePlay} aria-label={isThisPlaying ? "Pause" : "Play"}>
          {isThisPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-0.5" />}
        </button>
        <div>
          <p className="text-sm font-bold text-white">
            {isThisPlaying ? "Now playing" : isActive ? "Paused" : "Ready to play"}
          </p>
          <p className="text-xs text-[#a7a7a7] mt-1">Streamed securely from your Musify library</p>
        </div>
      </div>

      {related.length > 0 && (
        <div className="section-block">
          <div className="section-header">
            <div>
              <h2>Up next</h2>
              <p>More tracks from the library</p>
            </div>
          </div>
          <SongList songs={related} />
        </div>
      )}
    </section>
  );
};

export default DisplaySong;

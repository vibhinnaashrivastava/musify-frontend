import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Play, Pause, Disc3, ArrowLeft, Users } from "lucide-react";

import { musicApi } from "../services/api";
import { usePlayer } from "../context/PlayerContext";
import SongList from "../components/SongList";
import { CardSkeletons } from "../components/Loading";
import MediaCard from "../components/MediaCard";

const DisplayAlbum = () => {
  const { albumId } = useParams();
  const navigate = useNavigate();
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayer();

  const [album, setAlbum] = useState(null);
  const [allSongs, setAllSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError("");

    Promise.all([musicApi.getAlbumById(albumId), musicApi.getSongs()])
      .then(([albumRes, songsRes]) => {
        if (!mounted) return;
        setAlbum(albumRes.data);
        const data = songsRes.data;
        setAllSongs(
          Array.isArray(data?.songs) ? data.songs : Array.isArray(data) ? data : []
        );
      })
      .catch(() => {
        if (mounted) setError("Album not found or temporarily unavailable.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => { mounted = false; };
  }, [albumId]);

  const albumSongs = useMemo(() => {
    if (!album?.albumName) return [];
    const albumName = String(album.albumName).toLowerCase().trim();
    return allSongs.filter((song) => {
      const name = String(song.songAlbum || "").toLowerCase().trim();
      return name === albumName || name.includes(albumName) || albumName.includes(name);
    });
  }, [album, allSongs]);

  const isThisAlbumPlaying =
    currentSong && albumSongs.some((s) => s.songId === currentSong.songId);

  const handlePlay = () => {
    if (!albumSongs.length) return;
    if (isThisAlbumPlaying) togglePlay();
    else playSong(albumSongs[0], albumSongs);
  };

  if (loading) {
    return (
      <section>
        <button className="section-link mb-4" onClick={() => navigate(-1)}>
          <ArrowLeft size={15} className="inline mr-1" /> Back
        </button>
        <CardSkeletons count={4} />
      </section>
    );
  }

  if (error || !album) {
    return (
      <div className="empty-state mt-10">
        <div className="empty-icon"><Disc3 size={30} /></div>
        <h3>Album unavailable</h3>
        <p>{error || "This album no longer exists."}</p>
        <button className="sidebar-pill-btn mx-auto mt-5" onClick={() => navigate("/")}>
          Back to home
        </button>
      </div>
    );
  }

  return (
    <section>
      <button className="section-link mb-3" onClick={() => navigate(-1)}>
        <ArrowLeft size={15} className="inline mr-1" /> Back
      </button>

      <div
        className="album-hero"
        style={
          album.bgColour
            ? { background: `linear-gradient(180deg, ${album.bgColour} 0%, rgba(18,18,18,0) 100%)` }
            : undefined
        }
      >
        {album.imageUrl ? (
          <img className="album-hero-cover" src={album.imageUrl} alt={album.albumName} />
        ) : (
          <div className="album-hero-cover fallback"><Disc3 size={80} /></div>
        )}
        <div className="album-hero-meta">
          <p className="album-hero-type">Album</p>
          <h1 className="album-hero-title">{album.albumName}</h1>
          {album.albumDescription && (
            <p className="album-hero-desc">{album.albumDescription}</p>
          )}
          <div className="album-hero-stats">
            <Users size={16} />
            <span>Musify</span>
            <span className="dot">•</span>
            <span>{albumSongs.length} {albumSongs.length === 1 ? "track" : "tracks"}</span>
          </div>
        </div>
      </div>

      <div className="album-actions">
        <button
          className="play-big-btn"
          onClick={handlePlay}
          disabled={!albumSongs.length}
          aria-label={isThisAlbumPlaying && isPlaying ? "Pause album" : "Play album"}
        >
          {isThisAlbumPlaying && isPlaying ? (
            <Pause size={24} fill="currentColor" />
          ) : (
            <Play size={24} fill="currentColor" className="ml-0.5" />
          )}
        </button>
        <div>
          <p className="text-sm font-bold text-white">{album.albumName}</p>
          <p className="text-xs text-[#a7a7a7] mt-1">
            {albumSongs.length ? `${albumSongs.length} tracks ready to play` : "No tracks in this album yet"}
          </p>
        </div>
      </div>

      <SongList songs={albumSongs} showAlbum={false} />

      {allSongs.length > albumSongs.length && (
        <div className="section-block">
          <div className="section-header">
            <div>
              <h2>More from the library</h2>
              <p>Other tracks you might enjoy</p>
            </div>
          </div>
          <div className="card-grid">
            {allSongs.slice(0, 6).map((song) => (
              <MediaCard
                key={song.songId}
                image={song.image}
                title={song.songName}
                subtitle={song.description || song.songAlbum || "Musify track"}
                songs={[song]}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default DisplayAlbum;

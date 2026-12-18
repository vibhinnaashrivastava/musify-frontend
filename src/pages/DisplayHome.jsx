import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Music2, Disc3, Sparkles } from "lucide-react";

import { musicApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { usePlayer } from "../context/PlayerContext";
import MediaCard from "../components/MediaCard";
import SongList from "../components/SongList";
import { CardSkeletons, ListSkeletons } from "../components/Loading";

const DisplayHome = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { playSong } = usePlayer();

  const [albums, setAlbums] = useState([]);
  const [songs, setSongs] = useState([]);
  const [loadingAlbums, setLoadingAlbums] = useState(true);
  const [loadingSongs, setLoadingSongs] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    musicApi
      .getAlbums()
      .then((res) => {
        if (!mounted) return;
        const data = res.data;
        setAlbums(Array.isArray(data?.albums) ? data.albums : []);
      })
      .catch(() => {
        if (mounted) setError("We couldn't load your albums right now.");
      })
      .finally(() => {
        if (mounted) setLoadingAlbums(false);
      });

    musicApi
      .getSongs()
      .then((res) => {
        if (!mounted) return;
        const data = res.data;
        const list = Array.isArray(data?.songs)
          ? data.songs
          : Array.isArray(data)
            ? data
            : [];
        setSongs(list);
      })
      .catch(() => {
        if (mounted) setError("We couldn't load your songs right now.");
      })
      .finally(() => {
        if (mounted) setLoadingSongs(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const greetingName =
    user?.userName ||
    user?.username ||
    user?.userEmail?.split("@")[0] ||
    "listener";

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const featured = albums.slice(0, 8);
  const recentSongs = songs.slice(0, 8);

  return (
    <section>
      {error && (
        <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="home-greeting">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-[#7ee2a8]">
          <Sparkles size={16} /> Made for you
        </p>
        <h1>{greeting}, {greetingName}</h1>
        <p>Pick up where you left off or discover something new.</p>
      </div>

      <div className="section-block">
        <div className="section-header">
          <div>
            <h2>Featured albums</h2>
            <p>Handpicked collections from your library</p>
          </div>
          <button className="section-link" onClick={() => navigate("/search")}>
            Show all <ArrowRight size={14} className="inline" />
          </button>
        </div>

        {loadingAlbums ? (
          <CardSkeletons />
        ) : featured.length ? (
          <div className="card-grid">
            {featured.map((album) => (
              <MediaCard
                key={album.albumId}
                album={album}
                image={album.imageUrl}
                title={album.albumName}
                subtitle={album.albumDescription || "Musify album"}
                accent={album.bgColour}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon"><Disc3 size={30} /></div>
            <h3>No albums yet</h3>
            <p>Albums added through the music studio will show up here.</p>
          </div>
        )}
      </div>

      <div className="section-block">
        <div className="section-header">
          <div>
            <h2>Recent tracks</h2>
            <p>Jump back into your favourite songs</p>
          </div>
          {songs.length > 0 && (
            <button
              className="section-link"
              onClick={() => playSong(songs[0], songs)}
            >
              Play all <ArrowRight size={14} className="inline" />
            </button>
          )}
        </div>

        {loadingSongs ? (
          <ListSkeletons />
        ) : recentSongs.length ? (
          <SongList songs={recentSongs} />
        ) : (
          <div className="empty-state">
            <div className="empty-icon"><Music2 size={30} /></div>
            <h3>Your queue is waiting</h3>
            <p>Add songs in the studio and they&apos;ll appear here instantly.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default DisplayHome;

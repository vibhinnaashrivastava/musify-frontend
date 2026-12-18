import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Disc3, Music2, X } from "lucide-react";

import { musicApi } from "../services/api";
import MediaCard from "../components/MediaCard";
import SongList from "../components/SongList";
import { CardSkeletons, ListSkeletons } from "../components/Loading";

const DisplaySearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryFromUrl = searchParams.get("search") || "";

  const [query, setQuery] = useState(queryFromUrl);
  const [albums, setAlbums] = useState([]);
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => setQuery(queryFromUrl), [queryFromUrl]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    Promise.all([musicApi.getAlbums(), musicApi.getSongs()])
      .then(([albumsRes, songsRes]) => {
        if (!mounted) return;
        const a = albumsRes.data;
        const s = songsRes.data;
        setAlbums(Array.isArray(a?.albums) ? a.albums : []);
        setSongs(Array.isArray(s?.songs) ? s.songs : Array.isArray(s) ? s : []);
      })
      .catch(() => {
        if (mounted) setError("Search is temporarily unavailable.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => { mounted = false; };
  }, []);

  const normalized = query.trim().toLowerCase();
  const filteredAlbums = useMemo(() => {
    if (!normalized) return albums;
    return albums.filter((a) =>
      [a.albumName, a.albumDescription]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(normalized))
    );
  }, [albums, normalized]);

  const filteredSongs = useMemo(() => {
    if (!normalized) return songs;
    return songs.filter((s) =>
      [s.songName, s.songAlbum, s.description]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(normalized))
    );
  }, [songs, normalized]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const value = query.trim();
    if (value) setSearchParams({ search: value });
    else setSearchParams({});
  };

  return (
    <section>
      <div className="home-greeting">
        <h1>Search</h1>
        <p>Find albums and songs from your library.</p>
      </div>

      <form onSubmit={handleSubmit} className="sidebar-search-form mt-6" style={{ maxWidth: 560, padding: "10px 16px" }}>
        <Search size={20} className="shrink-0 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What do you want to listen to?"
          className="sidebar-search-input text-base"
        />
        {query && (
          <button
            type="button"
            className="sidebar-icon-btn"
            onClick={() => {
              setQuery("");
              setSearchParams({});
            }}
            aria-label="Clear search"
          >
            <X size={18} />
          </button>
        )}
      </form>

      {error && (
        <div className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="section-block">
        <div className="section-header">
          <div>
            <h2>{normalized ? `Albums matching “${query.trim()}”` : "All albums"}</h2>
            <p>{filteredAlbums.length} result{filteredAlbums.length === 1 ? "" : "s"}</p>
          </div>
        </div>
        {loading ? (
          <CardSkeletons />
        ) : filteredAlbums.length ? (
          <div className="card-grid">
            {filteredAlbums.map((album) => (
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
            <h3>No albums found</h3>
            <p>Try a different keyword or browse all albums.</p>
          </div>
        )}
      </div>

      <div className="section-block">
        <div className="section-header">
          <div>
            <h2>{normalized ? `Songs matching “${query.trim()}”` : "All songs"}</h2>
            <p>{filteredSongs.length} result{filteredSongs.length === 1 ? "" : "s"}</p>
          </div>
        </div>
        {loading ? (
          <ListSkeletons />
        ) : filteredSongs.length ? (
          <SongList songs={filteredSongs} />
        ) : (
          <div className="empty-state">
            <div className="empty-icon"><Music2 size={30} /></div>
            <h3>No songs found</h3>
            <p>Try a different keyword or explore the full library.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default DisplaySearch;

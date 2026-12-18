import React, { useEffect, useState } from "react";
import { Disc3 } from "lucide-react";
import { musicApi } from "../services/api";
import MediaCard from "../components/MediaCard";
import { CardSkeletons } from "../components/Loading";

const DisplayAlbums = () => {
  const [albums, setAlbums] = useState([]);
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    Promise.all([musicApi.getAlbums(), musicApi.getSongs()])
      .then(([a, s]) => {
        if (!mounted) return;
        setAlbums(Array.isArray(a.data?.albums) ? a.data.albums : []);
        const data = s.data;
        setSongs(Array.isArray(data?.songs) ? data.songs : Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (mounted) setError("Couldn't load albums right now.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, []);

  const songsForAlbum = (album) => {
    const albumName = String(album.albumName || "").toLowerCase().trim();
    if (!albumName) return [];
    return songs.filter((song) => {
      const name = String(song.songAlbum || "").toLowerCase().trim();
      return name === albumName || name.includes(albumName) || albumName.includes(name);
    });
  };

  return (
    <section>
      <div className="home-greeting">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-[#7ee2a8]">
          <Disc3 size={16} /> Your library
        </p>
        <h1>Albums</h1>
        <p>Collections from your library, ready to play.</p>
      </div>

      <div className="section-header mt-6">
        <div>
          <h2>All albums</h2>
          <p>{albums.length} {albums.length === 1 ? "album" : "albums"}</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <CardSkeletons />
      ) : albums.length ? (
        <div className="card-grid">
          {albums.map((album) => {
            const albumSongs = songsForAlbum(album);
            return (
              <MediaCard
                key={album.albumId}
                album={album}
                image={album.imageUrl}
                title={album.albumName}
                subtitle={album.albumDescription || `${albumSongs.length} tracks`}
                accent={album.bgColour}
                songs={albumSongs}
              />
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon"><Disc3 size={30} /></div>
          <h3>No albums in the library</h3>
          <p>Upload albums from the music studio to see them here.</p>
        </div>
      )}
    </section>
  );
};

export default DisplayAlbums;

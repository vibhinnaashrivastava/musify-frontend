import React, { useEffect, useState } from "react";
import { Music2, ArrowUpDown, ListMusic } from "lucide-react";
import { musicApi } from "../services/api";
import SongList from "../components/SongList";
import { ListSkeletons } from "../components/Loading";

const DisplaySongs = () => {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sort, setSort] = useState("default");

  useEffect(() => {
    let mounted = true;
    musicApi
      .getSongs()
      .then((res) => {
        if (!mounted) return;
        const data = res.data;
        setSongs(
          Array.isArray(data?.songs) ? data.songs : Array.isArray(data) ? data : []
        );
      })
      .catch(() => {
        if (mounted) setError("Couldn't load songs right now.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, []);

  const visible = [...songs].sort((a, b) => {
    if (sort === "name") return String(a.songName || "").localeCompare(String(b.songName || ""));
    if (sort === "album") return String(a.songAlbum || "").localeCompare(String(b.songAlbum || ""));
    return 0;
  });

  return (
    <section>
      <div className="home-greeting">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-[#7ee2a8]">
          <ListMusic size={16} /> Your library
        </p>
        <h1>Songs</h1>
        <p>Every track in your Musify library. Tap the heart to add it to Liked Songs.</p>
      </div>

      <div className="section-header mt-6">
        <div>
          <h2>All tracks</h2>
          <p>{visible.length} {visible.length === 1 ? "song" : "songs"}</p>
        </div>
        <button
          className="section-link flex items-center gap-2"
          onClick={() => setSort(sort === "name" ? "default" : "name")}
        >
          <ArrowUpDown size={15} />
          Sort by {sort === "name" ? "default" : "name"}
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <ListSkeletons count={7} />
      ) : visible.length ? (
        <SongList songs={visible} />
      ) : (
        <div className="empty-state">
          <div className="empty-icon"><Music2 size={30} /></div>
          <h3>No songs in the library</h3>
          <p>Upload songs from the music studio to see them here.</p>
        </div>
      )}
    </section>
  );
};

export default DisplaySongs;

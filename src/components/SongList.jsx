import React from "react";
import {
  Play,
  Pause,
  Music2,
  Clock3,
} from "lucide-react";
import { usePlayer } from "../context/PlayerContext";
import { formatDuration } from "../utils/format";
import SongReactionButtons from "./SongReactionButtons";

const SongList = ({ songs = [], showHeader = true, showAlbum = true }) => {
  const { playSong, currentSong, isPlaying, togglePlay, queue } = usePlayer();

  if (!songs.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <Music2 size={30} />
        </div>
        <h3>No tracks here yet</h3>
        <p>Songs will appear here once they are added to the library.</p>
      </div>
    );
  }

  return (
    <div className="song-list">
      {showHeader && (
        <div className="song-list-header">
          <span>#</span>
          <span>Title</span>
          {showAlbum && <span>Album</span>}
          <span className="text-center">♥ / 👎</span>
          <span className="text-right"><Clock3 size={14} className="inline" /></span>
        </div>
      )}

      {songs.map((song, index) => {
        const isActive = currentSong?.songId === song.songId;
        const isThisPlaying = isActive && isPlaying;
        const inQueue = queue.some((s) => s.songId === song.songId);

        const handleClick = () => {
          if (isActive) {
            togglePlay();
          } else {
            playSong(song, songs);
          }
        };

        return (
          <div
            key={song.songId || `${song.songName}-${index}`}
            className={`song-row ${isActive ? "active" : ""}`}
            onClick={handleClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleClick();
              }
            }}
          >
            <div className="song-index">
              <span className="song-index-num">{index + 1}</span>
              <span className="song-index-play">
                {isThisPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
              </span>
            </div>

            <div className="song-main">
              {song.image ? (
                <img className="song-thumb" src={song.image} alt={song.songName} />
              ) : (
                <div className="song-thumb-fallback">
                  <Music2 size={20} />
                </div>
              )}
              <div className="min-w-0">
                <p className="song-title">{song.songName || "Untitled track"}</p>
                <p className="song-artist">
                  {song.description || song.songAlbum || "Musify"}
                  {inQueue && !isActive ? " • In queue" : ""}
                </p>
              </div>
            </div>

            {showAlbum && <p className="song-album-col">{song.songAlbum || "—"}</p>}
            <div className="song-favorite-cell">
              <SongReactionButtons song={song} />
            </div>
            <p className="song-duration">{formatDuration(song.duration)}</p>
          </div>
        );
      })}
    </div>
  );
};

export default SongList;

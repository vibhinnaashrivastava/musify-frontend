import React from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Volume2,
  Volume1,
  VolumeX,
  Music2,
} from "lucide-react";
import { usePlayer } from "../context/PlayerContext";

const formatTime = (sec) => {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};

const Player = () => {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    shuffle,
    repeat,
    togglePlay,
    playNext,
    playPrev,
    seek,
    setVolume,
    toggleShuffle,
    toggleRepeat,
  } = usePlayer();

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <footer className="player-bar">
      {/* Left: track info */}
      <div className="player-track">
        <div className="player-cover">
          {currentSong?.image ? (
            <img src={currentSong.image} alt={currentSong.songName || "cover"} />
          ) : (
            <div className="player-cover-fallback">
              <Music2 size={22} />
            </div>
          )}
        </div>
        <div className="player-meta">
          <p className="player-title">
            {currentSong?.songName || "Nothing playing"}
          </p>
          <p className="player-artist">
            {currentSong
              ? currentSong.songAlbum || currentSong.description || "Musify"
              : "Pick a song to start listening"}
          </p>
        </div>
      </div>

      {/* Center: controls */}
      <div className="player-controls">
        <div className="player-buttons">
          <button
            className={`player-icon-btn ${shuffle ? "active" : ""}`}
            onClick={toggleShuffle}
            aria-label="Shuffle"
            title="Shuffle"
          >
            <Shuffle size={18} />
          </button>
          <button
            className="player-icon-btn"
            onClick={playPrev}
            aria-label="Previous"
            disabled={!currentSong}
          >
            <SkipBack size={20} fill="currentColor" />
          </button>
          <button
            className="player-play-btn"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
            disabled={!currentSong}
          >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
          </button>
          <button
            className="player-icon-btn"
            onClick={playNext}
            aria-label="Next"
            disabled={!currentSong}
          >
            <SkipForward size={20} fill="currentColor" />
          </button>
          <button
            className={`player-icon-btn ${repeat ? "active" : ""}`}
            onClick={toggleRepeat}
            aria-label="Repeat"
            title="Repeat"
          >
            <Repeat size={18} />
          </button>
        </div>

        <div className="player-progress-row">
          <span className="player-time">{formatTime(currentTime)}</span>
          <div className="player-progress">
            <div className="player-progress-fill" style={{ width: `${progress}%` }} />
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(currentTime, duration || 0)}
              onChange={(e) => seek(Number(e.target.value))}
              className="player-range"
              aria-label="Seek"
              disabled={!currentSong}
            />
          </div>
          <span className="player-time">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right: volume */}
      <div className="player-volume">
        <button
          className="player-icon-btn"
          onClick={() => setVolume(volume === 0 ? 0.7 : 0)}
          aria-label="Mute"
        >
          <VolumeIcon size={18} />
        </button>
        <div className="player-volume-track">
          <div
            className="player-volume-fill"
            style={{ width: `${volume * 100}%` }}
          />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="player-range"
            aria-label="Volume"
          />
        </div>
      </div>
    </footer>
  );
};

export default Player;

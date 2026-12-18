import React from "react";
import { useNavigate } from "react-router-dom";
import { Play, Pause, Music2 } from "lucide-react";
import { usePlayer } from "../context/PlayerContext";

const MediaCard = ({ album, image, title, subtitle, onClick, songs, accent }) => {
  const navigate = useNavigate();
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayer();

  const isCurrentAlbum =
    currentSong && songs?.some((s) => s.songId === currentSong.songId);

  const handleCardClick = () => {
    if (onClick) onClick();
    else if (album?.albumId) navigate(`/album/${album.albumId}`);
  };

  const handlePlay = (event) => {
    event.stopPropagation();
    const list = songs || (album ? [album] : []);
    if (!list.length) return;
    if (isCurrentAlbum) {
      togglePlay();
    } else {
      playSong(list[0], list);
    }
  };

  return (
    <article
      className={`media-card ${isCurrentAlbum ? "playing" : ""}`}
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleCardClick();
        }
      }}
    >
      <div
        className="media-card-image-wrap"
        style={accent ? { background: accent } : undefined}
      >
        {image ? (
          <img className="media-card-image" src={image} alt={title || "cover"} />
        ) : (
          <div className="media-card-image-fallback">
            <Music2 size={44} />
          </div>
        )}
        <button className="media-card-play" onClick={handlePlay} aria-label={isCurrentAlbum && isPlaying ? "Pause" : "Play"}>
          {isCurrentAlbum && isPlaying ? (
            <Pause size={22} fill="currentColor" />
          ) : (
            <Play size={22} fill="currentColor" className="ml-0.5" />
          )}
        </button>
      </div>
      <div className="media-card-body">
        <p className="media-card-title">{title || "Untitled"}</p>
        <p className="media-card-sub">{subtitle || "Musify collection"}</p>
      </div>
    </article>
  );
};

export default MediaCard;

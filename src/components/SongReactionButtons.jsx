import React from "react";
import toast from "react-hot-toast";
import { Heart, ThumbsDown } from "lucide-react";
import { useFavorites } from "../context/FavoritesContext";

const SongReactionButtons = ({ song, size = 18, variant = "row" }) => {
  const {
    isFavoriteSong,
    isDislikedSong,
    toggleSong,
    toggleDislikeSong,
  } = useFavorites();

  const liked = isFavoriteSong(song);
  const disliked = isDislikedSong(song);

  const handleLike = () => {
    toggleSong(song);
    toast.success(
      liked ? "Removed from Liked Songs" : "Added to Liked Songs"
    );
  };

  const handleDislike = () => {
    toggleDislikeSong(song);
    toast(
      disliked
        ? "Removed from Disliked Songs"
        : "Added to Disliked Songs"
    );
  };

  return (
    <div className={`song-reactions ${variant}`} onClick={(event) => event.stopPropagation()}>
      <button
        type="button"
        className={`reaction-btn like-btn ${liked ? "active" : ""}`}
        onClick={handleLike}
        aria-label={liked ? "Unlike song" : "Like song"}
        title={liked ? "Unlike song" : "Like song"}
      >
        <Heart size={size} fill={liked ? "currentColor" : "none"} />
      </button>

      <button
        type="button"
        className={`reaction-btn dislike-btn ${disliked ? "active" : ""}`}
        onClick={handleDislike}
        aria-label={disliked ? "Remove dislike" : "Dislike song"}
        title={disliked ? "Remove dislike" : "Dislike song"}
      >
        <ThumbsDown size={size} fill={disliked ? "currentColor" : "none"} />
      </button>
    </div>
  );
};

export default SongReactionButtons;

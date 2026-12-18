import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";

const PlayerContext = createContext(null);

export const PlayerProvider = ({ children }) => {
  const audioRef = useRef(new Audio());
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(() => {
    const v = Number(localStorage.getItem("musify_volume"));
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.8;
  });
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false); // repeat current track
  const [playCounts, setPlayCounts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("musify_play_counts") || "{}");
    } catch {
      return {};
    }
  });

  const currentSong = currentIndex >= 0 ? queue[currentIndex] : null;

  const recordPlay = useCallback((song) => {
    if (!song) return;
    const id = song.songId || song.audio || song.songName;
    if (!id) return;
    setPlayCounts((prev) => {
      const next = { ...prev, [id]: (prev[id] || 0) + 1 };
      localStorage.setItem("musify_play_counts", JSON.stringify(next));
      return next;
    });
  }, []);

  // sync volume
  useEffect(() => {
    audioRef.current.volume = volume;
    localStorage.setItem("musify_volume", String(volume));
  }, [volume]);

  // attach audio listeners
  useEffect(() => {
    const audio = audioRef.current;

    const onTime = () => setCurrentTime(audio.currentTime || 0);
    const onMeta = () => setDuration(audio.duration || 0);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onError = () => setIsPlaying(false);
    const onEnded = () => {
      // handled via ref to latest handler
      handleEndedRef.current();
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("durationchange", onMeta);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("durationchange", onMeta);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      audio.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playIndex = useCallback((index, list) => {
    const targetList = list || queue;
    const song = targetList[index];
    if (!song || !song.audio) return;
    const audio = audioRef.current;
    // if same song, just play
    if (currentIndex === index && list === undefined && audio.src === song.audio) {
      audio.play().catch(() => {});
      return;
    }
    setQueue(targetList);
    setCurrentIndex(index);
    setCurrentTime(0);
    setDuration(0);
    audio.src = song.audio;
    audio.load();
    recordPlay(song);
    const p = audio.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  }, [queue, currentIndex, recordPlay]);

  const playSong = useCallback((song, list) => {
    if (!song) return;
    const base = Array.isArray(list) && list.length > 0 ? list : [song];
    const idx = base.findIndex((s) => s.songId === song.songId);
    playIndex(idx >= 0 ? idx : 0, base);
  }, [playIndex]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!currentSong) return;
    if (audio.paused) {
      const p = audio.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } else {
      audio.pause();
    }
  }, [currentSong]);

  const playNext = useCallback(() => {
    if (queue.length === 0) return;
    if (shuffle && queue.length > 1) {
      let next = currentIndex;
      let tries = 0;
      while (next === currentIndex && tries < 10) {
        next = Math.floor(Math.random() * queue.length);
        tries++;
      }
      playIndex(next);
      return;
    }
    const next = currentIndex + 1;
    if (next < queue.length) {
      playIndex(next);
    } else {
      // end of queue
      const audio = audioRef.current;
      audio.pause();
      audio.currentTime = 0;
      setIsPlaying(false);
    }
  }, [queue, currentIndex, shuffle, playIndex]);

  const playPrev = useCallback(() => {
    if (queue.length === 0) return;
    const audio = audioRef.current;
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    const prev = currentIndex - 1;
    if (prev >= 0) {
      playIndex(prev);
    } else {
      audio.currentTime = 0;
    }
  }, [queue, currentIndex, playIndex]);

  const handleEndedRef = useRef(() => {});
  useEffect(() => {
    handleEndedRef.current = () => {
      if (repeat) {
        const audio = audioRef.current;
        audio.currentTime = 0;
        const p = audio.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
        return;
      }
      playNext();
    };
  }, [repeat, playNext]);

  const seek = useCallback((time) => {
    const audio = audioRef.current;
    if (!Number.isFinite(time)) return;
    audio.currentTime = time;
    setCurrentTime(time);
  }, []);

  const toggleShuffle = () => setShuffle((s) => !s);
  const toggleRepeat = () => setRepeat((r) => !r);

  const value = useMemo(
    () => ({
      audioRef,
      queue,
      currentSong,
      currentIndex,
      isPlaying,
      currentTime,
      duration,
      volume,
      shuffle,
      repeat,
      playCounts,
      playSong,
      playIndex,
      togglePlay,
      playNext,
      playPrev,
      seek,
      setVolume,
      toggleShuffle,
      toggleRepeat,
    }),
    [queue, currentSong, currentIndex, isPlaying, currentTime, duration, volume, shuffle, repeat, playCounts, playSong, playIndex, togglePlay, playNext, playPrev, seek]
  );

  return (
    <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
  );
};

export const usePlayer = () => {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
};

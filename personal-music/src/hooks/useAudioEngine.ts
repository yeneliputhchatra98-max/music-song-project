"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RepeatMode, Song } from "@/types/music";

const VOLUME_STORAGE_KEY = "pmusic_volume_v1";

interface UseAudioEngineOptions {
  songs?: Song[];
  onSongPlay?: (song: Song) => void;
}

export interface AudioEngineState {
  currentSong: Song | null;
  queue: Song[];
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  audioError: string | null;
}

export interface AudioEngineActions {
  playSong: (song: Song, newQueue?: Song[]) => void;
  playQueue: (
    songs: Song[],
    startIndex?: number,
    shuffleStart?: boolean
  ) => void;
  togglePlay: () => void;
  playNext: () => void;
  playPrevious: () => void;
  seek: (timeInSeconds: number) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  removeSongFromQueue: (songId: string) => void;
  getAnalyser: () => AnalyserNode | null;
}

export function useAudioEngine(
  options: UseAudioEngineOptions = {}
): AudioEngineState & AudioEngineActions {
  const { songs = [], onSongPlay } = options;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const mediaSourceConnectedRef = useRef(false);
  const volumeStateRef = useRef(0.8);
  const isMutedRef = useRef(false);
  const onSongPlayRef = useRef(onSongPlay);
  const hasUserInteractedRef = useRef(false);

  const [queue, setQueue] = useState<Song[]>(songs);
  const [currentSong, setCurrentSong] = useState<Song | null>(songs[0] ?? null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(songs[0]?.duration ?? 0);
  const [volume, setVolumeState] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");
  const [audioError, setAudioError] = useState<string | null>(null);

  const queueRef = useRef<Song[]>(queue);
  const currentSongRef = useRef<Song | null>(currentSong);
  const isShuffleRef = useRef(isShuffle);
  const repeatModeRef = useRef(repeatMode);
  const lastVolumeRef = useRef(0.8);

  useEffect(() => {
    onSongPlayRef.current = onSongPlay;
  }, [onSongPlay]);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    currentSongRef.current = currentSong;
  }, [currentSong]);

  useEffect(() => {
    isShuffleRef.current = isShuffle;
  }, [isShuffle]);

  useEffect(() => {
    repeatModeRef.current = repeatMode;
  }, [repeatMode]);

  // Sync queue & initial song when live catalog loads or song metadata changes
  useEffect(() => {
    const active = currentSongRef.current;

    // If user already interacted, still keep currentSong metadata (title/artist/cover/category) fresh after edit
    if (hasUserInteractedRef.current && active) {
      const updated = songs.find((s) => s.id === active.id);
      if (
        updated &&
        (updated.title !== active.title ||
          updated.artist !== active.artist ||
          updated.cover !== active.cover ||
          updated.category !== active.category)
      ) {
        const rafId = window.requestAnimationFrame(() => {
          currentSongRef.current = updated;
          setCurrentSong(updated);
          setQueue((prev) =>
            prev.map((s) => (s.id === updated.id ? updated : s))
          );
        });
        return () => window.cancelAnimationFrame(rafId);
      }
      return;
    }

    const first = songs[0] ?? null;
    if (
      currentSongRef.current?.id === first?.id &&
      currentSongRef.current?.audioUrl === first?.audioUrl &&
      currentSongRef.current?.title === first?.title &&
      currentSongRef.current?.artist === first?.artist &&
      currentSongRef.current?.cover === first?.cover
    ) {
      return;
    }

    const rafId = window.requestAnimationFrame(() => {
      queueRef.current = songs;
      currentSongRef.current = first;
      setQueue(songs);
      setCurrentSong(first);
      setDuration(first?.duration ?? 0);
      const audio = audioRef.current;
      if (audio && audio.paused) {
        audio.src = first?.audioUrl ?? "";
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [songs]);

  const applyOutputGain = useCallback((vol: number, muted: boolean) => {
    const clamped = Math.max(0, Math.min(1, vol));
    volumeStateRef.current = clamped;
    isMutedRef.current = muted;
    const effective = muted ? 0 : clamped;

    const gainNode = gainNodeRef.current;
    const audio = audioRef.current;
    if (mediaSourceConnectedRef.current && gainNode) {
      gainNode.gain.value = effective;
      if (audio) {
        audio.volume = 1;
        audio.muted = effective === 0;
      }
    } else if (audio) {
      audio.volume = clamped;
      audio.muted = effective === 0;
    }
  }, []);

  const ensureAudioAnalyser = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || typeof window === "undefined") return;

    try {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.2;
        const gainNode = ctx.createGain();
        gainNode.gain.value = isMutedRef.current ? 0 : volumeStateRef.current;
        audioCtxRef.current = ctx;
        analyserRef.current = analyser;
        gainNodeRef.current = gainNode;
      }

      const ctx = audioCtxRef.current;
      const analyser = analyserRef.current;
      const gainNode = gainNodeRef.current;
      if (!ctx || !analyser || !gainNode) return;

      if (!mediaSourceConnectedRef.current) {
        const source = ctx.createMediaElementSource(audio);
        source.connect(analyser);
        analyser.connect(gainNode);
        gainNode.connect(ctx.destination);
        mediaSourceConnectedRef.current = true;
        audio.volume = 1;
        gainNode.gain.value = isMutedRef.current ? 0 : volumeStateRef.current;
      }

      if (ctx.state === "suspended") {
        void ctx.resume();
      }
    } catch {
      // Gracefully fall back if Web Audio API is unavailable
    }
  }, []);

  const getAnalyser = useCallback(() => analyserRef.current, []);

  const loadAndPlay = useCallback((song: Song, shouldAutoPlay: boolean) => {
    if (shouldAutoPlay) {
      hasUserInteractedRef.current = true;
    }
    const audio = audioRef.current;
    currentSongRef.current = song;
    setCurrentSong(song);
    setCurrentTime(0);
    setDuration(song.duration);
    setAudioError(null);

    if (!audio) return;

    const targetUrl = new URL(song.audioUrl, window.location.origin).href;
    if (audio.src !== targetUrl) {
      audio.src = song.audioUrl;
      audio.load();
    } else {
      audio.currentTime = 0;
    }

    if (shouldAutoPlay) {
      ensureAudioAnalyser();
      setIsLoading(true);
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsLoading(false);
          onSongPlayRef.current?.(song);
        })
        .catch((err) => {
          if (err?.name === "AbortError") return;
          setIsPlaying(false);
          setIsLoading(false);
          setAudioError("Tap Play to start audio playback.");
        });
    }
  }, [ensureAudioAnalyser]);

  const getNextSong = useCallback((autoEnded: boolean): Song | null => {
    const activeQueue = queueRef.current;
    const activeSong = currentSongRef.current;
    if (activeQueue.length === 0) return null;
    if (!activeSong) return activeQueue[0];

    if (autoEnded && repeatModeRef.current === "one") {
      return activeSong;
    }

    const currentIdx = activeQueue.findIndex((s) => s.id === activeSong.id);

    if (isShuffleRef.current && activeQueue.length > 1) {
      let randIdx = currentIdx;
      while (randIdx === currentIdx) {
        randIdx = Math.floor(Math.random() * activeQueue.length);
      }
      return activeQueue[randIdx];
    }

    const nextIdx = currentIdx + 1;
    if (nextIdx < activeQueue.length) {
      return activeQueue[nextIdx];
    }

    if (autoEnded && repeatModeRef.current === "off") {
      return null;
    }
    return activeQueue[0];
  }, []);

  // Initialize HTML5 Audio element once on client
  useEffect(() => {
    const audio = new Audio();
    audio.crossOrigin = "anonymous";
    audio.preload = "metadata";
    audio.setAttribute("playsinline", "true");
    audio.setAttribute("webkit-playsinline", "true");
    audio.volume = 0.8;
    if (currentSongRef.current?.audioUrl) {
      audio.src = currentSongRef.current.audioUrl;
    }
    audioRef.current = audio;

    const restoreVolume = () => {
      try {
        const saved = localStorage.getItem(VOLUME_STORAGE_KEY);
        if (saved !== null) {
          const parsed = Number(saved);
          if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
            applyOutputGain(parsed, parsed === 0);
            lastVolumeRef.current = parsed > 0 ? parsed : 0.8;
            setVolumeState(parsed);
            setIsMuted(parsed === 0);
          }
        }
      } catch {
        // Ignore storage errors
      }
    };
    const rafId = window.requestAnimationFrame(restoreVolume);

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };

    const handleCanPlay = () => {
      setIsLoading(false);
    };

    const handleWaiting = () => {
      setIsLoading(true);
    };

    const handlePlay = () => {
      setIsPlaying(true);
      setAudioError(null);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handleError = () => {
      if (!currentSongRef.current) return;
      setIsPlaying(false);
      setIsLoading(false);
      setAudioError("Could not load audio file.");
    };

    const handleEnded = () => {
      const next = getNextSong(true);
      if (!next) {
        setIsPlaying(false);
        setCurrentTime(0);
        return;
      }
      if (currentSongRef.current && next.id === currentSongRef.current.id) {
        audio.currentTime = 0;
        audio.play().catch(() => setIsPlaying(false));
      } else {
        loadAndPlay(next, true);
      }
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("waiting", handleWaiting);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("error", handleError);
    audio.addEventListener("ended", handleEnded);

    return () => {
      window.cancelAnimationFrame(rafId);
      audio.pause();
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("waiting", handleWaiting);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("error", handleError);
      audio.removeEventListener("ended", handleEnded);
      audioRef.current = null;
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
        analyserRef.current = null;
        gainNodeRef.current = null;
        mediaSourceConnectedRef.current = false;
      }
    };
  }, [applyOutputGain, getNextSong, loadAndPlay]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    const active = currentSongRef.current;
    if (!audio || !active) return;
    hasUserInteractedRef.current = true;

    if (!audio.paused) {
      audio.pause();
      return;
    }

    ensureAudioAnalyser();

    if (!audio.src) {
      audio.src = active.audioUrl;
    }

    setIsLoading(true);
    audio
      .play()
      .then(() => {
        setIsPlaying(true);
        setIsLoading(false);
        setAudioError(null);
        onSongPlayRef.current?.(active);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setIsPlaying(false);
        setIsLoading(false);
        setAudioError("Unable to start audio playback.");
      });
  }, [ensureAudioAnalyser]);

  const playSong = useCallback(
    (song: Song, newQueue?: Song[]) => {
      if (newQueue && newQueue.length > 0) {
        queueRef.current = newQueue;
        setQueue(newQueue);
      }

      if (currentSongRef.current && song.id === currentSongRef.current.id) {
        togglePlay();
        return;
      }

      loadAndPlay(song, true);
    },
    [loadAndPlay, togglePlay]
  );

  const playQueue = useCallback(
    (songsToPlay: Song[], startIndex = 0, shuffleStart = false) => {
      if (songsToPlay.length === 0) return;
      queueRef.current = songsToPlay;
      setQueue(songsToPlay);
      if (shuffleStart) {
        isShuffleRef.current = true;
        setIsShuffle(true);
        const randomIdx = Math.floor(Math.random() * songsToPlay.length);
        loadAndPlay(songsToPlay[randomIdx], true);
      } else {
        const clampedIdx = Math.max(
          0,
          Math.min(startIndex, songsToPlay.length - 1)
        );
        loadAndPlay(songsToPlay[clampedIdx], true);
      }
    },
    [loadAndPlay]
  );

  const playNext = useCallback(() => {
    const next = getNextSong(false);
    if (!next) return;
    loadAndPlay(next, true);
  }, [getNextSong, loadAndPlay]);

  const playPrevious = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }

    const activeQueue = queueRef.current;
    const active = currentSongRef.current;
    if (activeQueue.length === 0 || !active) return;

    const currentIdx = activeQueue.findIndex((s) => s.id === active.id);
    const prevIdx =
      currentIdx <= 0 ? activeQueue.length - 1 : currentIdx - 1;
    loadAndPlay(activeQueue[prevIdx], true);
  }, [loadAndPlay]);

  const seek = useCallback((timeInSeconds: number) => {
    const audio = audioRef.current;
    const active = currentSongRef.current;
    if (!audio || !active) return;
    const maxDur =
      Number.isFinite(audio.duration) && audio.duration > 0
        ? audio.duration
        : active.duration;
    const clamped = Math.max(0, Math.min(timeInSeconds, maxDur));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  const setVolume = useCallback(
    (value: number) => {
      const clamped = Math.max(0, Math.min(1, value));
      applyOutputGain(clamped, clamped === 0);
      setVolumeState(clamped);
      setIsMuted(clamped === 0);
      if (clamped > 0) {
        lastVolumeRef.current = clamped;
      }
      try {
        localStorage.setItem(VOLUME_STORAGE_KEY, String(clamped));
      } catch {
        // Ignore storage errors
      }
    },
    [applyOutputGain]
  );

  const toggleMute = useCallback(() => {
    if (isMuted || volume === 0) {
      const restored = lastVolumeRef.current > 0 ? lastVolumeRef.current : 0.8;
      applyOutputGain(restored, false);
      setVolumeState(restored);
      setIsMuted(false);
    } else {
      lastVolumeRef.current = volume;
      applyOutputGain(volume, true);
      setIsMuted(true);
    }
  }, [applyOutputGain, isMuted, volume]);

  const toggleShuffle = useCallback(() => {
    setIsShuffle((prev) => !prev);
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      if (prev === "off") return "all";
      if (prev === "all") return "one";
      return "off";
    });
  }, []);

  const removeSongFromQueue = useCallback((songId: string) => {
    const nextQueue = queueRef.current.filter((s) => s.id !== songId);
    queueRef.current = nextQueue;
    setQueue(nextQueue);

    if (currentSongRef.current?.id === songId) {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
      }
      const fallback = nextQueue[0] ?? null;
      currentSongRef.current = fallback;
      setCurrentSong(fallback);
      setIsPlaying(false);
      setIsLoading(false);
      setCurrentTime(0);
      setDuration(fallback?.duration ?? 0);
      setAudioError(null);
      if (audio && fallback) {
        audio.src = fallback.audioUrl;
      }
    }
  }, []);

  // Media Session API for lock-screen / background playback controls
  useEffect(() => {
    if (
      !currentSong ||
      typeof navigator === "undefined" ||
      !("mediaSession" in navigator)
    ) {
      return;
    }

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentSong.title,
        artist: currentSong.artist,
        album: currentSong.album,
        artwork: currentSong.cover
          ? [
              {
                src: currentSong.cover,
                sizes: "512x512",
              },
            ]
          : [],
      });

      navigator.mediaSession.setActionHandler("play", () => {
        if (audioRef.current?.paused) togglePlay();
      });
      navigator.mediaSession.setActionHandler("pause", () => {
        if (audioRef.current && !audioRef.current.paused) togglePlay();
      });
      navigator.mediaSession.setActionHandler("previoustrack", () =>
        playPrevious()
      );
      navigator.mediaSession.setActionHandler("nexttrack", () => playNext());
      navigator.mediaSession.setActionHandler("seekto", (details) => {
        if (typeof details.seekTime === "number") {
          seek(details.seekTime);
        }
      });
    } catch {
      // Ignore unsupported mediaSession browsers
    }
  }, [currentSong, playNext, playPrevious, seek, togglePlay]);

  // Global keyboard shortcut: Space to toggle Play/Pause when not typing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space" || !currentSongRef.current) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.tagName === "BUTTON" ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      togglePlay();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [togglePlay]);

  return {
    currentSong,
    queue,
    isPlaying,
    isLoading,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    repeatMode,
    audioError,
    playSong,
    playQueue,
    togglePlay,
    playNext,
    playPrevious,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    removeSongFromQueue,
    getAnalyser,
  };
}

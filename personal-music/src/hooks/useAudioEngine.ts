"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RepeatMode, Song } from "@/types/music";

const VOLUME_STORAGE_KEY = "pmusic_volume_v1";
const POSITION_STATE_SYNC_INTERVAL_MS = 1000;
const DEFAULT_VOLUME_STEP = 0.1;

function roundVolume(value: number): number {
  return Math.round(Math.max(0, Math.min(1, value)) * 100) / 100;
}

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
  supportsSoftwareVolume: boolean;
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
  increaseVolume: (step?: number) => void;
  decreaseVolume: (step?: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  removeSongFromQueue: (songId: string) => void;
  getAnalyser: () => AnalyserNode | null;
}

function detectSoftwareVolumeSupport(audio: HTMLAudioElement): boolean {
  if (typeof window !== "undefined") {
    const hasWebAudio = Boolean(
      window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
    );
    if (hasWebAudio) return true;
  }
  const previousVolume = audio.volume;
  const probeVolume = previousVolume > 0.5 ? 0.25 : 0.75;
  try {
    audio.volume = probeVolume;
    const isWritable = Math.abs(audio.volume - probeVolume) < 0.05;
    audio.volume = previousVolume;
    return isWritable;
  } catch {
    return false;
  }
}

function enableIOSPlaybackAudioSession(): void {
  if (typeof navigator === "undefined" || !("audioSession" in navigator)) {
    return;
  }
  try {
    const audioSession = (
      navigator as unknown as { audioSession?: { type: string } }
    ).audioSession;
    if (audioSession && audioSession.type !== "playback") {
      audioSession.type = "playback";
    }
  } catch {
    // Ignore unsupported audioSession API
  }
}

function inferImageMimeType(url: string): string | undefined {
  const clean = url.split("?")[0]?.toLowerCase() ?? "";
  if (clean.endsWith(".jpg") || clean.endsWith(".jpeg")) return "image/jpeg";
  if (clean.endsWith(".png")) return "image/png";
  if (clean.endsWith(".webp")) return "image/webp";
  if (clean.endsWith(".gif")) return "image/gif";
  if (clean.endsWith(".svg")) return "image/svg+xml";
  return undefined;
}

function buildMediaArtwork(coverUrl?: string): MediaImage[] {
  if (typeof window === "undefined") return [];

  const isSvgFallback =
    !coverUrl || coverUrl.split("?")[0]?.toLowerCase().endsWith(".svg");
  const effectiveCover = isSvgFallback ? "/icon-512.png" : coverUrl;

  let absoluteSrc: string;
  try {
    absoluteSrc = new URL(effectiveCover, window.location.origin).href;
  } catch {
    return [];
  }

  const type = inferImageMimeType(absoluteSrc);
  const sizes = ["96x96", "192x192", "256x256", "512x512"];
  return sizes.map((size) => ({
    src: absoluteSrc,
    sizes: size,
    ...(type ? { type } : {}),
  }));
}

function setSafeMediaActionHandler(
  action: MediaSessionAction,
  handler: MediaSessionActionHandler | null
): void {
  if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
    return;
  }
  try {
    navigator.mediaSession.setActionHandler(action, handler);
  } catch {
    // Some browsers do not support every MediaSessionAction
  }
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
  const supportsSoftwareVolumeRef = useRef(true);
  const isApplyingVolumeRef = useRef(false);
  const onSongPlayRef = useRef(onSongPlay);
  const hasUserInteractedRef = useRef(false);
  const lastPositionSyncAtRef = useRef(0);
  const playRequestIdRef = useRef(0);

  const [queue, setQueue] = useState<Song[]>(songs);
  const [currentSong, setCurrentSong] = useState<Song | null>(songs[0] ?? null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(songs[0]?.duration ?? 0);
  const [volume, setVolumeState] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [supportsSoftwareVolume, setSupportsSoftwareVolume] = useState(true);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");
  const [audioError, setAudioError] = useState<string | null>(null);

  const queueRef = useRef<Song[]>(queue);
  const allSongsRef = useRef<Song[]>(songs);
  const currentSongRef = useRef<Song | null>(currentSong);
  const isShuffleRef = useRef(isShuffle);
  const repeatModeRef = useRef(repeatMode);
  const lastVolumeRef = useRef(0.8);
  const pendingCanPlayCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    allSongsRef.current = songs;
  }, [songs]);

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

  const syncMediaSessionPlaybackState = useCallback(
    (state: MediaSessionPlaybackState) => {
      if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
        return;
      }
      try {
        navigator.mediaSession.playbackState = state;
      } catch {
        // Ignore unsupported playbackState updates
      }
    },
    []
  );

  const syncMediaSessionPositionState = useCallback(
    (force = false) => {
      if (
        typeof navigator === "undefined" ||
        !("mediaSession" in navigator) ||
        typeof navigator.mediaSession.setPositionState !== "function"
      ) {
        return;
      }

      const now = Date.now();
      if (
        !force &&
        now - lastPositionSyncAtRef.current < POSITION_STATE_SYNC_INTERVAL_MS
      ) {
        return;
      }

      const audio = audioRef.current;
      const active = currentSongRef.current;
      if (!audio || !active) return;

      const resolvedDuration =
        Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : active.duration;

      if (!Number.isFinite(resolvedDuration) || resolvedDuration <= 0) {
        return;
      }

      const rawPosition = Number.isFinite(audio.currentTime)
        ? audio.currentTime
        : 0;
      const clampedPosition = Math.max(
        0,
        Math.min(rawPosition, resolvedDuration)
      );
      const playbackRate =
        Number.isFinite(audio.playbackRate) && audio.playbackRate > 0
          ? audio.playbackRate
          : 1;

      try {
        navigator.mediaSession.setPositionState({
          duration: resolvedDuration,
          playbackRate,
          position: clampedPosition,
        });
        lastPositionSyncAtRef.current = now;
      } catch {
        // Ignore invalid/unsupported position states on older browsers
      }
    },
    []
  );

  const syncMediaSessionMetadata = useCallback((song: Song | null) => {
    if (
      typeof navigator === "undefined" ||
      !("mediaSession" in navigator) ||
      typeof MediaMetadata === "undefined"
    ) {
      return;
    }

    try {
      if (!song) {
        navigator.mediaSession.metadata = null;
        return;
      }

      navigator.mediaSession.metadata = new MediaMetadata({
        title: song.title || "Untitled Track",
        artist: song.artist || "Unknown Artist",
        album: song.album || "Personal Music",
        artwork: buildMediaArtwork(song.cover),
      });
    } catch {
      // Ignore unsupported MediaMetadata errors
    }
  }, []);

  // Sync queue & initial song when live catalog loads or song metadata changes
  useEffect(() => {
    const active = currentSongRef.current;

    // If user already interacted, still keep currentSong metadata (title/artist/cover/category) fresh after edit
    // and populate queue if it only had 0-1 songs when the full catalog arrived
    if (hasUserInteractedRef.current && active) {
      if (queueRef.current.length <= 1 && songs.length > 1) {
        queueRef.current = songs;
        const rafQueueId = window.requestAnimationFrame(() => {
          setQueue(songs);
        });
        return () => window.cancelAnimationFrame(rafQueueId);
      }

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
          syncMediaSessionMetadata(updated);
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
      syncMediaSessionMetadata(first);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [songs, syncMediaSessionMetadata]);

  const applyOutputGain = useCallback((vol: number, muted: boolean) => {
    const clamped = roundVolume(vol);
    volumeStateRef.current = clamped;
    isMutedRef.current = muted;
    const effective = muted ? 0 : clamped;

    const audio = audioRef.current;
    const gainNode = gainNodeRef.current;
    const audioCtx = audioCtxRef.current;

    isApplyingVolumeRef.current = true;
    try {
      if (mediaSourceConnectedRef.current && gainNode) {
        if (audioCtx && audioCtx.state === "running") {
          const now = audioCtx.currentTime;
          gainNode.gain.cancelScheduledValues(now);
          gainNode.gain.setTargetAtTime(effective, now, 0.012);
        } else {
          gainNode.gain.value = effective;
          if (audioCtx && audio && !audio.paused) {
            void audioCtx.resume().catch(() => {});
          }
        }
        if (audio) {
          try {
            audio.volume = 1;
          } catch {
            // Ignore read-only audio.volume on iOS Safari
          }
          audio.muted = effective === 0;
        }
      } else if (audio) {
        try {
          audio.volume = clamped;
        } catch {
          // Ignore read-only audio.volume on iOS Safari
        }
        audio.muted = effective === 0;
      }
    } finally {
      isApplyingVolumeRef.current = false;
    }
  }, []);

  const ensureAudioAnalyser = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || typeof window === "undefined") return;

    // Tell iOS 17+ Safari to treat Web Audio as media playback so it plays
    // even when the iPhone hardware Silent switch is enabled.
    enableIOSPlaybackAudioSession();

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
        analyser.smoothingTimeConstant = 0.25;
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
        isApplyingVolumeRef.current = true;
        try {
          try {
            audio.volume = 1;
          } catch {
            // Ignore read-only audio.volume on iOS Safari
          }
          audio.muted = isMutedRef.current || volumeStateRef.current === 0;
        } finally {
          isApplyingVolumeRef.current = false;
        }
        gainNode.gain.value = isMutedRef.current ? 0 : volumeStateRef.current;
      }

      if (ctx.state !== "running") {
        void ctx.resume().catch(() => {});
      }
    } catch {
      // Gracefully fall back if Web Audio API is unavailable
    }
  }, []);

  const getAnalyser = useCallback(() => analyserRef.current, []);

  const clearPendingCanPlay = useCallback(() => {
    if (pendingCanPlayCleanupRef.current) {
      pendingCanPlayCleanupRef.current();
      pendingCanPlayCleanupRef.current = null;
    }
  }, []);

  const startPlayback = useCallback(
    (song: Song) => {
      const audio = audioRef.current;
      if (!audio) return;

      clearPendingCanPlay();
      ensureAudioAnalyser();
      setIsLoading(true);
      const requestId = ++playRequestIdRef.current;

      const attemptPlay = (allowCanPlayRetry: boolean) => {
        const playPromise = audio.play();
        if (!playPromise) return;

        playPromise
          .then(() => {
            if (playRequestIdRef.current !== requestId) return;
            clearPendingCanPlay();
            setIsPlaying(true);
            setIsLoading(false);
            setAudioError(null);
            syncMediaSessionMetadata(song);
            syncMediaSessionPlaybackState("playing");
            syncMediaSessionPositionState(true);
            onSongPlayRef.current?.(song);
          })
          .catch((err: unknown) => {
            if (playRequestIdRef.current !== requestId) return;
            const errName = (err as { name?: string })?.name;
            if (errName === "AbortError") {
              // On iOS Safari, rapid src changes or 302 redirects can abort
              // the immediate play() call; retry once the new track can play.
              if (allowCanPlayRetry && audio.paused) {
                const onReady = () => {
                  pendingCanPlayCleanupRef.current = null;
                  if (playRequestIdRef.current !== requestId) return;
                  attemptPlay(false);
                };
                audio.addEventListener("canplay", onReady, { once: true });
                pendingCanPlayCleanupRef.current = () => {
                  audio.removeEventListener("canplay", onReady);
                };
              }
              return;
            }
            setIsPlaying(false);
            setIsLoading(false);
            syncMediaSessionPlaybackState("paused");
            setAudioError(
              errName === "NotAllowedError"
                ? "Tap Play to start audio playback."
                : "Unable to start audio playback."
            );
          });
      };

      attemptPlay(true);
    },
    [
      clearPendingCanPlay,
      ensureAudioAnalyser,
      syncMediaSessionMetadata,
      syncMediaSessionPlaybackState,
      syncMediaSessionPositionState,
    ]
  );

  const loadAndPlay = useCallback(
    (song: Song, shouldAutoPlay: boolean) => {
      if (shouldAutoPlay) {
        hasUserInteractedRef.current = true;
      }

      const audio = audioRef.current;
      clearPendingCanPlay();
      currentSongRef.current = song;
      setCurrentSong(song);
      setCurrentTime(0);
      setDuration(song.duration);
      setAudioError(null);
      syncMediaSessionMetadata(song);

      if (!audio) return;

      const targetUrl = new URL(song.audioUrl, window.location.origin).href;
      if (audio.src !== targetUrl) {
        audio.src = song.audioUrl;
        // Explicitly reset the media pipeline for iOS Safari when switching tracks
        audio.load();
      } else {
        audio.currentTime = 0;
      }

      // Preserve current volume & mute state across song switches
      applyOutputGain(volumeStateRef.current, isMutedRef.current);

      if (shouldAutoPlay) {
        startPlayback(song);
      } else {
        syncMediaSessionPositionState(true);
      }
    },
    [
      applyOutputGain,
      clearPendingCanPlay,
      startPlayback,
      syncMediaSessionMetadata,
      syncMediaSessionPositionState,
    ]
  );

  const getActiveQueue = useCallback((): Song[] => {
    const current = queueRef.current;
    if (current.length > 1) return current;
    const catalog = allSongsRef.current;
    if (catalog.length > current.length) {
      queueRef.current = catalog;
      setQueue(catalog);
      return catalog;
    }
    return current;
  }, []);

  const getNextSong = useCallback(
    (autoEnded: boolean): Song | null => {
      const activeQueue = getActiveQueue();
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
    },
    [getActiveQueue]
  );

  const getNextSongRef = useRef(getNextSong);
  const loadAndPlayRef = useRef(loadAndPlay);
  const startPlaybackRef = useRef(startPlayback);

  useEffect(() => {
    getNextSongRef.current = getNextSong;
  }, [getNextSong]);

  useEffect(() => {
    loadAndPlayRef.current = loadAndPlay;
  }, [loadAndPlay]);

  useEffect(() => {
    startPlaybackRef.current = startPlayback;
  }, [startPlayback]);

  // Initialize a single persistent HTML5 Audio element once on client
  useEffect(() => {
    if (audioRef.current) return;

    const audio = new Audio();
    // Required before setting src so Web Audio AnalyserNode & GainNode can
    // process cross-origin streamed tracks on iPhone, Android, and Desktop.
    audio.crossOrigin = "anonymous";
    const canSoftwareVolume = detectSoftwareVolumeSupport(audio);
    supportsSoftwareVolumeRef.current = canSoftwareVolume;

    audio.preload = "auto";
    audio.setAttribute("playsinline", "true");
    audio.setAttribute("webkit-playsinline", "true");
    audio.volume = 0.8;
    if (currentSongRef.current?.audioUrl) {
      audio.src = currentSongRef.current.audioUrl;
    }
    audioRef.current = audio;

    const restoreVolume = () => {
      setSupportsSoftwareVolume(canSoftwareVolume);
      try {
        const saved = localStorage.getItem(VOLUME_STORAGE_KEY);
        if (saved !== null) {
          const parsed = Number(saved);
          if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
            const rounded = roundVolume(parsed);
            applyOutputGain(rounded, rounded === 0);
            lastVolumeRef.current = rounded > 0 ? rounded : 0.8;
            setVolumeState(rounded);
            setIsMuted(rounded === 0);
          }
        }
      } catch {
        // Ignore storage errors
      }
    };
    const rafId = window.requestAnimationFrame(restoreVolume);

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      syncMediaSessionPositionState(false);
    };

    const handleDurationChange = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
        syncMediaSessionPositionState(true);
      }
    };

    const handleCanPlay = () => {
      setIsLoading(false);
    };

    const handleWaiting = () => {
      setIsLoading(true);
    };

    const handleStalled = () => {
      if (!audio.paused) {
        setIsLoading(true);
      }
    };

    const handlePlay = () => {
      setIsPlaying(true);
      setAudioError(null);
      if (audioCtxRef.current && audioCtxRef.current.state !== "running") {
        void audioCtxRef.current.resume().catch(() => {});
      }
      syncMediaSessionPlaybackState("playing");
      syncMediaSessionPositionState(true);
    };

    const handlePlaying = () => {
      setIsPlaying(true);
      setIsLoading(false);
      setAudioError(null);
      if (audioCtxRef.current && audioCtxRef.current.state !== "running") {
        void audioCtxRef.current.resume().catch(() => {});
      }
      syncMediaSessionPlaybackState("playing");
      syncMediaSessionPositionState(true);
    };

    const handlePause = () => {
      setIsPlaying(false);
      setIsLoading(false);
      syncMediaSessionPlaybackState(currentSongRef.current ? "paused" : "none");
      syncMediaSessionPositionState(true);
    };

    const handleRateChange = () => {
      syncMediaSessionPositionState(true);
    };

    const handleVolumeChange = () => {
      if (isApplyingVolumeRef.current) return;

      if (!supportsSoftwareVolumeRef.current) {
        if (isMutedRef.current !== audio.muted) {
          isMutedRef.current = audio.muted;
          setIsMuted(audio.muted);
        }
        return;
      }

      // When Web Audio GainNode handles volume scaling, audio.volume stays 1;
      // mirror external mute state changes (e.g., browser/OS mute controls).
      if (mediaSourceConnectedRef.current) {
        if (isMutedRef.current !== audio.muted) {
          isMutedRef.current = audio.muted;
          setIsMuted(audio.muted);
          if (gainNodeRef.current) {
            gainNodeRef.current.gain.value = audio.muted
              ? 0
              : volumeStateRef.current;
          }
        }
        return;
      }

      const nextVol = roundVolume(audio.volume);
      const nextMuted = audio.muted || nextVol === 0;
      volumeStateRef.current = nextVol;
      isMutedRef.current = nextMuted;
      setVolumeState(nextVol);
      setIsMuted(nextMuted);
      if (nextVol > 0) {
        lastVolumeRef.current = nextVol;
      }
    };

    const handleError = () => {
      if (!currentSongRef.current) return;
      setIsPlaying(false);
      setIsLoading(false);
      syncMediaSessionPlaybackState("paused");
      setAudioError("Could not load audio file.");
    };

    const handleEnded = () => {
      const next = getNextSongRef.current(true);
      if (!next) {
        setIsPlaying(false);
        setIsLoading(false);
        setCurrentTime(0);
        syncMediaSessionPlaybackState("paused");
        syncMediaSessionPositionState(true);
        return;
      }

      if (currentSongRef.current && next.id === currentSongRef.current.id) {
        audio.currentTime = 0;
        setCurrentTime(0);
        startPlaybackRef.current(next);
      } else {
        loadAndPlayRef.current(next, true);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;

      // Re-sync React state & Media Session after returning from Lock Screen or another app
      setCurrentTime(audio.currentTime);
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
      const actuallyPlaying = !audio.paused && !audio.ended;
      setIsPlaying(actuallyPlaying);
      if (isMutedRef.current !== audio.muted) {
        isMutedRef.current = audio.muted;
        setIsMuted(audio.muted);
      }
      syncMediaSessionPlaybackState(
        actuallyPlaying
          ? "playing"
          : currentSongRef.current
            ? "paused"
            : "none"
      );
      syncMediaSessionPositionState(true);

      if (
        actuallyPlaying &&
        audioCtxRef.current &&
        audioCtxRef.current.state !== "running"
      ) {
        void audioCtxRef.current.resume().catch(() => {});
      }
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleDurationChange);
    audio.addEventListener("durationchange", handleDurationChange);
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("waiting", handleWaiting);
    audio.addEventListener("stalled", handleStalled);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("playing", handlePlaying);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("ratechange", handleRateChange);
    audio.addEventListener("volumechange", handleVolumeChange);
    audio.addEventListener("error", handleError);
    audio.addEventListener("ended", handleEnded);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      clearPendingCanPlay();
      audio.pause();
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleDurationChange);
      audio.removeEventListener("durationchange", handleDurationChange);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("waiting", handleWaiting);
      audio.removeEventListener("stalled", handleStalled);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("playing", handlePlaying);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("ratechange", handleRateChange);
      audio.removeEventListener("volumechange", handleVolumeChange);
      audio.removeEventListener("error", handleError);
      audio.removeEventListener("ended", handleEnded);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      audio.removeAttribute("src");
      audio.load();
      audioRef.current = null;
      syncMediaSessionPlaybackState("none");
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
        analyserRef.current = null;
        gainNodeRef.current = null;
        mediaSourceConnectedRef.current = false;
      }
    };
  }, [
    applyOutputGain,
    clearPendingCanPlay,
    syncMediaSessionPlaybackState,
    syncMediaSessionPositionState,
  ]);

  const playCurrent = useCallback(() => {
    const audio = audioRef.current;
    const active = currentSongRef.current;
    if (!audio || !active) return;
    hasUserInteractedRef.current = true;

    if (!audio.src) {
      audio.src = active.audioUrl;
    }

    startPlayback(active);
  }, [startPlayback]);

  const pauseCurrent = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    clearPendingCanPlay();
    playRequestIdRef.current += 1;
    audio.pause();
    setIsPlaying(false);
    setIsLoading(false);
    syncMediaSessionPlaybackState(currentSongRef.current ? "paused" : "none");
    syncMediaSessionPositionState(true);
  }, [
    clearPendingCanPlay,
    syncMediaSessionPlaybackState,
    syncMediaSessionPositionState,
  ]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    const active = currentSongRef.current;
    if (!audio || !active) return;

    if (!audio.paused) {
      pauseCurrent();
      return;
    }

    playCurrent();
  }, [pauseCurrent, playCurrent]);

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
      syncMediaSessionPositionState(true);
      return;
    }

    const activeQueue = getActiveQueue();
    const active = currentSongRef.current;
    if (activeQueue.length === 0 || !active) return;

    const currentIdx = activeQueue.findIndex((s) => s.id === active.id);
    const prevIdx =
      currentIdx <= 0 ? activeQueue.length - 1 : currentIdx - 1;
    loadAndPlay(activeQueue[prevIdx], true);
  }, [getActiveQueue, loadAndPlay, syncMediaSessionPositionState]);

  const seek = useCallback(
    (timeInSeconds: number, fastSeek = false) => {
      const audio = audioRef.current;
      const active = currentSongRef.current;
      if (!audio || !active) return;
      const maxDur =
        Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : active.duration;
      const clamped = Math.max(0, Math.min(timeInSeconds, maxDur));

      if (fastSeek && typeof audio.fastSeek === "function") {
        audio.fastSeek(clamped);
      } else {
        audio.currentTime = clamped;
      }

      setCurrentTime(clamped);
      syncMediaSessionPositionState(true);
    },
    [syncMediaSessionPositionState]
  );

  const setVolume = useCallback(
    (value: number) => {
      const clamped = roundVolume(value);

      if (clamped === 0 && volumeStateRef.current > 0) {
        lastVolumeRef.current = volumeStateRef.current;
      }

      // Ensure Web Audio GainNode is attached & awake on user gesture
      // so volume slider & +/- buttons actually control loudness on iPhone.
      if (audioRef.current && !audioRef.current.paused) {
        ensureAudioAnalyser();
      }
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
    [applyOutputGain, ensureAudioAnalyser]
  );

  const toggleMute = useCallback(() => {
    if (isMutedRef.current || volumeStateRef.current === 0) {
      const restored = lastVolumeRef.current > 0 ? lastVolumeRef.current : 0.8;
      applyOutputGain(restored, false);
      setVolumeState(restored);
      setIsMuted(false);
      try {
        localStorage.setItem(VOLUME_STORAGE_KEY, String(restored));
      } catch {
        // Ignore storage errors
      }
    } else {
      if (volumeStateRef.current > 0) {
        lastVolumeRef.current = volumeStateRef.current;
      }
      applyOutputGain(volumeStateRef.current, true);
      setIsMuted(true);
    }
  }, [applyOutputGain]);

  const increaseVolume = useCallback(
    (step = DEFAULT_VOLUME_STEP) => {
      const currentEffective = isMutedRef.current ? 0 : volumeStateRef.current;
      const next = roundVolume(currentEffective + step);
      setVolume(next);
    },
    [setVolume]
  );

  const decreaseVolume = useCallback(
    (step = DEFAULT_VOLUME_STEP) => {
      const currentEffective = isMutedRef.current ? 0 : volumeStateRef.current;
      const next = roundVolume(currentEffective - step);
      if (currentEffective > 0 && next === 0) {
        lastVolumeRef.current = currentEffective;
      }
      setVolume(next);
    },
    [setVolume]
  );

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

  const removeSongFromQueue = useCallback(
    (songId: string) => {
      const nextQueue = queueRef.current.filter((s) => s.id !== songId);
      queueRef.current = nextQueue;
      setQueue(nextQueue);

      if (currentSongRef.current?.id === songId) {
        const audio = audioRef.current;
        playRequestIdRef.current += 1;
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
        syncMediaSessionMetadata(fallback);
        syncMediaSessionPlaybackState(fallback ? "paused" : "none");
      }
    },
    [syncMediaSessionMetadata, syncMediaSessionPlaybackState]
  );

  // Keep Media Session metadata updated whenever currentSong changes
  useEffect(() => {
    syncMediaSessionMetadata(currentSong);
    if (!currentSong) {
      syncMediaSessionPlaybackState("none");
      return;
    }
    syncMediaSessionPositionState(true);
  }, [
    currentSong,
    syncMediaSessionMetadata,
    syncMediaSessionPlaybackState,
    syncMediaSessionPositionState,
  ]);

  const mediaHandlersRef = useRef({
    playCurrent,
    pauseCurrent,
    playPrevious,
    playNext,
    seek,
  });

  useEffect(() => {
    mediaHandlersRef.current = {
      playCurrent,
      pauseCurrent,
      playPrevious,
      playNext,
      seek,
    };
  }, [pauseCurrent, playCurrent, playNext, playPrevious, seek]);

  // Register Media Session action handlers once for iOS Lock Screen & Control Center
  // so iOS never loses or disables Next/Previous track controls mid-session.
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
      return;
    }

    setSafeMediaActionHandler("play", () => {
      mediaHandlersRef.current.playCurrent();
    });
    setSafeMediaActionHandler("pause", () => {
      mediaHandlersRef.current.pauseCurrent();
    });
    setSafeMediaActionHandler("stop", () => {
      mediaHandlersRef.current.pauseCurrent();
      mediaHandlersRef.current.seek(0);
    });
    setSafeMediaActionHandler("previoustrack", () => {
      mediaHandlersRef.current.playPrevious();
    });
    setSafeMediaActionHandler("nexttrack", () => {
      mediaHandlersRef.current.playNext();
    });
    setSafeMediaActionHandler("seekto", (details) => {
      if (typeof details.seekTime === "number") {
        mediaHandlersRef.current.seek(
          details.seekTime,
          Boolean(details.fastSeek)
        );
      }
    });
    // Intentionally do NOT register seekbackward/seekforward:
    // On iOS Safari, registering seekbackward/seekforward replaces the
    // Lock Screen & Control Center Previous/Next Track buttons with +/-10s.
    setSafeMediaActionHandler("seekbackward", null);
    setSafeMediaActionHandler("seekforward", null);

    return () => {
      setSafeMediaActionHandler("play", null);
      setSafeMediaActionHandler("pause", null);
      setSafeMediaActionHandler("stop", null);
      setSafeMediaActionHandler("previoustrack", null);
      setSafeMediaActionHandler("nexttrack", null);
      setSafeMediaActionHandler("seekto", null);
    };
  }, []);

  // Global keyboard shortcuts: Space to Play/Pause, M to Mute/Unmute when not typing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!currentSongRef.current || e.ctrlKey || e.metaKey || e.altKey) return;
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
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.code === "KeyM") {
        e.preventDefault();
        toggleMute();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleMute, togglePlay]);

  return {
    currentSong,
    queue,
    isPlaying,
    isLoading,
    currentTime,
    duration,
    volume,
    isMuted,
    supportsSoftwareVolume,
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
    increaseVolume,
    decreaseVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    removeSongFromQueue,
    getAnalyser,
  };
}

"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Heart,
  ListPlus,
  Loader2,
  Minus,
  Pause,
  Pencil,
  Play,
  Plus,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";
import { formatTime } from "@/lib/format";
import { AudioAmplifierVisualizer } from "./AudioAmplifierVisualizer";
import { CuteBackgroundEffects } from "./CuteBackgroundEffects";

export function MusicPlayer() {
  const {
    currentSong,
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
    getAnalyser,
    isFavorite,
    toggleFavorite,
    openAddToPlaylist,
    openEditSong,
    showToast,
    t,
  } = useMusic();

  const [isExpandedMobile, setIsExpandedMobile] = useState(false);
  const [isAdjustingVolume, setIsAdjustingVolume] = useState(false);
  const volumeFeedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  useEffect(() => {
    return () => {
      if (volumeFeedbackTimerRef.current) {
        clearTimeout(volumeFeedbackTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isExpandedMobile) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isExpandedMobile]);

  if (!currentSong) return null;

  const progressPercent =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const effectiveVolume = isMuted ? 0 : volume;
  const volumePercent = Math.round(effectiveVolume * 100);
  const favorited = isFavorite(currentSong.id);

  // 4-state icon: Muted (0%), Low (1–33%), Medium (34–66%), High (67–100%)
  const VolumeIcon =
    isMuted || effectiveVolume === 0
      ? VolumeX
      : effectiveVolume <= 0.33
        ? Volume
        : effectiveVolume <= 0.66
          ? Volume1
          : Volume2;

  const RepeatIcon = repeatMode === "one" ? Repeat1 : Repeat;

  const flashVolumeFeedback = () => {
    setIsAdjustingVolume(true);
    if (volumeFeedbackTimerRef.current) {
      clearTimeout(volumeFeedbackTimerRef.current);
    }
    volumeFeedbackTimerRef.current = setTimeout(() => {
      setIsAdjustingVolume(false);
    }, 1200);
  };

  const handleVolumeSliderChange = (nextValue: number) => {
    setVolume(nextValue);
    flashVolumeFeedback();
  };

  const handleVolumeDown = () => {
    decreaseVolume(0.1);
    flashVolumeFeedback();
  };

  const handleVolumeUp = () => {
    increaseVolume(0.1);
    flashVolumeFeedback();
  };

  const handleToggleMute = () => {
    toggleMute();
    flashVolumeFeedback();
  };

  const handleToggleFavorite = () => {
    toggleFavorite(currentSong.id);
    showToast(
      favorited
        ? t.toastRemovedFavorite(currentSong.title)
        : t.toastAddedFavorite(currentSong.title)
    );
  };

  const sliderBg = (pct: number) =>
    `linear-gradient(to right, #EC4899 ${pct}%, rgba(236,72,153,0.12) ${pct}%)`;

  return (
    <>
      {/* ==================== DESKTOP BOTTOM PLAYER ==================== */}
      <div
        role="region"
        aria-label="Music player"
        className="hidden md:block fixed bottom-0 inset-x-0 z-40 min-h-[88px] rounded-t-lg bg-white/95 border-t border-pink-300 px-4 lg:px-7 pb-[env(safe-area-inset-bottom)]"
        style={{
          boxShadow:
            "0 -8px 30px rgba(236,72,153,0.10), inset 0 1px 0 rgba(255,255,255,0.9)",
        }}
      >
        <div className="h-[88px] max-w-[1600px] mx-auto grid grid-cols-[minmax(150px,1fr)_minmax(240px,1.3fr)_minmax(220px,1fr)] lg:grid-cols-[minmax(210px,1fr)_minmax(340px,1.4fr)_minmax(275px,1fr)] items-center gap-3 lg:gap-4">
          {/* Left */}
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className="relative w-13 h-13 overflow-hidden rounded-md bg-white border border-pink-200 shrink-0"
              style={{ boxShadow: "0 0 10px rgba(236,72,153,0.18)" }}
            >
              <img
                src={currentSong.cover}
                alt={currentSong.album}
                className="w-full h-full object-cover"
                style={{ filter: "saturate(1.08) contrast(1.04)" }}
              />
              <div
                className="absolute inset-0 pointer-events-none opacity-30"
                style={{
                  background:
                    "repeating-linear-gradient(0deg, rgba(0,0,0,0.5) 0px, rgba(0,0,0,0.5) 1px, transparent 1px, transparent 3px)",
                }}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold text-[#1F1523] truncate leading-tight">
                {currentSong.title}
              </p>
              <p className="text-[11px] font-medium text-[#DB2777]/80 truncate mt-0.5">
                {currentSong.artist}
              </p>
              {audioError && (
                <p className="text-[10px] text-[#BE185D] truncate mt-0.5">
                  ERROR: {audioError}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-label={favorited ? t.removeFromFavorites : t.addToFavorites}
              title={favorited ? t.removeFromFavorites : t.addToFavorites}
              className={`p-2 transition-all cursor-pointer shrink-0 ${
                favorited
                  ? "text-[#BE185D] hover:scale-110"
                  : "text-[#EC4899]/50 hover:text-[#BE185D]"
              }`}
              style={
                favorited ? { filter: "drop-shadow(0 0 6px #BE185D)" } : undefined
              }
            >
              <Heart
                className="w-[18px] h-[18px]"
                fill={favorited ? "currentColor" : "none"}
              />
            </button>
          </div>

          {/* Center */}
          <div className="flex flex-col items-center justify-center gap-1.5 max-w-xl w-full mx-auto">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleShuffle}
                aria-label="Toggle shuffle"
                aria-pressed={isShuffle}
                className={`relative p-1.5 transition-colors cursor-pointer ${
                  isShuffle
                    ? "text-[#F472B6]"
                    : "text-[#EC4899]/50 hover:text-[#EC4899]"
                }`}
                style={
                  isShuffle ? { filter: "drop-shadow(0 0 6px #F472B6)" } : undefined
                }
              >
                <Shuffle className="w-4 h-4" />
                {isShuffle && (
                  <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#F472B6]" />
                )}
              </button>

              <button
                type="button"
                onClick={playPrevious}
                aria-label="Previous track"
                className="p-1.5 text-[#EC4899] hover:text-[#FBCFE8] hover:scale-105 transition-all cursor-pointer"
                style={{ filter: "drop-shadow(0 0 4px rgba(236,72,153,0.5))" }}
              >
                <SkipBack className="w-5 h-5 fill-current" />
              </button>

              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="w-10 h-10 rounded-full bg-gradient-to-br from-[#F472B6] via-[#EC4899] to-[#DB2777] hover:brightness-105 active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer ring-2 ring-pink-200/80"
                style={{
                  boxShadow:
                    "0 6px 18px rgba(236,72,153,0.42), inset 0 1px 1px rgba(255,255,255,0.4)",
                }}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={playNext}
                aria-label="Next track"
                className="p-1.5 text-[#EC4899] hover:text-[#FBCFE8] hover:scale-105 transition-all cursor-pointer"
                style={{ filter: "drop-shadow(0 0 4px rgba(236,72,153,0.5))" }}
              >
                <SkipForward className="w-5 h-5 fill-current" />
              </button>

              <button
                type="button"
                onClick={cycleRepeat}
                aria-label={`Repeat mode: ${repeatMode}`}
                className={`relative p-1.5 transition-colors cursor-pointer ${
                  repeatMode !== "off"
                    ? "text-[#F472B6]"
                    : "text-[#EC4899]/50 hover:text-[#EC4899]"
                }`}
                style={
                  repeatMode !== "off"
                    ? { filter: "drop-shadow(0 0 6px #F472B6)" }
                    : undefined
                }
              >
                <RepeatIcon className="w-4 h-4" />
                {repeatMode !== "off" && (
                  <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#F472B6]" />
                )}
              </button>
            </div>

            <div className="w-full flex items-center gap-2.5">
              <span className="text-[10px] font-bold tabular-nums text-[#EC4899]/80 w-9 text-right tracking-wider">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.1}
                value={Math.min(currentTime, duration || 1)}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label="Playback progress"
                className="music-slider flex-1 h-1.5 rounded-full"
                style={{ background: sliderBg(progressPercent) }}
              />
              <span className="text-[10px] font-bold tabular-nums text-[#EC4899]/80 w-9 tracking-wider">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => openEditSong(currentSong)}
              aria-label={t.editSong}
              title={t.editSong}
              className="p-2 text-[#EC4899]/60 hover:text-[#EC4899] transition-colors cursor-pointer"
            >
              <Pencil className="w-[17px] h-[17px]" />
            </button>
            <button
              type="button"
              onClick={() => openAddToPlaylist(currentSong)}
              aria-label={t.addToPlaylist}
              title={t.addToPlaylist}
              className="p-2 text-[#EC4899]/60 hover:text-[#EC4899] transition-colors cursor-pointer"
            >
              <ListPlus className="w-[18px] h-[18px]" />
            </button>

            {supportsSoftwareVolume ? (
              <div className="flex items-center gap-1 lg:gap-1.5 min-w-0">
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? t.unmute : t.mute}
                  aria-pressed={isMuted}
                  title={isMuted ? t.unmute : t.mute}
                  className={`p-1.5 rounded-full transition-colors cursor-pointer shrink-0 ${
                    isMuted
                      ? "text-[#BE185D] bg-pink-100/80"
                      : "text-[#EC4899]/75 hover:text-[#EC4899] hover:bg-pink-50"
                  }`}
                >
                  <VolumeIcon className="w-[18px] h-[18px]" />
                </button>
                <button
                  type="button"
                  onClick={handleVolumeDown}
                  disabled={effectiveVolume === 0}
                  aria-label={t.volumeDown}
                  title={t.volumeDown}
                  className="w-6 h-6 rounded-full border border-pink-200/80 flex items-center justify-center text-[#EC4899]/80 hover:text-[#DB2777] hover:bg-pink-50 active:scale-90 disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer shrink-0"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={effectiveVolume}
                  onChange={(e) =>
                    handleVolumeSliderChange(Number(e.target.value))
                  }
                  aria-label={t.volumeLabel}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={volumePercent}
                  aria-valuetext={`${volumePercent}%`}
                  className="music-slider w-16 md:w-20 lg:w-24 h-1.5 rounded-full shrink-0"
                  style={{ background: sliderBg(volumePercent) }}
                />
                <button
                  type="button"
                  onClick={handleVolumeUp}
                  disabled={!isMuted && volumePercent >= 100}
                  aria-label={t.volumeUp}
                  title={t.volumeUp}
                  className="w-6 h-6 rounded-full border border-pink-200/80 flex items-center justify-center text-[#EC4899]/80 hover:text-[#DB2777] hover:bg-pink-50 active:scale-90 disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer shrink-0"
                >
                  <Plus className="w-3 h-3" />
                </button>
                <span
                  aria-live="polite"
                  className={`text-[10px] font-bold tabular-nums w-8 text-right tracking-wider rounded px-1 py-0.5 transition-all shrink-0 ${
                    isAdjustingVolume
                      ? "bg-pink-100 text-[#BE185D]"
                      : "text-[#EC4899]/80"
                  }`}
                >
                  {volumePercent}%
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? t.unmute : t.mute}
                aria-pressed={isMuted}
                title={t.iosVolumeHint}
                className={`min-h-[40px] px-3 rounded-full border flex items-center gap-1.5 text-[11px] font-bold transition-all cursor-pointer shrink-0 touch-manipulation ${
                  isMuted
                    ? "bg-[#EC4899] text-white border-[#DB2777]"
                    : "bg-pink-50/70 text-[#DB2777] border-pink-200/90 hover:bg-pink-100/80"
                }`}
              >
                <VolumeIcon className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {isMuted ? t.muted : t.iosVolumeShort}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ==================== MOBILE MINI-PLAYER ==================== */}
      <div
        role="region"
        aria-label="Mini music player"
        className="md:hidden fixed left-[max(10px,env(safe-area-inset-left))] right-[max(10px,env(safe-area-inset-right))] z-40 rounded-lg bg-white/95 border border-pink-300 overflow-hidden"
        style={{
          bottom: "calc(68px + env(safe-area-inset-bottom))",
          boxShadow:
            "0 0 20px rgba(236,72,153,0.18), inset 0 0 20px rgba(255,255,255,0.8)",
        }}
      >
        <div className="h-[2.5px] w-full bg-[#EC4899]/15">
          <div
            className="h-full transition-[width] duration-150"
            style={{
              width: `${progressPercent}%`,
              background: "#EC4899",
              boxShadow: "0 0 8px #EC4899",
            }}
          />
        </div>

        <div className="px-2.5 py-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsExpandedMobile(true)}
            aria-label="Open full music player"
            className="flex items-center gap-2.5 flex-1 min-w-0 min-h-[44px] text-left cursor-pointer touch-manipulation"
          >
            <div className="relative w-10 h-10 overflow-hidden rounded-md shrink-0 border border-[#EC4899]/50">
              <img
                src={currentSong.cover}
                alt={currentSong.album}
                decoding="async"
                className="w-full h-full object-cover"
                style={{ filter: "saturate(1.08) contrast(1.04)" }}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold text-[#1F1523] truncate leading-tight">
                {currentSong.title}
              </p>
              <p className="text-[11px] font-medium text-[#DB2777]/80 truncate mt-0.5 flex items-center gap-1">
                <span className="truncate">{currentSong.artist}</span>
                <ChevronUp className="w-3 h-3 shrink-0 text-[#EC4899]/70" />
              </p>
            </div>
          </button>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
              className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors touch-manipulation ${
                favorited ? "text-[#BE185D]" : "text-[#EC4899]/50"
              }`}
            >
              <Heart
                className="w-[18px] h-[18px]"
                fill={favorited ? "currentColor" : "none"}
              />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="w-10 h-10 rounded-full bg-gradient-to-br from-[#F472B6] via-[#EC4899] to-[#DB2777] text-white flex items-center justify-center active:scale-95 transition-transform ring-2 ring-pink-200/80 touch-manipulation"
              style={{ boxShadow: "0 4px 14px rgba(236,72,153,0.42)" }}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={playNext}
              aria-label="Next track"
              className="w-10 h-10 flex items-center justify-center rounded-full text-[#EC4899] active:scale-95 transition-transform touch-manipulation"
            >
              <SkipForward className="w-[18px] h-[18px] fill-current" />
            </button>
          </div>
        </div>
      </div>

      {/* ==================== MOBILE FULL SCREEN ==================== */}
      {isExpandedMobile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Now Playing"
          className="md:hidden fixed inset-0 z-50 h-screen supports-[height:100dvh]:h-dvh bg-[#FFF7FA] flex flex-col pl-[max(14px,env(safe-area-inset-left))] pr-[max(14px,env(safe-area-inset-right))] min-[390px]:px-5 pt-[calc(10px+env(safe-area-inset-top))] pb-[calc(16px+env(safe-area-inset-bottom))] overflow-y-auto overflow-x-hidden overscroll-contain"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 overflow-hidden -z-10"
          >
            <img
              src={currentSong.cover}
              alt=""
              className="w-full h-full object-cover scale-125 blur-3xl opacity-15"
              style={{ filter: "hue-rotate(80deg) saturate(0.5)" }}
            />
            <div className="absolute inset-0 bg-white/82" />
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(236,72,153,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(236,72,153,0.6) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />
            <CuteBackgroundEffects variant="player" active />
          </div>

          <div className="w-full max-w-[390px] mx-auto min-h-full flex-1 flex flex-col justify-between gap-2 min-[390px]:gap-3">
            <div>
              <div className="w-10 h-1 bg-[#EC4899]/60 rounded-full mx-auto mb-2" />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setIsExpandedMobile(false)}
                  aria-label="Minimize player"
                  className="w-9 h-9 shrink-0 rounded-full bg-white/90 border border-pink-200/90 flex items-center justify-center text-[#EC4899] active:scale-95 transition-all shadow-[0_4px_12px_rgba(236,72,153,0.12)] touch-manipulation"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
                <div className="text-center px-1 min-w-0 flex-1">
                  <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#EC4899]/80">
                    {t.nowPlaying}
                  </p>
                  <p className="text-[12px] font-bold text-[#1F1523] truncate mt-0.5">
                    {currentSong.album}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openAddToPlaylist(currentSong)}
                  aria-label={t.addToPlaylist}
                  className="w-9 h-9 shrink-0 rounded-full bg-white/90 border border-pink-200/90 flex items-center justify-center text-[#EC4899] active:scale-95 transition-all shadow-[0_4px_12px_rgba(236,72,153,0.12)] touch-manipulation"
                >
                  <ListPlus className="w-[18px] h-[18px]" />
                </button>
              </div>
            </div>

            <AudioAmplifierVisualizer
              coverSrc={currentSong.cover}
              coverAlt={currentSong.album}
              isPlaying={isPlaying}
              volume={effectiveVolume}
              getAnalyser={getAnalyser}
            >
              <div className="flex items-center justify-between gap-3 px-0.5">
                <div className="min-w-0 flex-1">
                  <h2 className="text-[18px] min-[380px]:text-[20px] font-extrabold tracking-tight text-[#1F1523] truncate leading-snug">
                    {currentSong.title}
                  </h2>
                  <div className="flex items-center gap-2 mt-1 min-w-0">
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#F472B6] to-[#EC4899] shrink-0" />
                      <p className="text-[12px] min-[380px]:text-[13px] font-semibold text-[#DB2777]/85 truncate">
                        {currentSong.artist}
                      </p>
                    </span>
                    {currentSong.category && (
                      <span className="px-2 py-0.5 rounded-full bg-pink-100/85 border border-pink-200/80 text-[9px] font-bold tracking-wide text-[#BE185D] shrink-0">
                        {currentSong.category}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  aria-label={
                    favorited ? t.removeFromFavorites : t.addToFavorites
                  }
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border transition-all active:scale-90 touch-manipulation ${
                    favorited
                      ? "text-white bg-gradient-to-br from-[#F472B6] to-[#E11D48] border-pink-300 shadow-[0_6px_16px_rgba(225,29,72,0.32)]"
                      : "text-[#EC4899]/75 bg-white/90 border-pink-200/90 hover:text-[#E11D48] shadow-[0_4px_12px_rgba(236,72,153,0.12)]"
                  }`}
                >
                  <Heart
                    className="w-[18px] h-[18px]"
                    fill={favorited ? "currentColor" : "none"}
                  />
                </button>
              </div>

              <div>
                <input
                  type="range"
                  min={0}
                  max={duration || 1}
                  step={0.1}
                  value={Math.min(currentTime, duration || 1)}
                  onChange={(e) => seek(Number(e.target.value))}
                  aria-label="Playback progress"
                  className="music-slider w-full h-2 rounded-full"
                  style={{ background: sliderBg(progressPercent) }}
                />
                <div className="flex items-center justify-between text-[10px] font-semibold tabular-nums text-[#7D6680] mt-1 tracking-wide">
                  <span>{formatTime(currentTime)}</span>
                  <span className="text-[#EC4899] font-bold">
                    {Math.round(progressPercent)}%
                  </span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-1.5 min-[380px]:gap-2 rounded-full bg-white/80 backdrop-blur-sm border border-pink-200/70 px-3 min-[380px]:px-4 py-2 shadow-[0_8px_24px_rgba(236,72,153,0.08),inset_0_1px_0_rgba(255,255,255,0.95)]">
                <button
                  type="button"
                  onClick={toggleShuffle}
                  aria-label="Toggle shuffle"
                  aria-pressed={isShuffle}
                  className={`relative w-9 h-9 min-[380px]:w-10 min-[380px]:h-10 rounded-full flex items-center justify-center transition-all active:scale-90 touch-manipulation ${
                    isShuffle
                      ? "bg-pink-100/90 border border-pink-300/90 text-[#DB2777] shadow-[0_2px_10px_rgba(236,72,153,0.2)]"
                      : "text-[#EC4899]/55 hover:text-[#EC4899] hover:bg-pink-50/80"
                  }`}
                >
                  <Shuffle className="w-4 h-4 min-[380px]:w-[18px] min-[380px]:h-[18px]" />
                  {isShuffle && (
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#EC4899]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={playPrevious}
                  aria-label="Previous track"
                  className="w-10 h-10 min-[380px]:w-11 min-[380px]:h-11 rounded-full bg-white border border-pink-200/90 text-[#EC4899] hover:bg-pink-50 hover:border-pink-300 active:scale-90 flex items-center justify-center transition-all shadow-[0_4px_12px_rgba(236,72,153,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] touch-manipulation"
                >
                  <SkipBack className="w-5 h-5 fill-current -ml-0.5" />
                </button>

                <div
                  className={`p-[3px] rounded-full bg-gradient-to-br from-pink-200 via-white to-pink-300 transition-all duration-300 ${
                    isPlaying
                      ? "shadow-[0_10px_28px_rgba(236,72,153,0.34)] ring-4 ring-pink-400/15"
                      : "shadow-[0_8px_22px_rgba(236,72,153,0.22)]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? "Pause" : "Play"}
                    className="w-13 h-13 min-[380px]:w-14 min-[380px]:h-14 rounded-full bg-gradient-to-br from-[#F472B6] via-[#EC4899] to-[#DB2777] text-white flex items-center justify-center active:scale-92 transition-transform touch-manipulation"
                    style={{
                      boxShadow:
                        "inset 0 1.5px 2px rgba(255,255,255,0.45), inset 0 -2px 4px rgba(157,23,77,0.25)",
                    }}
                  >
                    {isLoading ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : isPlaying ? (
                      <Pause className="w-6 h-6 fill-current" />
                    ) : (
                      <Play className="w-6 h-6 fill-current ml-0.5" />
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={playNext}
                  aria-label="Next track"
                  className="w-10 h-10 min-[380px]:w-11 min-[380px]:h-11 rounded-full bg-white border border-pink-200/90 text-[#EC4899] hover:bg-pink-50 hover:border-pink-300 active:scale-90 flex items-center justify-center transition-all shadow-[0_4px_12px_rgba(236,72,153,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] touch-manipulation"
                >
                  <SkipForward className="w-5 h-5 fill-current ml-0.5" />
                </button>

                <button
                  type="button"
                  onClick={cycleRepeat}
                  aria-label={`Repeat mode: ${repeatMode}`}
                  className={`relative w-9 h-9 min-[380px]:w-10 min-[380px]:h-10 rounded-full flex items-center justify-center transition-all active:scale-90 touch-manipulation ${
                    repeatMode !== "off"
                      ? "bg-pink-100/90 border border-pink-300/90 text-[#DB2777] shadow-[0_2px_10px_rgba(236,72,153,0.2)]"
                      : "text-[#EC4899]/55 hover:text-[#EC4899] hover:bg-pink-50/80"
                  }`}
                >
                  <RepeatIcon className="w-4 h-4 min-[380px]:w-[18px] min-[380px]:h-[18px]" />
                  {repeatMode !== "off" && (
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#EC4899]" />
                  )}
                </button>
              </div>
            </AudioAmplifierVisualizer>

            {supportsSoftwareVolume ? (
              <div
                className="flex items-center gap-0.5 min-[380px]:gap-1 w-full rounded-xl bg-white/95 border border-[#EC4899]/45 px-1.5 min-[380px]:px-2 py-1"
                style={{ boxShadow: "inset 0 0 15px rgba(236,72,153,0.08)" }}
              >
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? t.unmute : t.mute}
                  aria-pressed={isMuted}
                  className={`w-11 h-11 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-colors shrink-0 touch-manipulation ${
                    isMuted
                      ? "text-[#BE185D] bg-pink-100/90"
                      : "text-[#EC4899]/85 hover:text-[#EC4899] active:bg-pink-50"
                  }`}
                >
                  <VolumeIcon className="w-[18px] h-[18px]" />
                </button>
                <button
                  type="button"
                  onClick={handleVolumeDown}
                  disabled={effectiveVolume === 0}
                  aria-label={t.volumeDown}
                  className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[#EC4899]/80 hover:text-[#DB2777] active:bg-pink-50 active:scale-90 disabled:opacity-35 disabled:cursor-not-allowed transition-all shrink-0 touch-manipulation"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="flex-1 min-w-0 min-h-[44px] flex items-center px-1">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={effectiveVolume}
                    onChange={(e) =>
                      handleVolumeSliderChange(Number(e.target.value))
                    }
                    aria-label={t.volumeLabel}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={volumePercent}
                    aria-valuetext={`${volumePercent}%`}
                    className="music-slider w-full h-2 rounded-full"
                    style={{ background: sliderBg(volumePercent) }}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleVolumeUp}
                  disabled={!isMuted && volumePercent >= 100}
                  aria-label={t.volumeUp}
                  className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[#EC4899]/80 hover:text-[#DB2777] active:bg-pink-50 active:scale-90 disabled:opacity-35 disabled:cursor-not-allowed transition-all shrink-0 touch-manipulation"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <span
                  aria-live="polite"
                  className={`text-[10px] min-[380px]:text-[11px] font-bold tabular-nums w-8 min-[380px]:w-9 text-right tracking-wider rounded px-1 py-0.5 transition-colors shrink-0 ${
                    isAdjustingVolume
                      ? "bg-pink-100 text-[#BE185D]"
                      : "text-[#EC4899]"
                  }`}
                >
                  {volumePercent}%
                </span>
              </div>
            ) : (
              <div
                className="flex items-center justify-between gap-2.5 w-full rounded-xl bg-white/95 border border-[#EC4899]/45 px-2.5 py-1.5"
                style={{ boxShadow: "inset 0 0 15px rgba(236,72,153,0.08)" }}
              >
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? t.unmute : t.mute}
                  aria-pressed={isMuted}
                  className={`min-h-[44px] min-w-[44px] px-3.5 rounded-full border flex items-center justify-center gap-1.5 text-[12px] font-bold transition-all active:scale-95 shrink-0 touch-manipulation ${
                    isMuted
                      ? "bg-[#EC4899] text-white border-[#DB2777] shadow-[0_4px_12px_rgba(236,72,153,0.3)]"
                      : "bg-pink-50/80 text-[#DB2777] border-pink-200/90 active:bg-pink-100"
                  }`}
                >
                  <VolumeIcon className="w-[18px] h-[18px] shrink-0" />
                  <span>{isMuted ? t.muted : t.mute}</span>
                </button>
                <p className="text-[11px] leading-snug text-[#7D6680] font-medium flex-1 text-right">
                  {t.iosVolumeHint}
                </p>
              </div>
            )}

            <div className="hidden [@media(min-height:820px)]:block text-center text-[9px] text-[#EC4899]/40 tracking-widest pb-0.5">
              <span className="animate-pulse">▮</span> root@player:~#
            </div>
          </div>
        </div>
      )}
    </>
  );
}
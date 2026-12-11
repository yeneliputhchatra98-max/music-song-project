"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Heart,
  ListPlus,
  Loader2,
  Pause,
  Pencil,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";
import { formatTime } from "@/lib/format";

export function MusicPlayer() {
  const {
    currentSong,
    isPlaying,
    isLoading,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    repeatMode,
    audioError,
    togglePlay,
    playNext,
    playPrevious,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    isFavorite,
    toggleFavorite,
    openAddToPlaylist,
    openEditSong,
    showToast,
    t,
  } = useMusic();

  const [isExpandedMobile, setIsExpandedMobile] = useState(false);

  if (!currentSong) return null;

  const progressPercent =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const effectiveVolume = isMuted ? 0 : volume;
  const volumePercent = Math.round(effectiveVolume * 100);
  const favorited = isFavorite(currentSong.id);

  const VolumeIcon =
    effectiveVolume === 0 ? VolumeX : effectiveVolume < 0.5 ? Volume1 : Volume2;

  const RepeatIcon = repeatMode === "one" ? Repeat1 : Repeat;

  const handleToggleFavorite = () => {
    toggleFavorite(currentSong.id);
    showToast(
      favorited
        ? t.toastRemovedFavorite(currentSong.title)
        : t.toastAddedFavorite(currentSong.title)
    );
  };

  return (
    <>
      {/* ==================== DESKTOP FIXED BOTTOM PLAYER ==================== */}
      <div
        role="region"
        aria-label="Music player"
        className="hidden md:block fixed bottom-0 inset-x-0 z-40 h-[88px] bg-white/92 backdrop-blur-xl border-t border-pink-200/80 shadow-[0_-8px_30px_rgba(236,72,153,0.08)] px-5 lg:px-7"
      >
        <div className="h-full max-w-[1600px] mx-auto grid grid-cols-[minmax(200px,1fr)_minmax(340px,1.5fr)_minmax(180px,1fr)] items-center gap-4">
          {/* Left: Song info + Favorite */}
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative w-13 h-13 rounded-xl overflow-hidden bg-pink-50 shrink-0 shadow-sm ring-1 ring-pink-200/80">
              <img
                src={currentSong.cover}
                alt={currentSong.album}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#1F1523] truncate">
                {currentSong.title}
              </p>
              <p className="text-xs text-[#6B5A6E] truncate mt-0.5">
                {currentSong.artist}
              </p>
              {audioError && (
                <p className="text-[11px] text-rose-500 truncate mt-0.5">
                  {audioError}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-label={favorited ? t.removeFromFavorites : t.addToFavorites}
              title={favorited ? t.removeFromFavorites : t.addToFavorites}
              className={`p-2 rounded-full transition-all cursor-pointer shrink-0 ${
                favorited
                  ? "text-pink-500 hover:scale-110"
                  : "text-[#8C7A8F] hover:text-pink-600 hover:bg-pink-50"
              }`}
            >
              <Heart
                className="w-[18px] h-[18px]"
                fill={favorited ? "currentColor" : "none"}
              />
            </button>
          </div>

          {/* Center: Transport controls + Progress scrubber */}
          <div className="flex flex-col items-center justify-center gap-1.5 max-w-xl w-full mx-auto">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={toggleShuffle}
                aria-label="Toggle shuffle"
                aria-pressed={isShuffle}
                title={isShuffle ? "Shuffle on" : "Shuffle off"}
                className={`relative p-1.5 rounded-full transition-colors cursor-pointer ${
                  isShuffle
                    ? "text-pink-600"
                    : "text-[#8C7A8F] hover:text-[#1F1523]"
                }`}
              >
                <Shuffle className="w-4 h-4" />
                {isShuffle && (
                  <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-pink-500" />
                )}
              </button>

              <button
                type="button"
                onClick={playPrevious}
                aria-label="Previous track"
                title="Previous"
                className="p-1.5 rounded-full text-[#3D2E42] hover:text-pink-600 hover:scale-105 transition-all cursor-pointer"
              >
                <SkipBack className="w-5 h-5 fill-current" />
              </button>

              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause" : "Play"}
                title={isPlaying ? "Pause (Space)" : "Play (Space)"}
                className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 active:scale-95 text-white flex items-center justify-center shadow-lg shadow-pink-500/30 transition-all cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={playNext}
                aria-label="Next track"
                title="Next"
                className="p-1.5 rounded-full text-[#3D2E42] hover:text-pink-600 hover:scale-105 transition-all cursor-pointer"
              >
                <SkipForward className="w-5 h-5 fill-current" />
              </button>

              <button
                type="button"
                onClick={cycleRepeat}
                aria-label={`Repeat mode: ${repeatMode}`}
                title={`Repeat: ${repeatMode}`}
                className={`relative p-1.5 rounded-full transition-colors cursor-pointer ${
                  repeatMode !== "off"
                    ? "text-pink-600"
                    : "text-[#8C7A8F] hover:text-[#1F1523]"
                }`}
              >
                <RepeatIcon className="w-4 h-4" />
                {repeatMode !== "off" && (
                  <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-pink-500" />
                )}
              </button>
            </div>

            <div className="w-full flex items-center gap-2.5">
              <span className="text-[11px] font-medium tabular-nums text-[#7D6680] w-9 text-right">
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
                style={{
                  background: `linear-gradient(to right, #EC4899 ${progressPercent}%, rgba(236,72,153,0.18) ${progressPercent}%)`,
                }}
              />
              <span className="text-[11px] font-medium tabular-nums text-[#7D6680] w-9">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* Right: Edit + Add to playlist + Volume */}
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => openEditSong(currentSong)}
              aria-label={t.editSong}
              title={t.editSong}
              className="p-2 rounded-full text-[#7D6680] hover:text-pink-600 hover:bg-pink-50 transition-colors cursor-pointer"
            >
              <Pencil className="w-[17px] h-[17px]" />
            </button>
            <button
              type="button"
              onClick={() => openAddToPlaylist(currentSong)}
              aria-label={t.addToPlaylist}
              title={t.addToPlaylist}
              className="p-2 rounded-full text-[#7D6680] hover:text-pink-600 hover:bg-pink-50 transition-colors cursor-pointer"
            >
              <ListPlus className="w-[18px] h-[18px]" />
            </button>

            <div className="flex items-center gap-2 w-32 lg:w-36">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute" : "Mute"}
                title={isMuted ? "Unmute" : "Mute"}
                className="p-1.5 rounded-full text-[#7D6680] hover:text-pink-600 transition-colors cursor-pointer"
              >
                <VolumeIcon className="w-[18px] h-[18px]" />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={effectiveVolume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Volume"
                className="music-slider flex-1 h-1.5 rounded-full"
                style={{
                  background: `linear-gradient(to right, #EC4899 ${volumePercent}%, rgba(236,72,153,0.18) ${volumePercent}%)`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ==================== MOBILE COMPACT MINI-PLAYER ==================== */}
      <div
        role="region"
        aria-label="Mini music player"
        className="md:hidden fixed left-2.5 right-2.5 z-40 rounded-2xl bg-white/95 backdrop-blur-xl border border-pink-200/80 shadow-xl shadow-pink-500/15 overflow-hidden"
        style={{ bottom: "calc(68px + env(safe-area-inset-bottom))" }}
      >
        {/* Top thin progress bar */}
        <div className="h-[2.5px] w-full bg-pink-100">
          <div
            className="h-full bg-pink-500 transition-[width] duration-150"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="px-3 py-2 flex items-center gap-2.5">
          {/* Tappable track area to expand full player */}
          <button
            type="button"
            onClick={() => setIsExpandedMobile(true)}
            aria-label="Open full music player"
            className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
          >
            <img
              src={currentSong.cover}
              alt={currentSong.album}
              className="w-10 h-10 rounded-lg object-cover shrink-0 ring-1 ring-pink-200/80"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-[#1F1523] truncate leading-tight">
                {currentSong.title}
              </p>
              <p className="text-[11px] text-[#6B5A6E] truncate mt-0.5 flex items-center gap-1">
                <span className="truncate">{currentSong.artist}</span>
                <ChevronUp className="w-3 h-3 shrink-0 text-[#9A889D]" />
              </p>
            </div>
          </button>

          {/* Quick mobile controls */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
              className={`p-2 rounded-full transition-colors ${
                favorited ? "text-pink-500" : "text-[#8C7A8F]"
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
              className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 text-white flex items-center justify-center active:scale-95 transition-transform shadow-md shadow-pink-500/25"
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
              className="p-2 rounded-full text-[#3D2E42] active:scale-95 transition-transform"
            >
              <SkipForward className="w-[18px] h-[18px] fill-current" />
            </button>
          </div>
        </div>
      </div>

      {/* ==================== MOBILE FULL-SCREEN NOW PLAYING SHEET ==================== */}
      {isExpandedMobile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Now Playing"
          className="md:hidden fixed inset-0 z-50 bg-gradient-to-b from-[#FFF0F6] via-white to-[#FFE4F0] flex flex-col px-6 pt-5 pb-[calc(24px+env(safe-area-inset-bottom))] overflow-y-auto"
        >
          {/* Sheet header */}
          <div className="flex items-center justify-between mb-6">
            <button
              type="button"
              onClick={() => setIsExpandedMobile(false)}
              aria-label="Minimize player"
              className="p-2 -ml-2 rounded-full text-[#6B5A6E] hover:text-[#1F1523] active:bg-pink-100"
            >
              <ChevronDown className="w-6 h-6" />
            </button>
            <div className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-pink-500">
                {t.nowPlaying}
              </p>
              <p className="text-xs font-medium text-[#1F1523] truncate max-w-[200px]">
                {currentSong.album}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openAddToPlaylist(currentSong)}
              aria-label="Add to playlist"
              className="p-2 -mr-2 rounded-full text-[#6B5A6E] hover:text-[#1F1523] active:bg-pink-100"
            >
              <ListPlus className="w-5 h-5" />
            </button>
          </div>

          {/* Large album cover */}
          <div className="w-full max-w-[320px] aspect-square mx-auto rounded-3xl overflow-hidden shadow-2xl shadow-pink-500/20 ring-1 ring-pink-200/80 mb-7">
            <img
              src={currentSong.cover}
              alt={currentSong.album}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Track info + Favorite */}
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-[#1F1523] truncate">
                {currentSong.title}
              </h2>
              <p className="text-sm text-[#6B5A6E] truncate mt-0.5">
                {currentSong.artist}
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
              className={`p-2.5 rounded-full transition-colors ${
                favorited
                  ? "text-pink-600 bg-pink-100"
                  : "text-[#8C7A8F] bg-pink-50"
              }`}
            >
              <Heart
                className="w-5 h-5"
                fill={favorited ? "currentColor" : "none"}
              />
            </button>
          </div>

          {/* Interactive Scrubber */}
          <div className="mb-6">
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.1}
              value={Math.min(currentTime, duration || 1)}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label="Playback progress"
              className="music-slider w-full h-1.5 rounded-full"
              style={{
                background: `linear-gradient(to right, #EC4899 ${progressPercent}%, rgba(236,72,153,0.2) ${progressPercent}%)`,
              }}
            />
            <div className="flex items-center justify-between text-xs font-medium tabular-nums text-[#7D6680] mt-2">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Main transport controls */}
          <div className="flex items-center justify-between max-w-xs w-full mx-auto mb-7">
            <button
              type="button"
              onClick={toggleShuffle}
              aria-label="Toggle shuffle"
              className={`p-2 rounded-full ${
                isShuffle ? "text-pink-600" : "text-[#8C7A8F]"
              }`}
            >
              <Shuffle className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={playPrevious}
              aria-label="Previous track"
              className="p-2.5 text-[#1F1523] active:scale-95 transition-transform"
            >
              <SkipBack className="w-7 h-7 fill-current" />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="w-16 h-16 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 text-white flex items-center justify-center shadow-xl shadow-pink-500/35 active:scale-95 transition-transform"
            >
              {isLoading ? (
                <Loader2 className="w-7 h-7 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-7 h-7 fill-current" />
              ) : (
                <Play className="w-7 h-7 fill-current ml-1" />
              )}
            </button>

            <button
              type="button"
              onClick={playNext}
              aria-label="Next track"
              className="p-2.5 text-[#1F1523] active:scale-95 transition-transform"
            >
              <SkipForward className="w-7 h-7 fill-current" />
            </button>

            <button
              type="button"
              onClick={cycleRepeat}
              aria-label={`Repeat mode: ${repeatMode}`}
              className={`p-2 rounded-full ${
                repeatMode !== "off" ? "text-pink-600" : "text-[#8C7A8F]"
              }`}
            >
              <RepeatIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Mobile Volume slider */}
          <div className="flex items-center gap-3 max-w-xs w-full mx-auto mt-auto">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Unmute" : "Mute"}
              className="text-[#7D6680] p-1"
            >
              <VolumeIcon className="w-5 h-5" />
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={effectiveVolume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Volume"
              className="music-slider flex-1 h-1.5 rounded-full"
              style={{
                background: `linear-gradient(to right, #EC4899 ${volumePercent}%, rgba(236,72,153,0.2) ${volumePercent}%)`,
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}

"use client";

import { Heart, ListPlus, Pause, Pencil, Play, Trash2 } from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";
import { formatTime } from "@/lib/format";
import { Song } from "@/types/music";

interface SongRowProps {
  song: Song;
  index?: number;
  queue?: Song[];
  showAlbum?: boolean;
  showCategory?: boolean;
  onRemoveFromPlaylist?: () => void;
}

export function SongRow({
  song,
  index,
  queue,
  showAlbum = true,
  showCategory = false,
  onRemoveFromPlaylist,
}: SongRowProps) {
  const {
    currentSong,
    isPlaying,
    playSong,
    isFavorite,
    toggleFavorite,
    openAddToPlaylist,
    openEditSong,
    openDeleteSong,
    showToast,
    t,
  } = useMusic();

  const isCurrent = currentSong?.id === song.id;
  const isActivePlaying = isCurrent && isPlaying;
  const favorited = isFavorite(song.id);

  const handlePlay = () => {
    playSong(song, queue);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(song.id);
    showToast(
      favorited
        ? t.toastRemovedFavorite(song.title)
        : t.toastAddedFavorite(song.title)
    );
  };

  const handleAddPlaylist = (e: React.MouseEvent) => {
    e.stopPropagation();
    openAddToPlaylist(song);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    openEditSong(song);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRemoveFromPlaylist?.();
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    openDeleteSong(song);
  };

  return (
    <div
      onClick={handlePlay}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handlePlay();
        }
      }}
      className={`group flex items-center gap-2.5 sm:gap-4 px-2 sm:px-3 py-2 sm:py-2.5 rounded-xl transition-all duration-150 cursor-pointer touch-manipulation ${
        isCurrent
          ? "bg-pink-100/80 ring-1 ring-pink-300"
          : "hover:bg-pink-50/90"
      }`}
    >
      {/* Track index or animated equalizer */}
      {typeof index === "number" && (
        <div className="hidden sm:flex w-6 shrink-0 items-center justify-center">
          {isActivePlaying ? (
            <div
              className="flex items-end gap-[2px] h-3.5"
              aria-label="Playing"
            >
              <span className="w-[3px] h-full bg-pink-500 rounded-full eq-bar-1 origin-bottom" />
              <span className="w-[3px] h-full bg-pink-500 rounded-full eq-bar-2 origin-bottom" />
              <span className="w-[3px] h-full bg-pink-500 rounded-full eq-bar-3 origin-bottom" />
            </div>
          ) : (
            <>
              <span
                className={`text-xs font-medium tabular-nums group-hover:hidden ${
                  isCurrent ? "text-pink-600 font-bold" : "text-[#9A889D]"
                }`}
              >
                {index + 1}
              </span>
              <Play className="w-3.5 h-3.5 text-pink-600 fill-current hidden group-hover:block" />
            </>
          )}
        </div>
      )}

      {/* Cover with hover play overlay */}
      <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-lg overflow-hidden bg-pink-50 shrink-0 ring-1 ring-pink-200/80">
        <img
          src={song.cover}
          alt={song.album}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover"
        />
        <div
          className={`absolute inset-0 bg-pink-950/35 flex items-center justify-center transition-opacity ${
            isCurrent
              ? "opacity-100"
              : "opacity-0 group-hover:opacity-100"
          }`}
        >
          {isActivePlaying ? (
            <Pause className="w-4 h-4 text-white fill-current" />
          ) : (
            <Play className="w-4 h-4 text-white fill-current ml-0.5" />
          )}
        </div>
      </div>

      {/* Title & Artist */}
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-semibold truncate ${
            isCurrent ? "text-pink-600" : "text-[#1F1523]"
          }`}
        >
          {song.title}
        </p>
        <p className="text-xs text-[#6B5A6E] truncate mt-0.5">{song.artist}</p>
      </div>

      {/* Album column (tablet/desktop) */}
      {showAlbum && (
        <div className="hidden lg:block w-40 xl:w-48 min-w-0">
          <p className="text-xs text-[#7D6680] truncate">{song.album}</p>
        </div>
      )}

      {/* Category pill */}
      {showCategory && (
        <div className="hidden sm:block shrink-0">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-pink-100/80 text-pink-700">
            {song.category}
          </span>
        </div>
      )}

      {/* Actions & Duration */}
      <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={handleFavorite}
          aria-label={favorited ? t.removeFromFavorites : t.addToFavorites}
          title={favorited ? t.removeFromFavorites : t.addToFavorites}
          className={`p-1.5 rounded-full transition-colors cursor-pointer touch-manipulation ${
            favorited
              ? "text-pink-500"
              : "text-[#9A889D] hover:text-pink-600 sm:opacity-0 sm:group-hover:opacity-100"
          }`}
        >
          <Heart
            className="w-3.5 h-3.5 sm:w-4 sm:h-4"
            fill={favorited ? "currentColor" : "none"}
          />
        </button>

        <button
          type="button"
          onClick={handleEdit}
          aria-label={t.editSong}
          title={t.editSong}
          className="p-1.5 rounded-full text-[#9A889D] hover:text-pink-600 transition-colors sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer touch-manipulation"
        >
          <Pencil className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        <button
          type="button"
          onClick={handleAddPlaylist}
          aria-label={t.addToPlaylist}
          title={t.addToPlaylist}
          className="p-1.5 rounded-full text-[#9A889D] hover:text-pink-600 transition-colors sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer touch-manipulation"
        >
          <ListPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        {onRemoveFromPlaylist ? (
          <button
            type="button"
            onClick={handleRemove}
            aria-label={t.removeFromPlaylist}
            title={t.removeFromPlaylist}
            className="p-1.5 rounded-full text-[#9A889D] hover:text-rose-500 transition-colors sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer touch-manipulation"
          >
            <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleDelete}
            aria-label={t.deleteSong}
            title={t.deleteSong}
            className="p-1.5 rounded-full text-[#9A889D] hover:text-rose-500 transition-colors sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer touch-manipulation"
          >
            <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        )}

        <span className="hidden min-[420px]:inline-block text-xs font-medium tabular-nums text-[#7D6680] w-9 sm:w-10 text-right">
          {formatTime(song.duration)}
        </span>
      </div>
    </div>
  );
}

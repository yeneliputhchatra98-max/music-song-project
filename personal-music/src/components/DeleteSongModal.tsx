"use client";

import { useState } from "react";
import { Loader2, Trash2, X } from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";

export function DeleteSongModal() {
  const {
    songForDeleteModal,
    closeDeleteSong,
    deleteSong,
    showToast,
    t,
  } = useMusic();

  const [isDeleting, setIsDeleting] = useState(false);

  if (!songForDeleteModal) return null;

  const song = songForDeleteModal;

  const handleClose = () => {
    if (isDeleting) return;
    closeDeleteSong();
  };

  const handleConfirmDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteSong(song.id);
      closeDeleteSong();
      showToast(t.toastDeletedSong(song.title));
    } catch {
      showToast(t.toastFailedDeleteSong);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.deleteSongConfirmTitle}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))] bg-pink-950/35 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-sm max-h-[90dvh] flex flex-col rounded-2xl bg-white border border-pink-200 shadow-2xl shadow-pink-500/20 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-pink-100 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
              <Trash2 className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#1F1523]">
              {t.deleteSongConfirmTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isDeleting}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#7D6680] hover:text-[#1F1523] hover:bg-pink-50 cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto overscroll-contain">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-[#FFF7FA] border border-pink-100">
            <img
              src={song.cover}
              alt={song.album}
              className="w-12 h-12 rounded-lg object-cover shrink-0 ring-1 ring-pink-200"
            />
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#1F1523] truncate">
                {song.title}
              </p>
              <p className="text-xs text-[#6B5A6E] truncate mt-0.5">
                {song.artist}
              </p>
            </div>
          </div>

          <p className="text-sm text-[#6B5A6E] leading-relaxed">
            {t.deleteSongConfirmDesc(song.title)}
          </p>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleClose}
              disabled={isDeleting}
              className="px-4 py-2 rounded-xl text-sm font-medium text-[#6B5A6E] hover:text-[#1F1523] hover:bg-pink-50 transition-colors cursor-pointer disabled:opacity-40"
            >
              {t.cancel}
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 disabled:opacity-50 text-white text-sm font-semibold shadow-md shadow-rose-500/25 transition-colors cursor-pointer"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t.deleting}
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  {t.deleteSong}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ListMusic, X } from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";

export function CreatePlaylistModal() {
  const router = useRouter();
  const {
    isCreatePlaylistOpen,
    closeCreatePlaylist,
    createPlaylist,
    showToast,
    t,
  } = useMusic();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  if (!isCreatePlaylistOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const created = await createPlaylist(name, description);
      setName("");
      setDescription("");
      closeCreatePlaylist();
      showToast(t.toastCreatedPlaylist(created.name));
      router.push(`/playlists/${created.id}`);
    } catch {
      showToast(t.toastFailedCreatePlaylist);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Create playlist"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))] bg-pink-950/30 backdrop-blur-sm"
      onClick={closeCreatePlaylist}
    >
      <div
        className="w-full max-w-md max-h-[90dvh] flex flex-col rounded-2xl bg-white border border-pink-200 shadow-2xl shadow-pink-500/15 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-pink-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center">
              <ListMusic className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#1F1523]">
              {t.createPlaylistModalTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={closeCreatePlaylist}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#7D6680] hover:text-[#1F1523] hover:bg-pink-50 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto overscroll-contain">
          <div>
            <label
              htmlFor="playlist-name"
              className="block text-xs font-semibold uppercase tracking-wider text-[#7D6680] mb-1.5"
            >
              {t.playlistNameLabel}
            </label>
            <input
              id="playlist-name"
              type="text"
              autoFocus
              required
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.playlistNamePlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8FA] border border-pink-200 text-sm text-[#1F1523] placeholder-[#9A889D] focus:outline-none focus:border-pink-400"
            />
          </div>

          <div>
            <label
              htmlFor="playlist-desc"
              className="block text-xs font-semibold uppercase tracking-wider text-[#7D6680] mb-1.5"
            >
              {t.playlistDescLabel}
            </label>
            <textarea
              id="playlist-desc"
              rows={2}
              maxLength={140}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.playlistDescPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8FA] border border-pink-200 text-sm text-[#1F1523] placeholder-[#9A889D] focus:outline-none focus:border-pink-400 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={closeCreatePlaylist}
              className="px-4 py-2 rounded-xl text-sm font-medium text-[#6B5A6E] hover:text-[#1F1523] hover:bg-pink-50 transition-colors cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 disabled:opacity-40 text-white text-sm font-semibold shadow-md shadow-pink-500/20 transition-colors cursor-pointer"
            >
              {t.createPlaylist}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

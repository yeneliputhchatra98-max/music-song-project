"use client";

import { useState } from "react";
import { Check, ListMusic, Plus, X } from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";

export function AddToPlaylistModal() {
  const {
    songForPlaylistModal,
    closeAddToPlaylist,
    playlists,
    addSongToPlaylist,
    removeSongFromPlaylist,
    createPlaylist,
    showToast,
    t,
  } = useMusic();

  const [quickName, setQuickName] = useState("");

  if (!songForPlaylistModal) return null;

  const song = songForPlaylistModal;

  const handleToggleInPlaylist = (
    playlistId: string,
    playlistName: string,
    alreadyIn: boolean
  ) => {
    if (alreadyIn) {
      removeSongFromPlaylist(playlistId, song.id);
      showToast(t.toastRemovedFromPlaylist(playlistName));
    } else {
      addSongToPlaylist(playlistId, song.id);
      showToast(t.toastAddedToPlaylist(playlistName));
    }
  };

  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName.trim()) return;
    try {
      const created = await createPlaylist(quickName.trim());
      addSongToPlaylist(created.id, song.id);
      setQuickName("");
      showToast(t.toastCreatedAndAdded(created.name));
    } catch {
      showToast(t.toastFailedCreatePlaylist);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add song to playlist"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))] bg-pink-950/30 backdrop-blur-sm"
      onClick={closeAddToPlaylist}
    >
      <div
        className="w-full max-w-md max-h-[90dvh] flex flex-col rounded-2xl bg-white border border-pink-200 shadow-2xl shadow-pink-500/15 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-pink-100 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={song.cover}
              alt={song.album}
              className="w-10 h-10 rounded-lg object-cover shrink-0 ring-1 ring-pink-200"
            />
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#1F1523] truncate">
                {t.addToPlaylist}
              </h3>
              <p className="text-xs text-[#6B5A6E] truncate">
                {song.title} · {song.artist}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAddToPlaylist}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#7D6680] hover:text-[#1F1523] hover:bg-pink-50 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Playlist list */}
        <div className="p-4 flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-1.5">
          {playlists.length === 0 ? (
            <p className="text-sm text-[#6B5A6E] text-center py-6">
              {t.noPlaylistsModal}
            </p>
          ) : (
            playlists.map((pl) => {
              const inPlaylist = pl.songIds.includes(song.id);
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() =>
                    handleToggleInPlaylist(pl.id, pl.name, inPlaylist)
                  }
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    inPlaylist
                      ? "bg-pink-100/90 border border-pink-300 text-[#1F1523]"
                      : "bg-[#FFF8FA] border border-pink-100 hover:bg-pink-50 text-[#3D2E42]"
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <ListMusic
                      className={`w-4 h-4 shrink-0 ${
                        inPlaylist ? "text-pink-600" : "text-[#9A889D]"
                      }`}
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium truncate">
                        {pl.name}
                      </span>
                      <span className="block text-[11px] text-[#7D6680]">
                        {pl.songIds.length}{" "}
                        {pl.songIds.length === 1 ? t.songSingular : t.songPlural}
                      </span>
                    </span>
                  </span>
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                      inPlaylist
                        ? "bg-pink-500 text-white"
                        : "border border-pink-300 text-transparent"
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Quick create new playlist */}
        <form
          onSubmit={handleQuickCreate}
          className="p-4 border-t border-pink-100 bg-[#FFF8FA] flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={quickName}
            onChange={(e) => setQuickName(e.target.value)}
            placeholder={t.newPlaylistNamePlaceholder}
            className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-white border border-pink-200 text-sm text-[#1F1523] placeholder-[#9A889D] focus:outline-none focus:border-pink-400"
          />
          <button
            type="submit"
            disabled={!quickName.trim()}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            {t.create}
          </button>
        </form>
      </div>
    </div>
  );
}

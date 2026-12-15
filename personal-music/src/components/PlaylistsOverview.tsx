"use client";

import Link from "next/link";
import { ListMusic, Play, Plus, Trash2 } from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";
import { formatCollectionDuration } from "@/lib/format";
import { Song } from "@/types/music";
import { PlaylistArtwork } from "./PlaylistArtwork";

export function PlaylistsOverview() {
  const {
    getSongById,
    playlists,
    openCreatePlaylist,
    deletePlaylist,
    playQueue,
    showToast,
    t,
  } = useMusic();

  const handlePlayPlaylist = (e: React.MouseEvent, songIds: string[]) => {
    e.preventDefault();
    e.stopPropagation();
    const tracks = songIds
      .map((id) => getSongById(id))
      .filter((s): s is Song => Boolean(s));
    if (tracks.length === 0) {
      showToast(t.toastPlaylistEmpty);
      return;
    }
    playQueue(tracks, 0);
  };

  const handleDelete = (
    e: React.MouseEvent,
    playlistId: string,
    playlistName: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    deletePlaylist(playlistId);
    showToast(t.toastDeletedPlaylist(playlistName));
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-pink-500 mb-1">
            {t.curatedMixes}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1F1523]">
            {t.navPlaylists}
          </h1>
          <p className="text-sm text-[#6B5A6E] mt-1">
            {t.playlistsSubtitle(playlists.length)}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreatePlaylist}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 active:scale-95 text-white text-sm font-bold shadow-lg shadow-pink-500/25 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" strokeWidth={2.6} />
          {t.newPlaylist}
        </button>
      </div>

      {/* Playlists Grid */}
      {playlists.length === 0 ? (
        <div className="rounded-3xl bg-white/90 border border-pink-200/70 shadow-sm py-16 px-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-pink-100 text-pink-500 flex items-center justify-center mx-auto mb-4">
            <ListMusic className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-[#1F1523]">{t.noPlaylistsTitle}</h2>
          <p className="text-sm text-[#6B5A6E] mt-1 max-w-sm mx-auto">
            {t.noPlaylistsDesc}
          </p>
          <button
            type="button"
            onClick={openCreatePlaylist}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white text-sm font-bold shadow-md shadow-pink-500/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t.createPlaylist}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
          {playlists.map((pl) => {
            const totalDuration = pl.songIds.reduce(
              (acc, id) => acc + (getSongById(id)?.duration ?? 0),
              0
            );
            return (
              <Link
                key={pl.id}
                href={`/playlists/${pl.id}`}
                className="group flex flex-col p-3 sm:p-4 rounded-2xl bg-white/90 hover:bg-pink-50/90 border border-pink-200/70 shadow-sm transition-all duration-200 touch-manipulation"
              >
                <div className="relative mb-2.5 sm:mb-3.5">
                  <PlaylistArtwork
                    songIds={pl.songIds}
                    className="w-full aspect-square rounded-xl shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={(e) => handlePlayPlaylist(e, pl.songIds)}
                    aria-label={`Play ${pl.name}`}
                    className="absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-pink-500 hover:bg-pink-600 text-white flex items-center justify-center shadow-lg shadow-pink-500/35 opacity-95 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all cursor-pointer touch-manipulation"
                  >
                    <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
                  </button>
                </div>

                <div className="flex items-start justify-between gap-1.5 sm:gap-2">
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-bold text-[#1F1523] truncate">
                      {pl.name}
                    </h2>
                    <p className="text-[11px] sm:text-xs text-[#6B5A6E] line-clamp-2 mt-0.5 sm:mt-1 min-h-[1.75rem] sm:min-h-[2rem]">
                      {pl.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleDelete(e, pl.id, pl.name)}
                    aria-label={`Delete playlist ${pl.name}`}
                    title="Delete playlist"
                    className="p-1 sm:p-1.5 rounded-lg text-[#9A889D] hover:text-rose-500 hover:bg-rose-50 transition-colors shrink-0 cursor-pointer touch-manipulation"
                  >
                    <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>

                <div className="mt-3 pt-3 border-t border-pink-100 flex items-center justify-between text-xs text-[#7D6680]">
                  <span>
                    {pl.songIds.length}{" "}
                    {pl.songIds.length === 1 ? t.songSingular : t.songPlural}
                  </span>
                  <span className="tabular-nums">
                    {formatCollectionDuration(totalDuration)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Play,
  Plus,
  Search,
  Shuffle,
  Trash2,
} from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";
import { formatCollectionDuration, formatTime } from "@/lib/format";
import { Song } from "@/types/music";
import { PlaylistArtwork } from "./PlaylistArtwork";
import { SongRow } from "./SongRow";

export function PlaylistDetailView() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    allSongs,
    getSongById,
    playlists,
    deletePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    playQueue,
    showToast,
    t,
  } = useMusic();

  const [addSearch, setAddSearch] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const playlist = useMemo(
    () => playlists.find((pl) => pl.id === params.id),
    [playlists, params.id]
  );

  const playlistSongs = useMemo(() => {
    if (!playlist) return [];
    return playlist.songIds
      .map((id) => getSongById(id))
      .filter((s): s is Song => Boolean(s));
  }, [playlist, getSongById]);

  const availableSongs = useMemo(() => {
    if (!playlist) return [];
    const q = addSearch.trim().toLowerCase();
    return allSongs.filter((song) => {
      if (playlist.songIds.includes(song.id)) return false;
      if (!q) return true;
      return `${song.title} ${song.artist} ${song.album} ${song.category}`
        .toLowerCase()
        .includes(q);
    });
  }, [addSearch, allSongs, playlist]);

  if (!playlist) {
    return (
      <div className="rounded-3xl bg-white/90 border border-pink-200/70 shadow-sm py-16 px-6 text-center space-y-4">
        <h1 className="text-xl font-bold text-[#1F1523]">{t.playlistNotFound}</h1>
        <p className="text-sm text-[#6B5A6E]">
          {t.playlistNotFoundDesc}
        </p>
        <Link
          href="/playlists"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white text-sm font-bold shadow-md shadow-pink-500/20"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.backToPlaylists}
        </Link>
      </div>
    );
  }

  const totalDuration = playlistSongs.reduce((acc, s) => acc + s.duration, 0);

  const handleDelete = () => {
    const deletedName = playlist.name;
    deletePlaylist(playlist.id);
    showToast(t.toastDeletedPlaylist(deletedName));
    router.push("/playlists");
  };

  return (
    <div className="space-y-8">
      {/* Back navigation */}
      <Link
        href="/playlists"
        className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#7D6680] hover:text-pink-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.allPlaylists}
      </Link>

      {/* Playlist Hero */}
      <header className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-white via-[#FFF0F6] to-[#FFDCEB] border border-pink-200/80 shadow-sm p-4 sm:p-7 flex flex-col sm:flex-row gap-4 sm:gap-6 items-start sm:items-end">
        <PlaylistArtwork
          songIds={playlist.songIds}
          className="w-28 h-28 sm:w-44 sm:h-44 rounded-2xl shrink-0 shadow-xl shadow-pink-500/15"
        />

        <div className="flex-1 min-w-0 w-full space-y-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-pink-600">
              {t.playlistLabel}
            </p>
            <h1 className="text-xl sm:text-4xl font-extrabold tracking-tight text-[#1F1523] mt-1 break-words">
              {playlist.name}
            </h1>
            <p className="text-sm text-[#6B5A6E] mt-1.5">
              {playlist.description}
            </p>
            <p className="text-xs font-medium text-[#8C7A8F] mt-2">
              {playlistSongs.length}{" "}
              {playlistSongs.length === 1 ? t.songSingular : t.songPlural} ·{" "}
              {formatCollectionDuration(totalDuration)}
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap pt-1">
            <button
              type="button"
              disabled={playlistSongs.length === 0}
              onClick={() => playQueue(playlistSongs, 0)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 disabled:opacity-40 text-white text-sm font-bold shadow-md shadow-pink-500/20 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {t.play}
            </button>

            <button
              type="button"
              disabled={playlistSongs.length === 0}
              onClick={() => playQueue(playlistSongs, 0, true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-pink-50 disabled:opacity-40 border border-pink-200 text-[#1F1523] text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <Shuffle className="w-4 h-4 text-pink-500" />
              {t.shuffle}
            </button>

            {confirmDelete ? (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-50 border border-rose-300">
                <span className="text-xs font-medium text-rose-700">
                  {t.deleteConfirm}
                </span>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="text-xs font-bold text-rose-600 hover:text-rose-800 cursor-pointer"
                >
                  {t.confirm}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="text-xs text-[#6B5A6E] hover:text-[#1F1523] cursor-pointer"
                >
                  {t.cancel}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-xs sm:text-sm font-medium text-[#7D6680] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                {t.deletePlaylist}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Tracks in Playlist */}
      <section aria-label="Playlist tracks">
        {playlistSongs.length === 0 ? (
          <div className="rounded-2xl bg-white/90 border border-dashed border-pink-300 py-10 px-6 text-center">
            <p className="text-base font-semibold text-[#1F1523]">
              {t.playlistEmptyTitle}
            </p>
            <p className="text-sm text-[#6B5A6E] mt-1">
              {t.playlistEmptyDesc}
            </p>
          </div>
        ) : (
          <div className="rounded-2xl bg-white/85 backdrop-blur-sm border border-pink-200/70 shadow-sm p-2 sm:p-3 space-y-0.5">
            {playlistSongs.map((song, idx) => (
              <SongRow
                key={song.id}
                song={song}
                index={idx}
                queue={playlistSongs}
                showAlbum
                onRemoveFromPlaylist={() => {
                  removeSongFromPlaylist(playlist.id, song.id);
                  showToast(t.toastRemovedFromPlaylist(playlist.name));
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Add Songs to Playlist Section */}
      <section className="space-y-4 pt-2 border-t border-pink-200/70">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#1F1523]">
              {t.addSongsToPlaylist}
            </h2>
            <p className="text-xs text-[#6B5A6E] mt-0.5">
              {t.addSongsToPlaylistDesc}
            </p>
          </div>

          <div className="relative sm:w-64">
            <Search className="w-4 h-4 text-[#9A889D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={addSearch}
              onChange={(e) => setAddSearch(e.target.value)}
              placeholder={t.findSongsPlaceholder}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-pink-200/80 text-base sm:text-sm text-[#1F1523] placeholder-[#9A889D] focus:outline-none focus:border-pink-400 shadow-sm"
            />
          </div>
        </div>

        {availableSongs.length === 0 ? (
          <p className="text-sm text-[#7D6680] py-4">
            {addSearch
              ? t.noAvailableSongsSearch
              : t.allSongsAlreadyInPlaylist}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {availableSongs.map((song) => (
              <div
                key={song.id}
                className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-white/90 hover:bg-pink-50 border border-pink-200/60 shadow-sm transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={song.cover}
                    alt={song.album}
                    loading="lazy"
                    decoding="async"
                    className="w-10 h-10 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1F1523] truncate">
                      {song.title}
                    </p>
                    <p className="text-xs text-[#6B5A6E] truncate">
                      {song.artist} · {formatTime(song.duration)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addSongToPlaylist(playlist.id, song.id);
                    showToast(t.toastAddedToPlaylist(playlist.name));
                  }}
                  aria-label={`Add ${song.title} to ${playlist.name}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-pink-50 hover:bg-pink-500 text-pink-700 hover:text-white border border-pink-200 hover:border-pink-500 text-xs font-semibold transition-colors shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.add}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

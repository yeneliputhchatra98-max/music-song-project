"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Heart, Play, Shuffle } from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";
import { formatCollectionDuration } from "@/lib/format";
import { Song } from "@/types/music";
import { SongRow } from "./SongRow";

export function FavoritesView() {
  const { favoriteIds, playQueue, getSongById, t } = useMusic();

  const favoriteSongs = useMemo(
    () =>
      favoriteIds
        .map((id) => getSongById(id))
        .filter((s): s is Song => Boolean(s)),
    [favoriteIds, getSongById]
  );

  const totalDuration = useMemo(
    () => favoriteSongs.reduce((acc, s) => acc + s.duration, 0),
    [favoriteSongs]
  );

  return (
    <div className="space-y-7">
      {/* Hero Banner */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-[#FFEBF3] to-[#FFD4E6] border border-pink-200/80 shadow-sm p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end gap-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 rounded-full bg-pink-400/25 blur-3xl"
        />

        <div className="w-24 h-24 sm:w-36 sm:h-36 rounded-2xl bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center shrink-0 shadow-xl shadow-pink-500/25">
          <Heart className="w-11 h-11 sm:w-16 sm:h-16 text-white fill-current" />
        </div>

        <div className="relative flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-pink-600">
            {t.collection}
          </p>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1F1523] mt-1">
            {t.favoriteSongs}
          </h1>
          <p className="text-sm text-[#6B5A6E] mt-1.5">
            {favoriteSongs.length}{" "}
            {favoriteSongs.length === 1 ? t.songSingular : t.songPlural} ·{" "}
            {formatCollectionDuration(totalDuration)}
          </p>

          <div className="flex items-center gap-2.5 mt-4 flex-wrap">
            <button
              type="button"
              disabled={favoriteSongs.length === 0}
              onClick={() => playQueue(favoriteSongs, 0)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 disabled:opacity-40 text-white text-sm font-bold shadow-lg shadow-pink-500/25 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {t.playFavorites}
            </button>
            <button
              type="button"
              disabled={favoriteSongs.length === 0}
              onClick={() => playQueue(favoriteSongs, 0, true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-pink-50 disabled:opacity-40 border border-pink-200 text-[#1F1523] text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <Shuffle className="w-4 h-4 text-pink-500" />
              {t.shuffle}
            </button>
          </div>
        </div>
      </header>

      {/* Favorites Tracklist */}
      {favoriteSongs.length === 0 ? (
        <div className="rounded-3xl bg-white/90 border border-pink-200/70 shadow-sm py-16 px-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-pink-100 text-pink-500 flex items-center justify-center mx-auto mb-4">
            <Heart className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-[#1F1523]">
            {t.noFavoritesTitle}
          </h2>
          <p className="text-sm text-[#6B5A6E] mt-1 max-w-sm mx-auto">
            {t.noFavoritesDesc}
          </p>
          <Link
            href="/library"
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white text-sm font-bold shadow-md shadow-pink-500/20"
          >
            {t.browseLibrary}
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl bg-white/85 backdrop-blur-sm border border-pink-200/70 shadow-sm p-2 sm:p-3 space-y-0.5">
          {favoriteSongs.map((song, idx) => (
            <SongRow
              key={song.id}
              song={song}
              index={idx}
              queue={favoriteSongs}
              showAlbum
              showCategory
            />
          ))}
        </div>
      )}
    </div>
  );
}

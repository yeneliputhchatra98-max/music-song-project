"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  ListMusic,
  Play,
  Plus,
  Search,
  Shuffle,
  Upload,
  X,
} from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";
import { formatCollectionDuration } from "@/lib/format";
import { LibrarySortOption, MusicCategory } from "@/types/music";
import { SongRow } from "./SongRow";

export function LibraryView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    allSongs,
    categories,
    playQueue,
    playlists,
    openCreatePlaylist,
    openUploadSong,
    t,
  } = useMusic();

  const sortLabels: Record<LibrarySortOption, string> = {
    recent: t.sortRecent,
    "title-asc": t.sortTitleAsc,
    "title-desc": t.sortTitleDesc,
    "artist-asc": t.sortArtistAsc,
  };

  const initialCategory = searchParams.get("category") as MusicCategory | null;
  const artistFilter = searchParams.get("artist");
  const albumFilter = searchParams.get("album");

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [selectedCategory, setSelectedCategory] = useState<
    MusicCategory | "All"
  >(initialCategory || "All");
  const [sortBy, setSortBy] = useState<LibrarySortOption>("recent");

  const filteredSongs = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = allSongs.filter((song) => {
      if (selectedCategory !== "All" && song.category !== selectedCategory) {
        return false;
      }
      if (artistFilter && song.artist !== artistFilter) {
        return false;
      }
      if (albumFilter && song.album !== albumFilter) {
        return false;
      }
      if (q) {
        const hay =
          `${song.title} ${song.artist} ${song.album} ${song.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "recent":
          return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
        case "title-asc":
          return a.title.localeCompare(b.title);
        case "title-desc":
          return b.title.localeCompare(a.title);
        case "artist-asc":
          return (
            a.artist.localeCompare(b.artist) || a.title.localeCompare(b.title)
          );
        default:
          return 0;
      }
    });
  }, [albumFilter, allSongs, artistFilter, query, selectedCategory, sortBy]);

  const totalDuration = useMemo(
    () => filteredSongs.reduce((acc, s) => acc + s.duration, 0),
    [filteredSongs]
  );

  const clearUrlFilters = () => {
    setQuery("");
    setSelectedCategory("All");
    router.replace("/library");
  };

  const hasActiveFilters =
    Boolean(query.trim()) ||
    selectedCategory !== "All" ||
    Boolean(artistFilter) ||
    Boolean(albumFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-pink-500 mb-1">
            {t.yourCollection}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1F1523]">
            {albumFilter
              ? albumFilter
              : artistFilter
              ? artistFilter
              : t.musicLibrary}
          </h1>
          <p className="text-sm text-[#6B5A6E] mt-1">
            {filteredSongs.length}{" "}
            {filteredSongs.length === 1 ? t.songSingular : t.songPlural} ·{" "}
            {formatCollectionDuration(totalDuration)}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            disabled={filteredSongs.length === 0}
            onClick={() => playQueue(filteredSongs, 0)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 disabled:opacity-40 text-white text-sm font-bold shadow-md shadow-pink-500/20 transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            {t.playAll}
          </button>
          <button
            type="button"
            disabled={filteredSongs.length === 0}
            onClick={() => playQueue(filteredSongs, 0, true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-pink-50 disabled:opacity-40 border border-pink-200 text-[#1F1523] text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Shuffle className="w-4 h-4 text-pink-500" />
            {t.shuffle}
          </button>
          <button
            type="button"
            onClick={openUploadSong}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-pink-50 border border-pink-300 text-[#1F1523] text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4 text-pink-500" />
            {t.uploadSong}
          </button>
          <Link
            href="/playlists"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-pink-50 border border-pink-200 text-[#1F1523] text-sm font-semibold shadow-sm transition-colors"
          >
            <ListMusic className="w-4 h-4 text-pink-500" />
            {t.navPlaylists} ({playlists.length})
          </Link>
        </div>
      </div>

      {/* Active Artist/Album URL filter chips */}
      {(artistFilter || albumFilter) && (
        <div className="flex items-center gap-2 flex-wrap">
          {artistFilter && (
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-pink-100 border border-pink-300 text-xs font-semibold text-pink-700">
              {t.artistFilterLabel}: {artistFilter}
              <button
                type="button"
                onClick={clearUrlFilters}
                aria-label="Clear artist filter"
                className="hover:text-pink-900 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
          {albumFilter && (
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-pink-100 border border-pink-300 text-xs font-semibold text-pink-700">
              {t.albumFilterLabel}: {albumFilter}
              <button
                type="button"
                onClick={clearUrlFilters}
                aria-label="Clear album filter"
                className="hover:text-pink-900 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
        </div>
      )}

      {/* Search & Sort Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#9A889D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchLibraryPlaceholder}
            aria-label="Search library songs"
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-pink-200/80 text-sm text-[#1F1523] placeholder-[#9A889D] focus:outline-none focus:border-pink-400 shadow-sm transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9A889D] hover:text-[#1F1523] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort selector */}
        <div className="relative sm:w-52 shrink-0">
          <ArrowUpDown className="w-4 h-4 text-[#9A889D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as LibrarySortOption)}
            aria-label="Sort songs"
            className="w-full appearance-none pl-10 pr-4 py-2.5 rounded-xl bg-white border border-pink-200/80 text-sm font-medium text-[#1F1523] focus:outline-none focus:border-pink-400 shadow-sm cursor-pointer"
          >
            {(Object.keys(sortLabels) as LibrarySortOption[]).map((key) => (
              <option key={key} value={key} className="bg-white text-[#1F1523]">
                {sortLabels[key]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div
        role="tablist"
        aria-label="Filter by music category"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === "All"}
          onClick={() => setSelectedCategory("All")}
          className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            selectedCategory === "All"
              ? "bg-pink-500 text-white shadow-sm shadow-pink-500/25"
              : "bg-white text-[#6B5A6E] border border-pink-200/70 hover:text-pink-600 hover:bg-pink-50"
          }`}
        >
          {t.allCategories}
        </button>

        {categories.map((cat) => {
          const active = selectedCategory === cat.name;
          return (
            <button
              key={cat.name}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? "bg-pink-500 text-white shadow-sm shadow-pink-500/25"
                  : "bg-white text-[#6B5A6E] border border-pink-200/70 hover:text-pink-600 hover:bg-pink-50"
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Songs List */}
      {filteredSongs.length === 0 ? (
        <div className="rounded-2xl bg-white/90 border border-pink-200/70 shadow-sm py-14 px-6 text-center">
          <p className="text-base font-semibold text-[#1F1523]">
            {t.noMatchingSongs}
          </p>
          <p className="text-sm text-[#6B5A6E] mt-1">
            {t.noMatchingSongsDesc}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearUrlFilters}
              className="mt-4 px-4 py-2 rounded-full bg-pink-500 text-white text-sm font-semibold cursor-pointer"
            >
              {t.resetFilters}
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-white/85 backdrop-blur-sm border border-pink-200/70 shadow-sm p-2 sm:p-3 space-y-0.5">
          {filteredSongs.map((song, idx) => (
            <SongRow
              key={song.id}
              song={song}
              index={idx}
              queue={filteredSongs}
              showAlbum
              showCategory
            />
          ))}
        </div>
      )}

      {/* Mobile Quick Playlists Strip */}
      <section className="md:hidden pt-2">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-[#1F1523]">{t.yourPlaylists}</h2>
          <button
            type="button"
            onClick={openCreatePlaylist}
            className="inline-flex items-center gap-1 text-xs font-semibold text-pink-600"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.newShort}
          </button>
        </div>
        <div className="grid grid-cols-1 gap-2">
          {playlists.slice(0, 4).map((pl) => (
            <Link
              key={pl.id}
              href={`/playlists/${pl.id}`}
              className="flex items-center justify-between px-4 py-3 rounded-xl bg-white border border-pink-200/70 shadow-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center shrink-0">
                  <ListMusic className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1F1523] truncate">
                    {pl.name}
                  </p>
                  <p className="text-xs text-[#6B5A6E]">
                    {pl.songIds.length}{" "}
                    {pl.songIds.length === 1 ? t.songSingular : t.songPlural}
                  </p>
                </div>
              </div>
              <span className="text-xs font-medium text-pink-600 shrink-0">
                {t.open}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

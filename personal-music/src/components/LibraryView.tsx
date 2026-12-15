"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  ListMusic,
  Play,
  Plus,
  Search,
  Shuffle,
  Upload,
  X,
} from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";
import { fetchSongPage, type SongPageResult } from "@/lib/api";
import { formatCollectionDuration } from "@/lib/format";
import { MusicCategory } from "@/types/music";
import { SongRow } from "./SongRow";

export function LibraryView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    allSongs,
    catalogVersion,
    categories,
    playQueue,
    playlists,
    openCreatePlaylist,
    openUploadSong,
    t,
  } = useMusic();

  const initialCategory = searchParams.get("category") as MusicCategory | null;
  const artistFilter = searchParams.get("artist");
  const albumFilter = searchParams.get("album");

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [selectedCategory, setSelectedCategory] = useState<
    MusicCategory | "All"
  >(initialCategory || "All");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageData, setPageData] = useState<SongPageResult | null>(null);
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const songsPerPage = 10;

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

    return [...list].sort(
      (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
    );
  }, [albumFilter, allSongs, artistFilter, query, selectedCategory]);

  const totalDuration = useMemo(
    () => filteredSongs.reduce((acc, s) => acc + s.duration, 0),
    [filteredSongs]
  );

  const backendPageCount = pageData?.pagination.totalPages ?? 0;
  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(backendPageCount, 1)
  );
  const pageStart = (safeCurrentPage - 1) * songsPerPage;
  const paginatedSongs = pageData?.songs ?? [];

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) {
        setIsPageLoading((prev) => (pageData ? prev : true));
        setPageError(null);
      }
    });

    fetchSongPage({
      page: currentPage,
      limit: songsPerPage,
      category: selectedCategory === "All" ? undefined : selectedCategory,
      sort: "recent",
      q: query.trim() || undefined,
      artist: artistFilter ?? undefined,
      album: albumFilter ?? undefined,
    })
      .then((result) => {
        if (!cancelled) setPageData(result);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setPageError(
            error instanceof Error ? error.message : "Unable to load songs"
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsPageLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    albumFilter,
    artistFilter,
    catalogVersion,
    currentPage,
    query,
    selectedCategory,
  ]);

  const clearUrlFilters = () => {
    setQuery("");
    setSelectedCategory("All");
    setCurrentPage(1);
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

        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
          <button
            type="button"
            disabled={filteredSongs.length === 0}
            onClick={() => playQueue(filteredSongs, 0)}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 disabled:opacity-40 text-white text-xs sm:text-sm font-bold shadow-md shadow-pink-500/20 transition-all cursor-pointer touch-manipulation"
          >
            <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
            {t.playAll}
          </button>
          <button
            type="button"
            disabled={filteredSongs.length === 0}
            onClick={() => playQueue(filteredSongs, 0, true)}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-white hover:bg-pink-50 disabled:opacity-40 border border-pink-200 text-[#1F1523] text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer touch-manipulation"
          >
            <Shuffle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-pink-500" />
            {t.shuffle}
          </button>
          <button
            type="button"
            onClick={openUploadSong}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-white hover:bg-pink-50 border border-pink-300 text-[#1F1523] text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer touch-manipulation"
          >
            <Upload className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-pink-500" />
            {t.uploadSong}
          </button>
          <Link
            href="/playlists"
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-white hover:bg-pink-50 border border-pink-200 text-[#1F1523] text-xs sm:text-sm font-semibold shadow-sm transition-colors touch-manipulation"
          >
            <ListMusic className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-pink-500" />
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

      {/* Search Control */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#9A889D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setCurrentPage(1);
          }}
          placeholder={t.searchLibraryPlaceholder}
          aria-label="Search library songs"
          className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-pink-200/80 text-base sm:text-sm text-[#1F1523] placeholder-[#9A889D] focus:outline-none focus:border-pink-400 shadow-sm transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCurrentPage(1);
            }}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9A889D] hover:text-[#1F1523] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div
        role="tablist"
        aria-label="Filter by music category"
        className="flex flex-nowrap items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === "All"}
          onClick={() => {
            setSelectedCategory("All");
            setCurrentPage(1);
          }}
          className={`shrink-0 px-3 sm:px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer touch-manipulation ${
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
              onClick={() => {
                setSelectedCategory(cat.name);
                setCurrentPage(1);
              }}
              className={`shrink-0 px-3 sm:px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer touch-manipulation ${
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
      {pageError ? (
        <div className="rounded-2xl bg-white/90 border border-pink-200/70 shadow-sm py-14 px-6 text-center">
          <p className="text-base font-semibold text-[#1F1523]">
            Unable to load songs
          </p>
          <p className="text-sm text-[#6B5A6E] mt-1">{pageError}</p>
        </div>
      ) : isPageLoading ? (
        <div className="rounded-2xl bg-white/90 border border-pink-200/70 shadow-sm py-14 px-6 text-center">
          <p className="text-sm font-semibold text-[#6B5A6E]">
            Loading songs...
          </p>
        </div>
      ) : filteredSongs.length === 0 ? (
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
          {paginatedSongs.map((song, idx) => (
            <SongRow
              key={song.id}
              song={song}
              index={pageStart + idx}
              queue={filteredSongs}
              showAlbum
              showCategory
            />
          ))}
        </div>
      )}

      {backendPageCount > 1 && (
        <nav
          aria-label="Song pagination"
          className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
        >
          <button
            type="button"
            onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
            disabled={safeCurrentPage === 1}
            aria-label="Previous page"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-pink-200/80 text-[#7D6680] hover:text-pink-600 hover:border-pink-300 disabled:opacity-40 disabled:hover:text-[#7D6680] disabled:hover:border-pink-200/80 flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed touch-manipulation"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {Array.from(
            { length: backendPageCount },
            (_, index) => index + 1
          ).map(
            (page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                aria-label={`Page ${page}`}
                aria-current={page === safeCurrentPage ? "page" : undefined}
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer touch-manipulation ${
                  page === safeCurrentPage
                    ? "bg-pink-500 text-white shadow-sm shadow-pink-500/25"
                    : "bg-white border border-pink-200/80 text-[#6B5A6E] hover:text-pink-600 hover:border-pink-300"
                }`}
              >
                {page}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() =>
              setCurrentPage((page) =>
                Math.min(page + 1, backendPageCount)
              )
            }
            disabled={safeCurrentPage === backendPageCount}
            aria-label="Next page"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-pink-200/80 text-[#7D6680] hover:text-pink-600 hover:border-pink-300 disabled:opacity-40 disabled:hover:text-[#7D6680] disabled:hover:border-pink-200/80 flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed touch-manipulation"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </nav>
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

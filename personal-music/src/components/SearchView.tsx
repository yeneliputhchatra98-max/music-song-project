"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Play, Search, X } from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";
import { Song } from "@/types/music";
import { SongRow } from "./SongRow";

export function SearchView() {
  const [query, setQuery] = useState("");
  const { allSongs, albums, artists, categories, getSongById, playQueue, t } =
    useMusic();

  const trimmed = query.trim().toLowerCase();

  const matchingSongs = useMemo(() => {
    if (!trimmed) return [];
    return allSongs.filter((s) =>
      `${s.title} ${s.artist} ${s.album} ${s.category}`
        .toLowerCase()
        .includes(trimmed)
    );
  }, [allSongs, trimmed]);

  const matchingAlbums = useMemo(() => {
    if (!trimmed) return [];
    return albums.filter((a) =>
      `${a.title} ${a.artist} ${a.category}`.toLowerCase().includes(trimmed)
    );
  }, [albums, trimmed]);

  const matchingArtists = useMemo(() => {
    if (!trimmed) return [];
    return artists.filter((a) =>
      `${a.name} ${a.genre}`.toLowerCase().includes(trimmed)
    );
  }, [artists, trimmed]);

  const hasResults =
    matchingSongs.length > 0 ||
    matchingAlbums.length > 0 ||
    matchingArtists.length > 0;

  return (
    <div className="space-y-7">
      {/* Search Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1F1523]">
          {t.searchTitle}
        </h1>
        <p className="text-sm text-[#6B5A6E] mt-1">
          {t.searchSubtitle}
        </p>

        <div className="relative mt-4">
          <Search className="w-5 h-5 text-[#9A889D] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label="Search music"
            className="w-full pl-12 pr-11 py-3.5 rounded-2xl bg-white border border-pink-200/80 text-base text-[#1F1523] placeholder-[#9A889D] focus:outline-none focus:border-pink-400 shadow-sm transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search query"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#9A889D] hover:text-[#1F1523] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Empty Query: Browse Categories & Artists */}
      {!trimmed ? (
        <div className="space-y-8">
          <section>
            <h2 className="text-lg font-bold text-[#1F1523] mb-4">
              {t.browseCategories}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.name}
                  href={`/library?category=${encodeURIComponent(cat.name)}`}
                  className="group relative overflow-hidden rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-white via-[#FFF2F7] to-[#FFE1EE] border border-pink-200/75 hover:border-pink-400 shadow-sm transition-all"
                >
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-full mb-2.5"
                    style={{ backgroundColor: cat.accentTo || "#EC4899" }}
                  />
                  <h3 className="text-base font-bold text-[#1F1523]">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#6B5A6E] mt-1 line-clamp-1">
                    {cat.tagline}
                  </p>
                </Link>
              ))}
            </div>
          </section>

          {artists.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-[#1F1523] mb-4">
                {t.artistsInLibrary}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                {artists.map((artist) => (
                  <Link
                    key={artist.id}
                    href={`/library?artist=${encodeURIComponent(artist.name)}`}
                    className="flex flex-col items-center text-center p-3.5 rounded-2xl bg-white/90 hover:bg-pink-50 border border-pink-200/60 shadow-sm transition-colors"
                  >
                    <img
                      src={artist.avatar}
                      alt={artist.name}
                      loading="lazy"
                      decoding="async"
                      className="w-20 h-20 rounded-full object-cover mb-2.5 ring-2 ring-pink-200/80"
                    />
                    <p className="text-sm font-semibold text-[#1F1523] truncate w-full">
                      {artist.name}
                    </p>
                    <p className="text-xs text-[#7D6680]">{artist.genre}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : !hasResults ? (
        <div className="rounded-2xl bg-white/90 border border-pink-200/70 shadow-sm py-14 px-6 text-center">
          <p className="text-base font-semibold text-[#1F1523]">
            {t.noResultsFor(query)}
          </p>
          <p className="text-sm text-[#6B5A6E] mt-1">
            {t.noResultsDesc}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Songs results */}
          {matchingSongs.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-[#1F1523]">
                  {t.songsHeading} ({matchingSongs.length})
                </h2>
                <button
                  type="button"
                  onClick={() => playQueue(matchingSongs, 0)}
                  className="text-xs sm:text-sm font-semibold text-pink-600 hover:text-pink-700 cursor-pointer"
                >
                  {t.playResults}
                </button>
              </div>
              <div className="rounded-2xl bg-white/85 backdrop-blur-sm border border-pink-200/70 shadow-sm p-2 sm:p-3 space-y-0.5">
                {matchingSongs.map((song, idx) => (
                  <SongRow
                    key={song.id}
                    song={song}
                    index={idx}
                    queue={matchingSongs}
                    showCategory
                  />
                ))}
              </div>
            </section>
          )}

          {/* Albums results */}
          {matchingAlbums.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-[#1F1523] mb-3">{t.albumsHeading}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                {matchingAlbums.map((album) => {
                  const albumSongs = album.songIds
                    .map((id) => getSongById(id))
                    .filter((s): s is Song => Boolean(s));
                  return (
                    <Link
                      key={album.id}
                      href={`/library?album=${encodeURIComponent(album.title)}`}
                      className="group p-3 rounded-2xl bg-white/90 hover:bg-pink-50 border border-pink-200/60 shadow-sm transition-colors"
                    >
                      <div className="relative aspect-square rounded-xl overflow-hidden mb-2.5">
                        <img
                          src={album.cover}
                          alt={album.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            playQueue(albumSongs, 0);
                          }}
                          aria-label={`Play ${album.title}`}
                          className="absolute bottom-2 right-2 w-9 h-9 rounded-full bg-pink-500 text-white flex items-center justify-center opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer touch-manipulation"
                        >
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </button>
                      </div>
                      <p className="text-sm font-semibold text-[#1F1523] truncate">
                        {album.title}
                      </p>
                      <p className="text-xs text-[#6B5A6E] truncate">
                        {album.artist}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Artists results */}
          {matchingArtists.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-[#1F1523] mb-3">{t.artistsHeading}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3.5">
                {matchingArtists.map((artist) => (
                  <Link
                    key={artist.id}
                    href={`/library?artist=${encodeURIComponent(artist.name)}`}
                    className="flex flex-col items-center text-center p-3.5 rounded-2xl bg-white/90 hover:bg-pink-50 border border-pink-200/60 shadow-sm transition-colors"
                  >
                    <img
                      src={artist.avatar}
                      alt={artist.name}
                      loading="lazy"
                      decoding="async"
                      className="w-20 h-20 rounded-full object-cover mb-2.5 ring-2 ring-pink-200/80"
                    />
                    <p className="text-sm font-semibold text-[#1F1523] truncate w-full">
                      {artist.name}
                    </p>
                    <p className="text-xs text-[#7D6680]">{artist.genre}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

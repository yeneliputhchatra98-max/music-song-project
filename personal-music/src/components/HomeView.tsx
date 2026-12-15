"use client";

import { useMemo, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Disc3,
  ListMusic,
  Pause,
  Play,
  Shuffle,
  Sparkles,
  Upload,
} from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";
import { getLocalizedGreeting } from "@/lib/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { SongRow } from "./SongRow";
import { Song } from "@/types/music";

const emptySubscribe = () => () => {};

export function HomeView() {
  const {
    allSongs,
    albums,
    artists,
    categories,
    getSongById,
    currentSong,
    isPlaying,
    playSong,
    playQueue,
    recentlyPlayedIds,
    playlists,
    isCatalogLoading,
    catalogError,
    refreshCatalog,
    openUploadSong,
    lang,
    t,
  } = useMusic();
  const artistsCarouselRef = useRef<HTMLDivElement>(null);

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const greeting = isClient ? getLocalizedGreeting(lang) : t.welcomeBack;

  const recentlyPlayedSongs = useMemo(
    () =>
      recentlyPlayedIds
        .map((id) => getSongById(id))
        .filter((s): s is Song => Boolean(s))
        .slice(0, 6),
    [recentlyPlayedIds, getSongById]
  );

  const recommendedSongs = useMemo(() => allSongs.slice(0, 6), [allSongs]);

  const handlePlayAlbum = (e: React.MouseEvent, songIds: string[]) => {
    e.preventDefault();
    e.stopPropagation();
    const albumSongs = songIds
      .map((id) => getSongById(id))
      .filter((s): s is Song => Boolean(s));
    if (albumSongs.length === 0) return;

    const isAlbumActive = Boolean(
      currentSong && albumSongs.some((s) => s.id === currentSong.id)
    );
    if (isAlbumActive && currentSong) {
      playSong(currentSong, albumSongs);
    } else {
      playQueue(albumSongs, 0);
    }
  };

  const handlePlayArtist = (e: React.MouseEvent, artistName: string) => {
    e.preventDefault();
    e.stopPropagation();
    const artistSongs = allSongs.filter((s) => s.artist === artistName);
    if (artistSongs.length === 0) return;
    playQueue(artistSongs, 0);
  };

  const scrollArtists = (direction: -1 | 1) => {
    artistsCarouselRef.current?.scrollBy({
      left: direction * 320,
      behavior: "smooth",
    });
  };

  return (
    <div className="space-y-7 sm:space-y-11">
      {/* ==================== HERO / PERSONALIZED GREETING ==================== */}
      <header className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-white via-[#FFF0F6] to-[#FFDCEB] border border-pink-200/80 shadow-sm shadow-pink-500/5 p-4 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-pink-400/20 blur-3xl"
        />

        <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="min-w-0">
            {/* Mobile compact brand pill + language switcher */}
            <div className="md:hidden flex items-center justify-between gap-2 mb-3">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/80 border border-pink-200">
                <Disc3 className="w-3.5 h-3.5 text-pink-500" />
                <span className="text-[11px] font-semibold tracking-wide text-[#5B4560]">
                  Aurelia {t.brandSubtitle}
                </span>
              </div>
              <LanguageSwitcher compact />
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#1F1523]">
              {greeting}
            </h1>
            <p className="text-sm sm:text-[15px] text-[#6B5A6E] mt-1.5 max-w-lg">
              {t.heroSubtitle(allSongs.length, playlists.length)}
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 flex-wrap">
            <button
              type="button"
              disabled={allSongs.length === 0}
              onClick={() => playQueue(allSongs, 0, true)}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 disabled:opacity-40 active:scale-95 text-white text-xs sm:text-sm font-bold shadow-lg shadow-pink-500/25 transition-all cursor-pointer touch-manipulation"
            >
              <Shuffle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              {t.shuffleMix}
            </button>
            <button
              type="button"
              onClick={openUploadSong}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-white/90 hover:bg-white border border-pink-200 text-[#1F1523] text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer touch-manipulation"
            >
              <Upload className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-pink-500" />
              {t.uploadSong}
            </button>
            <Link
              href="/playlists"
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-white/90 hover:bg-white border border-pink-200 text-[#1F1523] text-xs sm:text-sm font-semibold shadow-sm transition-colors touch-manipulation"
            >
              <ListMusic className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-pink-500" />
              {t.navPlaylists}
            </Link>
          </div>
        </div>
      </header>

      {/* ==================== EMPTY / ERROR LIBRARY STATE ==================== */}
      {!isCatalogLoading && allSongs.length === 0 && (
        <section className="rounded-3xl bg-white/90 border border-pink-200/70 shadow-sm py-14 px-6 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-pink-100 text-pink-600 flex items-center justify-center mx-auto mb-3">
            <Disc3 className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-[#1F1523]">
            {catalogError ? t.backendErrorTitle : t.emptyLibraryTitle}
          </h2>
          <p className="text-sm text-[#6B5A6E] max-w-md mx-auto">
            {catalogError
              ? t.backendErrorDesc(catalogError)
              : t.emptyLibraryDesc}
          </p>
          {catalogError ? (
            <button
              type="button"
              onClick={() => void refreshCatalog()}
              className="mt-2 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-pink-500 hover:bg-pink-600 text-white text-sm font-bold cursor-pointer"
            >
              {t.retryConnection}
            </button>
          ) : (
            <button
              type="button"
              onClick={openUploadSong}
              className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white text-sm font-bold shadow-md shadow-pink-500/20 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              {t.uploadSong}
            </button>
          )}
        </section>
      )}

      {/* ==================== RECENTLY PLAYED ==================== */}
      {recentlyPlayedSongs.length > 0 && (
        <section aria-labelledby="recently-played-heading">
          <div className="flex items-center justify-between mb-4">
            <h2
              id="recently-played-heading"
              className="text-lg sm:text-xl font-bold tracking-tight text-[#1F1523]"
            >
              {t.recentlyPlayed}
            </h2>
            <Link
              href="/library"
              className="text-xs sm:text-sm font-medium text-[#7D6680] hover:text-pink-600 inline-flex items-center gap-1 transition-colors"
            >
              {t.allTracks}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentlyPlayedSongs.map((song) => {
              const isCurrent = currentSong?.id === song.id;
              const isActivePlaying = isCurrent && isPlaying;
              return (
                <button
                  key={song.id}
                  type="button"
                  onClick={() =>
                    playSong(
                      song,
                      recentlyPlayedSongs.length > 1
                        ? recentlyPlayedSongs
                        : allSongs
                    )
                  }
                  className={`group flex items-center gap-3.5 pr-3.5 rounded-2xl overflow-hidden text-left transition-all duration-200 cursor-pointer border shadow-sm ${
                    isCurrent
                      ? "bg-pink-100/90 border-pink-300"
                      : "bg-white/90 hover:bg-pink-50/90 border-pink-200/60"
                  }`}
                >
                  <img
                    src={song.cover}
                    alt={song.album}
                    loading="lazy"
                    decoding="async"
                    className="w-16 h-16 object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1 py-2">
                    <p
                      className={`text-sm font-semibold truncate ${
                        isCurrent ? "text-pink-600" : "text-[#1F1523]"
                      }`}
                    >
                      {song.title}
                    </p>
                    <p className="text-xs text-[#6B5A6E] truncate mt-0.5">
                      {song.artist}
                    </p>
                  </div>
                  <span
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                      isActivePlaying
                        ? "bg-pink-500 text-white opacity-100 scale-100 shadow-md shadow-pink-500/30"
                        : "bg-pink-500 text-white opacity-95 sm:opacity-0 sm:group-hover:opacity-100 scale-100 sm:scale-90 sm:group-hover:scale-100 shadow-md shadow-pink-500/25"
                    }`}
                  >
                    {isActivePlaying ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== FEATURED ALBUMS ==================== */}
      {albums.length > 0 && (
        <section aria-labelledby="featured-albums-heading">
          <div className="flex items-center justify-between mb-4">
            <h2
              id="featured-albums-heading"
              className="text-lg sm:text-xl font-bold tracking-tight text-[#1F1523]"
            >
              {t.featuredAlbums}
            </h2>
            <Link
              href="/library"
              className="text-xs sm:text-sm font-medium text-[#7D6680] hover:text-pink-600 inline-flex items-center gap-1 transition-colors"
            >
              {t.browseLibrary}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
            {albums.map((album) => {
              const isAlbumPlaying =
                isPlaying &&
                Boolean(currentSong && album.songIds.includes(currentSong.id));
              return (
                <Link
                  key={album.id}
                  href={`/library?album=${encodeURIComponent(album.title)}`}
                  className="group flex flex-col p-3 rounded-2xl bg-white/90 hover:bg-pink-50/90 border border-pink-200/60 shadow-sm transition-all duration-200"
                >
                  <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-pink-50 mb-3 shadow-sm">
                    <img
                      src={album.cover}
                      alt={album.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                    />
                    <button
                      type="button"
                      onClick={(e) => handlePlayAlbum(e, album.songIds)}
                      aria-label={`Play album ${album.title}`}
                      className={`absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-pink-500 hover:bg-pink-600 text-white flex items-center justify-center shadow-lg shadow-pink-500/35 transition-all duration-200 cursor-pointer touch-manipulation ${
                        isAlbumPlaying
                          ? "opacity-100 translate-y-0"
                          : "opacity-95 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0"
                      }`}
                    >
                      {isAlbumPlaying ? (
                        <Pause className="w-4 h-4 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      )}
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-[#1F1523] truncate">
                    {album.title}
                  </p>
                  <p className="text-xs text-[#6B5A6E] truncate mt-0.5">
                    {album.artist} · {album.year}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== RECOMMENDED SONGS ==================== */}
      {recommendedSongs.length > 0 && (
        <section aria-labelledby="recommended-songs-heading">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-pink-500" />
              <h2
                id="recommended-songs-heading"
                className="text-lg sm:text-xl font-bold tracking-tight text-[#1F1523]"
              >
                {t.recommendedSongs}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => playQueue(recommendedSongs, 0)}
              className="text-xs sm:text-sm font-semibold text-pink-600 hover:text-pink-700 transition-colors cursor-pointer"
            >
              {t.playAll}
            </button>
          </div>

          <div className="rounded-2xl bg-white/85 backdrop-blur-sm border border-pink-200/70 shadow-sm p-2 sm:p-3 space-y-0.5">
            {recommendedSongs.map((song, idx) => (
              <SongRow
                key={song.id}
                song={song}
                index={idx}
                queue={recommendedSongs}
                showCategory
              />
            ))}
          </div>
        </section>
      )}

      {/* ==================== POPULAR ARTISTS ==================== */}
      {artists.length > 0 && (
        <section aria-labelledby="popular-artists-heading">
          <div className="flex items-center justify-between mb-4">
            <h2
              id="popular-artists-heading"
              className="text-lg sm:text-xl font-bold tracking-tight text-[#1F1523]"
            >
              {t.popularArtists}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollArtists(-1)}
                aria-label="Previous artists"
                className="w-8 h-8 rounded-full bg-white border border-pink-200/80 text-[#7D6680] hover:text-pink-600 hover:border-pink-300 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollArtists(1)}
                aria-label="Next artists"
                className="w-8 h-8 rounded-full bg-white border border-pink-200/80 text-[#7D6680] hover:text-pink-600 hover:border-pink-300 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <Link
                href="/search"
                className="text-xs sm:text-sm font-medium text-[#7D6680] hover:text-pink-600 inline-flex items-center gap-1 transition-colors"
              >
                {t.explore}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div
            ref={artistsCarouselRef}
            role="region"
            aria-label={t.popularArtists}
            aria-roledescription="carousel"
            tabIndex={0}
            className="flex gap-3.5 sm:gap-4 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-2"
          >
            {artists.map((artist) => (
              <Link
                key={artist.id}
                href={`/library?artist=${encodeURIComponent(artist.name)}`}
                className="group flex-none basis-[72%] sm:basis-[42%] md:basis-[30%] lg:basis-[15.5%] snap-start flex flex-col items-center text-center p-3.5 rounded-2xl bg-white/90 hover:bg-pink-50/90 border border-pink-200/60 shadow-sm transition-all duration-200"
              >
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden mb-3 shadow-md ring-2 ring-pink-200/80 group-hover:ring-pink-400 transition-all">
                  <img
                    src={artist.avatar}
                    alt={artist.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <button
                    type="button"
                    onClick={(e) => handlePlayArtist(e, artist.name)}
                    aria-label={`Play tracks by ${artist.name}`}
                    className="absolute bottom-1 right-1 sm:bottom-1.5 sm:right-1.5 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-pink-500 text-white flex items-center justify-center shadow-md opacity-95 sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all cursor-pointer touch-manipulation"
                  >
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </button>
                </div>
                <p className="text-sm font-semibold text-[#1F1523] truncate w-full">
                  {artist.name}
                </p>
                <p className="text-xs text-[#7D6680] mt-0.5">{artist.genre}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ==================== MUSIC CATEGORIES ==================== */}
      {categories.length > 0 && (
        <section aria-labelledby="categories-heading">
          <div className="flex items-center justify-between mb-4">
            <h2
              id="categories-heading"
              className="text-lg sm:text-xl font-bold tracking-tight text-[#1F1523]"
            >
              {t.musicCategories}
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {categories.map((cat) => {
              const trackCount = allSongs.filter(
                (s) => s.category === cat.name
              ).length;
              return (
                <Link
                  key={cat.name}
                  href={`/library?category=${encodeURIComponent(cat.name)}`}
                  className="group relative overflow-hidden rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-white via-[#FFF2F7] to-[#FFE1EE] border border-pink-200/75 hover:border-pink-400 shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                >
                  <div
                    aria-hidden="true"
                    className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full opacity-25 blur-xl transition-transform duration-300 group-hover:scale-125"
                    style={{ backgroundColor: cat.accentTo || "#EC4899" }}
                  />
                  <div className="relative">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full mb-3"
                      style={{ backgroundColor: cat.accentTo || "#EC4899" }}
                    />
                    <h3 className="text-base sm:text-lg font-bold text-[#1F1523]">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#6B5A6E] mt-1 line-clamp-1">
                      {cat.tagline}
                    </p>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-pink-600/80 mt-3">
                      {trackCount}{" "}
                      {trackCount === 1 ? t.trackSingular : t.trackPlural}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

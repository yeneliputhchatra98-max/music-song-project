"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  apiAddSongToPlaylist,
  apiCreatePlaylist,
  apiDeletePlaylist,
  apiDeleteSong,
  apiRecordPlay,
  apiRemoveSongFromPlaylist,
  apiToggleFavorite,
  fetchSongPage,
  fetchBackendCatalog,
} from "@/lib/api";
import {
  Album,
  Artist,
  CategoryInfo,
  Playlist,
  Song,
} from "@/types/music";

export interface LibraryState {
  allSongs: Song[];
  albums: Album[];
  artists: Artist[];
  categories: CategoryInfo[];
  favoriteIds: string[];
  playlists: Playlist[];
  recentlyPlayedIds: string[];
  isHydrated: boolean;
  isBackendConnected: boolean;
  isCatalogLoading: boolean;
  catalogError: string | null;
  catalogVersion: number;
}

export interface LibraryActions {
  getSongById: (songId: string) => Song | undefined;
  isFavorite: (songId: string) => boolean;
  toggleFavorite: (songId: string) => void;
  createPlaylist: (name: string, description?: string) => Promise<Playlist>;
  deletePlaylist: (playlistId: string) => void;
  addSongToPlaylist: (playlistId: string, songId: string) => void;
  removeSongFromPlaylist: (playlistId: string, songId: string) => void;
  addUploadedSong: (song: Song) => void;
  deleteSong: (songId: string) => Promise<void>;
  recordRecentlyPlayed: (songId: string) => void;
  refreshCatalog: () => Promise<void>;
}

function dedupeById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const item of items) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      result.push(item);
    }
  }
  return result;
}

const DEFAULT_CATEGORIES: CategoryInfo[] = [
  {
    name: "R&B",
    tagline: "Smooth grooves & soulful vibes",
    accentFrom: "#3B1732",
    accentTo: "#EC4899",
  },
  {
    name: "Hip-Hop",
    tagline: "Punchy beats & lyrical flow",
    accentFrom: "#2B1B3D",
    accentTo: "#A855F7",
  },
  {
    name: "Remix",
    tagline: "High-energy club & bass flips",
    accentFrom: "#3D1628",
    accentTo: "#F43F5E",
  },
  {
    name: "Acoustic",
    tagline: "Intimate strings & morning light",
    accentFrom: "#193022",
    accentTo: "#34D399",
  },
];

const ALLOWED_CATEGORY_NAMES = new Set(DEFAULT_CATEGORIES.map((c) => c.name));

function mergeCategories(items: CategoryInfo[]): CategoryInfo[] {
  const byName = new Map<string, CategoryInfo>();
  for (const cat of DEFAULT_CATEGORIES) {
    byName.set(cat.name, cat);
  }
  for (const cat of items) {
    if (ALLOWED_CATEGORY_NAMES.has(cat.name)) {
      byName.set(cat.name, cat);
    }
  }
  return DEFAULT_CATEGORIES.map((c) => byName.get(c.name) ?? c);
}

function dedupeStrings(items: string[]): string[] {
  return Array.from(new Set(items));
}

export function useLibraryState(): LibraryState & LibraryActions {
  const [allSongs, setAllSongs] = useState<Song[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [recentlyPlayedIds, setRecentlyPlayedIds] = useState<string[]>([]);
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const [isCatalogLoading, setIsCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [catalogVersion, setCatalogVersion] = useState(0);

  const backendConnectedRef = useRef(false);
  const loadRequestIdRef = useRef(0);

  const loadFromBackend = useCallback(async () => {
    const requestId = ++loadRequestIdRef.current;
    setIsCatalogLoading(true);
    setCatalogError(null);
    try {
      const catalog = await fetchBackendCatalog();
      if (loadRequestIdRef.current !== requestId) return;

      setAllSongs(dedupeById(catalog.songs));
      setAlbums(dedupeById(catalog.albums));
      setArtists(dedupeById(catalog.artists));
      setCategories(mergeCategories(catalog.categories));
      setPlaylists(dedupeById(catalog.playlists));
      setFavoriteIds(dedupeStrings(catalog.favoriteIds));
      setRecentlyPlayedIds(dedupeStrings(catalog.recentlyPlayedIds));
      backendConnectedRef.current = true;
      setIsBackendConnected(true);
      setCatalogVersion((v) => v + 1);

      if (catalog.songPagination.totalPages > 1) {
        void (async () => {
          const remainingSongs: Song[] = [];
          for (
            let page = 2;
            page <= catalog.songPagination.totalPages;
            page += 1
          ) {
            if (loadRequestIdRef.current !== requestId) return;
            const result = await fetchSongPage({ page, limit: 10 });
            if (loadRequestIdRef.current !== requestId) return;
            remainingSongs.push(...result.songs);
          }
          if (loadRequestIdRef.current !== requestId) return;
          setAllSongs((previous) =>
            dedupeById([...previous, ...remainingSongs])
          );
        })().catch(() => {
          if (loadRequestIdRef.current === requestId) {
            setCatalogError("Could not load the complete song catalog");
          }
        });
      }
    } catch (err) {
      if (loadRequestIdRef.current !== requestId) return;
      backendConnectedRef.current = false;
      setIsBackendConnected(false);
      setCatalogError(
        err instanceof Error ? err.message : "Could not connect to backend API"
      );
    } finally {
      if (loadRequestIdRef.current === requestId) {
        setIsCatalogLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadFromBackend());
    return () => {
      loadRequestIdRef.current += 1;
    };
  }, [loadFromBackend]);

  const getSongById = useCallback(
    (songId: string) => allSongs.find((s) => s.id === songId),
    [allSongs]
  );

  const isFavorite = useCallback(
    (songId: string) => favoriteIds.includes(songId),
    [favoriteIds]
  );

  const toggleFavorite = useCallback(
    (songId: string) => {
      setFavoriteIds((prev) =>
        prev.includes(songId)
          ? prev.filter((id) => id !== songId)
          : [songId, ...prev]
      );

      if (backendConnectedRef.current) {
        apiToggleFavorite(songId)
          .then((res) => setFavoriteIds(dedupeStrings(res.favoriteIds)))
          .catch(() => {
            void loadFromBackend();
          });
      }
    },
    [loadFromBackend]
  );

  const createPlaylist = useCallback(
    async (name: string, description = ""): Promise<Playlist> => {
      const trimmedName = name.trim() || "Untitled Playlist";
      const trimmedDesc =
        description.trim() || "Personal curated mix from your collection.";

      const created = await apiCreatePlaylist(trimmedName, trimmedDesc);
      setPlaylists((prev) => dedupeById([created, ...prev]));
      return created;
    },
    []
  );

  const deletePlaylist = useCallback(
    (playlistId: string) => {
      setPlaylists((prev) => prev.filter((pl) => pl.id !== playlistId));

      if (backendConnectedRef.current) {
        apiDeletePlaylist(playlistId).catch(() => {
          void loadFromBackend();
        });
      }
    },
    [loadFromBackend]
  );

  const addSongToPlaylist = useCallback(
    (playlistId: string, songId: string) => {
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          if (pl.songIds.includes(songId)) return pl;
          return { ...pl, songIds: [...pl.songIds, songId] };
        })
      );

      if (backendConnectedRef.current) {
        apiAddSongToPlaylist(playlistId, songId)
          .then((updated) => {
            setPlaylists((prev) =>
              prev.map((pl) => (pl.id === updated.id ? updated : pl))
            );
          })
          .catch(() => {
            void loadFromBackend();
          });
      }
    },
    [loadFromBackend]
  );

  const removeSongFromPlaylist = useCallback(
    (playlistId: string, songId: string) => {
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          return {
            ...pl,
            songIds: pl.songIds.filter((id) => id !== songId),
          };
        })
      );

      if (backendConnectedRef.current) {
        apiRemoveSongFromPlaylist(playlistId, songId)
          .then((updated) => {
            setPlaylists((prev) =>
              prev.map((pl) => (pl.id === updated.id ? updated : pl))
            );
          })
          .catch(() => {
            void loadFromBackend();
          });
      }
    },
    [loadFromBackend]
  );

  const addUploadedSong = useCallback((song: Song) => {
    setAllSongs((prev) => dedupeById([song, ...prev]));
    setCatalogVersion((v) => v + 1);
  }, []);

  const deleteSong = useCallback(
    async (songId: string) => {
      await apiDeleteSong(songId);
      setAllSongs((prev) => prev.filter((s) => s.id !== songId));
      setFavoriteIds((prev) => prev.filter((id) => id !== songId));
      setRecentlyPlayedIds((prev) => prev.filter((id) => id !== songId));
      setPlaylists((prev) =>
        prev.map((pl) => ({
          ...pl,
          songIds: pl.songIds.filter((id) => id !== songId),
        }))
      );
      setAlbums((prev) =>
        prev
          .map((al) => ({
            ...al,
            songIds: al.songIds.filter((id) => id !== songId),
          }))
          .filter((al) => al.songIds.length > 0)
      );
      setCatalogVersion((v) => v + 1);
      void loadFromBackend();
    },
    [loadFromBackend]
  );

  const recordRecentlyPlayed = useCallback((songId: string) => {
    setRecentlyPlayedIds((prev) =>
      [songId, ...prev.filter((id) => id !== songId)].slice(0, 8)
    );

    if (backendConnectedRef.current) {
      apiRecordPlay(songId)
        .then((ids) => setRecentlyPlayedIds(dedupeStrings(ids)))
        .catch(() => {
          // Keep optimistic state on transient error
        });
    }
  }, []);

  return {
    allSongs,
    albums,
    artists,
    categories,
    favoriteIds,
    playlists,
    recentlyPlayedIds,
    isHydrated: true,
    isBackendConnected,
    isCatalogLoading,
    catalogError,
    catalogVersion,
    getSongById,
    isFavorite,
    toggleFavorite,
    createPlaylist,
    deletePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    addUploadedSong,
    deleteSong,
    recordRecentlyPlayed,
    refreshCatalog: loadFromBackend,
  };
}

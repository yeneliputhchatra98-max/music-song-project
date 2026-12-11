"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  apiAddSongToPlaylist,
  apiCreatePlaylist,
  apiDeletePlaylist,
  apiRecordPlay,
  apiRemoveSongFromPlaylist,
  apiToggleFavorite,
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
}

export interface LibraryActions {
  getSongById: (songId: string) => Song | undefined;
  isFavorite: (songId: string) => boolean;
  toggleFavorite: (songId: string) => void;
  createPlaylist: (name: string, description?: string) => Promise<Playlist>;
  deletePlaylist: (playlistId: string) => void;
  addSongToPlaylist: (playlistId: string, songId: string) => void;
  removeSongFromPlaylist: (playlistId: string, songId: string) => void;
  recordRecentlyPlayed: (songId: string) => void;
  refreshCatalog: () => Promise<void>;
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

  const backendConnectedRef = useRef(false);

  const loadFromBackend = useCallback(async () => {
    setIsCatalogLoading(true);
    setCatalogError(null);
    try {
      const catalog = await fetchBackendCatalog();
      setAllSongs(catalog.songs);
      setAlbums(catalog.albums);
      setArtists(catalog.artists);
      setCategories(catalog.categories);
      setPlaylists(catalog.playlists);
      setFavoriteIds(catalog.favoriteIds);
      setRecentlyPlayedIds(catalog.recentlyPlayedIds);
      backendConnectedRef.current = true;
      setIsBackendConnected(true);
    } catch (err) {
      backendConnectedRef.current = false;
      setIsBackendConnected(false);
      setCatalogError(
        err instanceof Error ? err.message : "Could not connect to backend API"
      );
    } finally {
      setIsCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFromBackend();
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
          .then((res) => setFavoriteIds(res.favoriteIds))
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
      setPlaylists((prev) => [created, ...prev]);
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

  const recordRecentlyPlayed = useCallback((songId: string) => {
    setRecentlyPlayedIds((prev) =>
      [songId, ...prev.filter((id) => id !== songId)].slice(0, 8)
    );

    if (backendConnectedRef.current) {
      apiRecordPlay(songId)
        .then((ids) => setRecentlyPlayedIds(ids))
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
    getSongById,
    isFavorite,
    toggleFavorite,
    createPlaylist,
    deletePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    recordRecentlyPlayed,
    refreshCatalog: loadFromBackend,
  };
}

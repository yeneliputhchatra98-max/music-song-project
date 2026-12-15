import {
  Album,
  Artist,
  CategoryInfo,
  Playlist,
  Song,
} from "@/types/music";

const CONFIGURED_API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"
).replace(/\/$/, "");

export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (
      host &&
      host !== "localhost" &&
      host !== "127.0.0.1" &&
      (CONFIGURED_API_URL.includes("://localhost") ||
        CONFIGURED_API_URL.includes("://127.0.0.1"))
    ) {
      return CONFIGURED_API_URL.replace(
        /:\/\/(localhost|127\.0\.0\.1)/,
        `://${host}`
      );
    }
  }
  return CONFIGURED_API_URL;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

interface RawSong {
  id: number | string;
  title: string;
  artist: string;
  album: string;
  cover: string;
  audioUrl: string;
  duration: number;
  category: string;
  addedAt: string;
}

interface RawAlbum {
  id: number | string;
  title: string;
  artist: string;
  cover: string;
  year: number | null;
  category: string;
  songIds: Array<number | string>;
}

interface RawArtist {
  id: number | string;
  name: string;
  avatar: string;
  genre: string;
  bio: string;
}

interface RawPlaylist {
  id: number | string;
  name: string;
  description: string;
  songIds: Array<number | string>;
  createdAt: string;
}

interface RawCategory {
  id: number | string;
  name: string;
  tagline: string;
  accentFrom: string;
  accentTo: string;
}

export function resolveMediaUrl(url: string): string {
  if (!url) return "/app-icon.svg";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/storage/")) return `${getApiBaseUrl()}${url}`;
  if (url.startsWith("/covers/") || url.startsWith("/artists/")) {
    return `${getApiBaseUrl()}/storage${url}`;
  }
  return url;
}

export function getStreamUrl(songId: string | number): string {
  return `${getApiBaseUrl()}/api/stream/${songId}`;
}

async function apiRequest<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const headers: Record<string, string> = {};
  if (init?.body) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers: {
      ...headers,
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    let message = `API error ${res.status}`;
    try {
      const errBody = (await res.json()) as { message?: string };
      if (errBody.message) message = errBody.message;
    } catch {
      // Ignore JSON parse error
    }
    throw new Error(message);
  }

  const json = (await res.json()) as ApiResponse<T>;
  return json.data;
}

function normalizeSong(raw: RawSong): Song {
  const id = String(raw.id);
  return {
    id,
    title: raw.title,
    artist: raw.artist,
    album: raw.album,
    cover: resolveMediaUrl(raw.cover),
    audioUrl: getStreamUrl(id),
    duration: Number(raw.duration) || 0,
    category: raw.category,
    addedAt: raw.addedAt,
  };
}

function normalizeAlbum(raw: RawAlbum): Album {
  return {
    id: String(raw.id),
    title: raw.title,
    artist: raw.artist,
    cover: resolveMediaUrl(raw.cover),
    year: raw.year ?? new Date().getFullYear(),
    category: raw.category,
    songIds: raw.songIds.map(String),
  };
}

function normalizeArtist(raw: RawArtist): Artist {
  return {
    id: String(raw.id),
    name: raw.name,
    avatar: resolveMediaUrl(raw.avatar),
    genre: raw.genre,
    bio: raw.bio,
  };
}

function normalizePlaylist(raw: RawPlaylist): Playlist {
  return {
    id: String(raw.id),
    name: raw.name,
    description: raw.description,
    songIds: raw.songIds.map(String),
    createdAt: raw.createdAt,
  };
}

function normalizeCategory(raw: RawCategory): CategoryInfo {
  return {
    name: raw.name,
    tagline: raw.tagline,
    accentFrom: raw.accentFrom,
    accentTo: raw.accentTo,
  };
}

export interface BackendCatalogSnapshot {
  songs: Song[];
  songPagination: SongPageResult["pagination"];
  albums: Album[];
  artists: Artist[];
  categories: CategoryInfo[];
  playlists: Playlist[];
  favoriteIds: string[];
  recentlyPlayedIds: string[];
}

export interface SongPageResult {
  songs: Song[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface FetchSongPageOptions {
  page: number;
  limit: number;
  category?: string;
  sort?: string;
  q?: string;
  artist?: string;
  album?: string;
}

export async function fetchSongPage(
  options: FetchSongPageOptions
): Promise<SongPageResult> {
  const params = new URLSearchParams({
    page: String(options.page),
    limit: String(options.limit),
  });

  if (options.category) params.set("category", options.category);
  if (options.sort) params.set("sort", options.sort);
  if (options.q) params.set("q", options.q);
  if (options.artist) params.set("artist", options.artist);
  if (options.album) params.set("album", options.album);

  const data = await apiRequest<{
    songs: RawSong[];
    pagination: SongPageResult["pagination"];
  }>(`/api/songs?${params.toString()}`);

  return {
    songs: data.songs.map(normalizeSong),
    pagination: data.pagination,
  };
}

export async function fetchBackendCatalog(): Promise<BackendCatalogSnapshot> {
  const [songPage, albums, artists, categories, playlists, favorites, recent] =
    await Promise.all([
      fetchSongPage({ page: 1, limit: 10 }),
      apiRequest<RawAlbum[]>("/api/albums"),
      apiRequest<RawArtist[]>("/api/artists"),
      apiRequest<RawCategory[]>("/api/categories"),
      apiRequest<RawPlaylist[]>("/api/playlists"),
      apiRequest<Array<number | string>>("/api/favorites"),
      apiRequest<Array<number | string>>("/api/history/recent?limit=8"),
    ]);

  return {
    songs: songPage.songs,
    songPagination: songPage.pagination,
    albums: albums.map(normalizeAlbum),
    artists: artists.map(normalizeArtist),
    categories: categories.map(normalizeCategory),
    playlists: playlists.map(normalizePlaylist),
    favoriteIds: favorites.map(String),
    recentlyPlayedIds: recent.map(String),
  };
}

export async function apiToggleFavorite(songId: string): Promise<{
  songId: string;
  isFavorite: boolean;
  favoriteIds: string[];
}> {
  const data = await apiRequest<{
    songId: number | string;
    isFavorite: boolean;
    favoriteIds: Array<number | string>;
  }>(`/api/favorites/${encodeURIComponent(songId)}/toggle`, {
    method: "POST",
  });

  return {
    songId: String(data.songId),
    isFavorite: data.isFavorite,
    favoriteIds: data.favoriteIds.map(String),
  };
}

export async function apiCreatePlaylist(
  name: string,
  description?: string
): Promise<Playlist> {
  const data = await apiRequest<RawPlaylist>("/api/playlists", {
    method: "POST",
    body: JSON.stringify({ name, description }),
  });
  return normalizePlaylist(data);
}

export async function apiDeletePlaylist(playlistId: string): Promise<void> {
  await apiRequest<unknown>(`/api/playlists/${encodeURIComponent(playlistId)}`, {
    method: "DELETE",
  });
}

export async function apiAddSongToPlaylist(
  playlistId: string,
  songId: string
): Promise<Playlist> {
  const data = await apiRequest<RawPlaylist>(
    `/api/playlists/${encodeURIComponent(playlistId)}/songs/${encodeURIComponent(songId)}`,
    { method: "POST" }
  );
  return normalizePlaylist(data);
}

export async function apiRemoveSongFromPlaylist(
  playlistId: string,
  songId: string
): Promise<Playlist> {
  const data = await apiRequest<RawPlaylist>(
    `/api/playlists/${encodeURIComponent(playlistId)}/songs/${encodeURIComponent(songId)}`,
    { method: "DELETE" }
  );
  return normalizePlaylist(data);
}

export async function apiRecordPlay(songId: string): Promise<string[]> {
  const data = await apiRequest<Array<number | string>>(
    `/api/history/${encodeURIComponent(songId)}`,
    { method: "POST" }
  );
  return data.map(String);
}

export interface UploadSongPayload {
  audio: File;
  cover?: File | null;
  title?: string;
  artist?: string;
  category?: string;
}

export async function apiUploadSong(payload: UploadSongPayload): Promise<Song> {
  const formData = new FormData();
  formData.append("audio", payload.audio);
  if (payload.cover) {
    formData.append("cover", payload.cover);
  }
  if (payload.title?.trim()) {
    formData.append("title", payload.title.trim());
  }
  if (payload.artist?.trim()) {
    formData.append("artist", payload.artist.trim());
  }
  if (payload.category?.trim()) {
    formData.append("category", payload.category.trim());
  }

  const res = await fetch(`${getApiBaseUrl()}/api/songs`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    let message = `Upload failed (${res.status})`;
    try {
      const errBody = (await res.json()) as { message?: string };
      if (errBody.message) message = errBody.message;
    } catch {
      // Ignore JSON parse error
    }
    throw new Error(message);
  }

  const json = (await res.json()) as ApiResponse<RawSong>;
  return normalizeSong(json.data);
}

export interface UpdateSongPayload {
  title?: string;
  artist?: string;
  category?: string;
  cover?: File | null;
}

export async function apiUpdateSong(
  songId: string,
  payload: UpdateSongPayload
): Promise<Song> {
  const formData = new FormData();
  if (payload.cover) {
    formData.append("cover", payload.cover);
  }
  if (payload.title !== undefined) {
    formData.append("title", payload.title.trim());
  }
  if (payload.artist !== undefined) {
    formData.append("artist", payload.artist.trim());
  }
  if (payload.category !== undefined) {
    formData.append("category", payload.category.trim());
  }

  const res = await fetch(`${getApiBaseUrl()}/api/songs/${encodeURIComponent(songId)}`, {
    method: "PATCH",
    body: formData,
  });

  if (!res.ok) {
    let message = `Update failed (${res.status})`;
    try {
      const errBody = (await res.json()) as { message?: string };
      if (errBody.message) message = errBody.message;
    } catch {
      // Ignore JSON parse error
    }
    throw new Error(message);
  }

  const json = (await res.json()) as ApiResponse<RawSong>;
  return normalizeSong(json.data);
}

export async function apiDeleteSong(songId: string): Promise<void> {
  await apiRequest<unknown>(`/api/songs/${encodeURIComponent(songId)}`, {
    method: "DELETE",
  });
}

import {
  Album,
  Artist,
  CategoryInfo,
  Playlist,
  Song,
} from "@/types/music";

export const CATEGORIES: CategoryInfo[] = [];
export const SONGS: Song[] = [];
export const ALBUMS: Album[] = [];
export const ARTISTS: Artist[] = [];
export const INITIAL_PLAYLISTS: Playlist[] = [];
export const INITIAL_FAVORITE_IDS: string[] = [];
export const INITIAL_RECENT_IDS: string[] = [];

export function getSongById(id: string): Song | undefined {
  return SONGS.find((s) => s.id === id);
}

export interface CategoryInfo {
  id: number;
  name: string;
  tagline: string;
  accentFrom: string;
  accentTo: string;
}

export interface Artist {
  id: number;
  name: string;
  avatar: string;
  genre: string;
  bio: string;
  createdAt: string;
}

export interface Album {
  id: number;
  title: string;
  artistId: number;
  artist: string;
  categoryId: number | null;
  category: string;
  cover: string;
  year: number | null;
  songIds: number[];
  createdAt: string;
}

export interface Song {
  id: number;
  title: string;
  artistId: number;
  artist: string;
  albumId: number | null;
  album: string;
  categoryId: number | null;
  category: string;
  cover: string;
  audioUrl: string;
  duration: number;
  addedAt: string;
}

export interface Playlist {
  id: number;
  name: string;
  description: string;
  songIds: number[];
  createdAt: string;
  updatedAt: string;
}

export type LibrarySortOption =
  | "recent"
  | "title-asc"
  | "title-desc"
  | "artist-asc";

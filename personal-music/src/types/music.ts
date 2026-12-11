export type MusicCategory =
  | "Lo-Fi"
  | "Synthwave"
  | "Ambient"
  | "Electronic"
  | "Chillhop"
  | "Acoustic"
  | (string & {});

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  cover: string;
  audioUrl: string;
  /** Duration in seconds */
  duration: number;
  category: MusicCategory;
  /** ISO date string for sorting by recently added */
  addedAt: string;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  cover: string;
  year: number;
  category: MusicCategory;
  songIds: string[];
}

export interface Artist {
  id: string;
  name: string;
  avatar: string;
  genre: MusicCategory;
  bio: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  songIds: string[];
  createdAt: string;
}

export interface CategoryInfo {
  name: MusicCategory;
  tagline: string;
  accentFrom: string;
  accentTo: string;
}

export type RepeatMode = "off" | "all" | "one";

export type LibrarySortOption =
  | "recent"
  | "title-asc"
  | "title-desc"
  | "artist-asc";

import { AlbumModel, ArtistModel, SongModel } from "../models";
import { Album, Artist, Song } from "../types/music.types";

export interface SearchResult {
  songs: Song[];
  albums: Album[];
  artists: Artist[];
}

export const SearchService = {
  async searchAll(query: string, category?: string): Promise<SearchResult> {
    const trimmed = query.trim();
    const trimmedCategory = category?.trim() || undefined;

    if (!trimmed && !trimmedCategory) {
      return { songs: [], albums: [], artists: [] };
    }

    const [songs, albums, artists] = await Promise.all([
      trimmed
        ? SongModel.search(trimmed, trimmedCategory)
        : SongModel.findAll({ category: trimmedCategory }),
      trimmed ? AlbumModel.search(trimmed) : Promise.resolve([]),
      trimmed ? ArtistModel.search(trimmed) : Promise.resolve([]),
    ]);

    return { songs, albums, artists };
  },
};

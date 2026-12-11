import { FavoriteModel, SongModel } from "../models";
import { ApiError } from "../utils/apiError";

export const FavoriteService = {
  async getFavoriteSongIds(): Promise<number[]> {
    return FavoriteModel.findAllSongIds();
  },

  async toggleFavorite(songId: number): Promise<{
    songId: number;
    isFavorite: boolean;
    favoriteIds: number[];
  }> {
    const song = await SongModel.findById(songId);
    if (!song) {
      throw new ApiError(404, `Song not found: ${songId}`);
    }

    const exists = await FavoriteModel.exists(songId);
    if (exists) {
      await FavoriteModel.remove(songId);
    } else {
      await FavoriteModel.add(songId);
    }

    const favoriteIds = await FavoriteModel.findAllSongIds();
    return {
      songId,
      isFavorite: !exists,
      favoriteIds,
    };
  },
};

import { HistoryModel, SongModel } from "../models";
import { ApiError } from "../utils/apiError";

export const HistoryService = {
  async getRecentlyPlayed(limit = 8): Promise<number[]> {
    const safeLimit = Math.min(Math.max(limit, 1), 50);
    return HistoryModel.findRecentSongIds(safeLimit);
  },

  async recordPlay(songId: number): Promise<number[]> {
    const song = await SongModel.findById(songId);
    if (!song) {
      throw new ApiError(404, `Song not found: ${songId}`);
    }

    await HistoryModel.recordPlay(songId);
    return HistoryModel.findRecentSongIds(8);
  },
};

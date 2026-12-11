import { AlbumModel } from "../models";
import { Album } from "../types/music.types";
import { ApiError } from "../utils/apiError";

export const AlbumService = {
  async listAlbums(): Promise<Album[]> {
    return AlbumModel.findAll();
  },

  async getAlbumById(id: number): Promise<Album> {
    const album = await AlbumModel.findById(id);
    if (!album) {
      throw new ApiError(404, `Album not found: ${id}`);
    }
    return album;
  },
};

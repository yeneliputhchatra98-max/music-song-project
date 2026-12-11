import { ArtistModel } from "../models";
import { Artist } from "../types/music.types";
import { ApiError } from "../utils/apiError";

export const ArtistService = {
  async listArtists(): Promise<Artist[]> {
    return ArtistModel.findAll();
  },

  async getArtistById(id: number): Promise<Artist> {
    const artist = await ArtistModel.findById(id);
    if (!artist) {
      throw new ApiError(404, `Artist not found: ${id}`);
    }
    return artist;
  },
};

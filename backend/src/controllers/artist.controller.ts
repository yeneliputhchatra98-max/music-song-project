import { Request, Response } from "express";
import { ArtistService } from "../services/artist.service";
import { asyncHandler } from "../utils/asyncHandler";
import { parseIdParam } from "../utils/parseId";

export const ArtistController = {
  list: asyncHandler(async (_req: Request, res: Response) => {
    const artists = await ArtistService.listArtists();
    res.json({ success: true, data: artists });
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const id = parseIdParam(req.params.id, "artist id");
    const artist = await ArtistService.getArtistById(id);
    res.json({ success: true, data: artist });
  }),
};

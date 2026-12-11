import { Request, Response } from "express";
import { FavoriteService } from "../services/favorite.service";
import { asyncHandler } from "../utils/asyncHandler";
import { parseIdParam } from "../utils/parseId";

export const FavoriteController = {
  list: asyncHandler(async (_req: Request, res: Response) => {
    const favoriteIds = await FavoriteService.getFavoriteSongIds();
    res.json({ success: true, data: favoriteIds });
  }),

  toggle: asyncHandler(async (req: Request, res: Response) => {
    const songId = parseIdParam(req.params.songId, "songId");
    const result = await FavoriteService.toggleFavorite(songId);
    res.json({ success: true, data: result });
  }),
};

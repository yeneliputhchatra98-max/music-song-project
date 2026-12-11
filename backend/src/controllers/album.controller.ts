import { Request, Response } from "express";
import { AlbumService } from "../services/album.service";
import { asyncHandler } from "../utils/asyncHandler";
import { parseIdParam } from "../utils/parseId";

export const AlbumController = {
  list: asyncHandler(async (_req: Request, res: Response) => {
    const albums = await AlbumService.listAlbums();
    res.json({ success: true, data: albums });
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const id = parseIdParam(req.params.id, "album id");
    const album = await AlbumService.getAlbumById(id);
    res.json({ success: true, data: album });
  }),
};

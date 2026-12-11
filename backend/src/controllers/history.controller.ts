import { Request, Response } from "express";
import { HistoryService } from "../services/history.service";
import { asyncHandler } from "../utils/asyncHandler";
import { parseIdParam } from "../utils/parseId";

export const HistoryController = {
  recent: asyncHandler(async (req: Request, res: Response) => {
    const rawLimit = Number(req.query.limit ?? 8);
    const limit = Number.isNaN(rawLimit) ? 8 : rawLimit;
    const songIds = await HistoryService.getRecentlyPlayed(limit);
    res.json({ success: true, data: songIds });
  }),

  record: asyncHandler(async (req: Request, res: Response) => {
    const songId = parseIdParam(req.params.songId, "songId");
    const songIds = await HistoryService.recordPlay(songId);
    res.json({ success: true, data: songIds });
  }),
};

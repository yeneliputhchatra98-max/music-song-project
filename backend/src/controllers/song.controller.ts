import { Request, Response } from "express";
import { z } from "zod";
import { SongService } from "../services/song.service";
import { ApiError } from "../utils/apiError";
import { asyncHandler } from "../utils/asyncHandler";
import { parseIdParam } from "../utils/parseId";

const createSongSchema = z.object({
  title: z.string().max(180).optional(),
  artistId: z.coerce.number().int().positive().optional(),
  artist: z.string().max(120).optional(),
  albumId: z.coerce.number().int().positive().nullable().optional(),
  categoryId: z.coerce.number().int().positive().nullable().optional(),
  category: z.string().max(50).optional(),
  audioUrl: z.string().optional(),
  cover: z.string().optional(),
  duration: z.coerce.number().int().min(0).optional(),
});

const updateSongSchema = z.object({
  title: z.string().max(180).optional(),
  artistId: z.coerce.number().int().positive().optional(),
  artist: z.string().max(120).optional(),
  categoryId: z.coerce.number().int().positive().nullable().optional(),
  category: z.string().max(50).optional(),
  cover: z.string().optional(),
});

export const SongController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const category =
      typeof req.query.category === "string" ? req.query.category : undefined;
    const categoryId =
      typeof req.query.categoryId === "string" && req.query.categoryId
        ? parseIdParam(req.query.categoryId, "categoryId")
        : undefined;
    const sort =
      typeof req.query.sort === "string" ? req.query.sort : undefined;

    const songs = await SongService.listSongs({ category, categoryId, sort });
    res.json({ success: true, data: songs });
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const id = parseIdParam(req.params.id, "song id");
    const song = await SongService.getSongById(id);
    res.json({ success: true, data: song });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const parsed = createSongSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, "Invalid song data", parsed.error.issues);
    }

    const files = req.files as
      | Record<string, Express.Multer.File[]>
      | undefined;

    const song = await SongService.createSong({
      ...parsed.data,
      audioFile: files?.audio?.[0],
      coverFile: files?.cover?.[0],
    });

    res.status(201).json({ success: true, data: song });
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const id = parseIdParam(req.params.id, "song id");
    const parsed = updateSongSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ApiError(400, "Invalid song update data", parsed.error.issues);
    }

    const song = await SongService.updateSong(id, {
      ...parsed.data,
      coverFile: req.file,
    });

    res.json({ success: true, data: song });
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const id = parseIdParam(req.params.id, "song id");
    await SongService.deleteSong(id);
    res.json({ success: true, message: "Song deleted" });
  }),
};

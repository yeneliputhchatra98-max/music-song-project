import { Request, Response } from "express";
import { z } from "zod";
import { PlaylistService } from "../services/playlist.service";
import { asyncHandler } from "../utils/asyncHandler";
import { parseIdParam } from "../utils/parseId";

export const createPlaylistSchema = z.object({
  name: z.string().min(1, "Playlist name is required").max(100),
  description: z.string().max(1000).optional(),
});

export const updatePlaylistSchema = z
  .object({
    name: z.string().min(1).max(100).optional(),
    description: z.string().max(1000).optional(),
  })
  .refine((data) => data.name !== undefined || data.description !== undefined, {
    message: "Provide at least name or description to update",
  });

export const PlaylistController = {
  list: asyncHandler(async (_req: Request, res: Response) => {
    const playlists = await PlaylistService.listPlaylists();
    res.json({ success: true, data: playlists });
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const id = parseIdParam(req.params.id, "playlist id");
    const playlist = await PlaylistService.getPlaylistById(id);
    res.json({ success: true, data: playlist });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const playlist = await PlaylistService.createPlaylist(req.body);
    res.status(201).json({ success: true, data: playlist });
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const id = parseIdParam(req.params.id, "playlist id");
    const playlist = await PlaylistService.updatePlaylist(id, req.body);
    res.json({ success: true, data: playlist });
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const id = parseIdParam(req.params.id, "playlist id");
    await PlaylistService.deletePlaylist(id);
    res.json({ success: true, message: "Playlist deleted" });
  }),

  addSong: asyncHandler(async (req: Request, res: Response) => {
    const id = parseIdParam(req.params.id, "playlist id");
    const songId = parseIdParam(req.params.songId, "song id");
    const playlist = await PlaylistService.addSongToPlaylist(id, songId);
    res.json({ success: true, data: playlist });
  }),

  removeSong: asyncHandler(async (req: Request, res: Response) => {
    const id = parseIdParam(req.params.id, "playlist id");
    const songId = parseIdParam(req.params.songId, "song id");
    const playlist = await PlaylistService.removeSongFromPlaylist(id, songId);
    res.json({ success: true, data: playlist });
  }),
};

import { PlaylistModel, SongModel } from "../models";
import { Playlist } from "../types/music.types";
import { ApiError } from "../utils/apiError";

export const PlaylistService = {
  async listPlaylists(): Promise<Playlist[]> {
    return PlaylistModel.findAll();
  },

  async getPlaylistById(id: number): Promise<Playlist> {
    const playlist = await PlaylistModel.findById(id);
    if (!playlist) {
      throw new ApiError(404, `Playlist not found: ${id}`);
    }
    return playlist;
  },

  async createPlaylist(input: {
    name: string;
    description?: string;
  }): Promise<Playlist> {
    return PlaylistModel.create({
      name: input.name.trim() || "Untitled Playlist",
      description:
        input.description?.trim() ||
        "Personal curated mix from your collection.",
    });
  },

  async updatePlaylist(
    id: number,
    input: { name?: string; description?: string }
  ): Promise<Playlist> {
    const existing = await PlaylistModel.findById(id);
    if (!existing) {
      throw new ApiError(404, `Playlist not found: ${id}`);
    }

    const updated = await PlaylistModel.update(id, {
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.description !== undefined
        ? { description: input.description.trim() }
        : {}),
    });
    return updated!;
  },

  async deletePlaylist(id: number): Promise<void> {
    const deleted = await PlaylistModel.deleteById(id);
    if (!deleted) {
      throw new ApiError(404, `Playlist not found: ${id}`);
    }
  },

  async addSongToPlaylist(
    playlistId: number,
    songId: number
  ): Promise<Playlist> {
    const playlist = await PlaylistModel.findById(playlistId);
    if (!playlist) {
      throw new ApiError(404, `Playlist not found: ${playlistId}`);
    }
    const song = await SongModel.findById(songId);
    if (!song) {
      throw new ApiError(404, `Song not found: ${songId}`);
    }

    await PlaylistModel.addSong(playlistId, songId);
    return (await PlaylistModel.findById(playlistId))!;
  },

  async removeSongFromPlaylist(
    playlistId: number,
    songId: number
  ): Promise<Playlist> {
    const playlist = await PlaylistModel.findById(playlistId);
    if (!playlist) {
      throw new ApiError(404, `Playlist not found: ${playlistId}`);
    }

    await PlaylistModel.removeSong(playlistId, songId);
    return (await PlaylistModel.findById(playlistId))!;
  },
};

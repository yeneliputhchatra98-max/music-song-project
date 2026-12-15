import { ArtistModel, CategoryModel, SongModel } from "../models";
import { LibrarySortOption, Song } from "../types/music.types";
import { ApiError } from "../utils/apiError";
import { extractAudioMetadata } from "../utils/audioMetadata";
import {
  removeLocalTempFile,
  shouldUseCloudinary,
  uploadAudioToCloudinary,
  uploadCoverToCloudinary,
} from "./cloudinary-upload.service";

export const SongService = {
  async listSongs(query: {
    category?: string;
    categoryId?: number;
    sort?: string;
    q?: string;
    artist?: string;
    album?: string;
    page?: number;
    limit?: number;
  }): Promise<
    | Song[]
    | {
        songs: Song[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }
  > {
    const validSorts: LibrarySortOption[] = [
      "recent",
      "title-asc",
      "title-desc",
      "artist-asc",
    ];
    const sort = validSorts.includes(query.sort as LibrarySortOption)
      ? (query.sort as LibrarySortOption)
      : "recent";

    const options = {
      category: query.category,
      categoryId: query.categoryId,
      sort,
      q: query.q,
      artist: query.artist,
      album: query.album,
    };

    if (query.page !== undefined || query.limit !== undefined) {
      const page = query.page ?? 1;
      const limit = query.limit ?? 10;
      const result = await SongModel.findPage({
        ...options,
        page,
        limit,
      });

      return {
        songs: result.songs,
        pagination: {
          page,
          limit,
          total: result.total,
          totalPages: Math.ceil(result.total / limit),
        },
      };
    }

    return SongModel.findAll(options);
  },

  async getSongById(id: number): Promise<Song> {
    const song = await SongModel.findById(id);
    if (!song) {
      throw new ApiError(404, `Song not found: ${id}`);
    }
    return song;
  },

  async createSong(input: {
    title?: string;
    artistId?: number;
    artist?: string;
    albumId?: number | null;
    categoryId?: number | null;
    category?: string;
    audioFile?: Express.Multer.File;
    coverFile?: Express.Multer.File;
    audioUrl?: string;
    cover?: string;
    duration?: number;
  }): Promise<Song> {
    let durationSec = input.duration ?? 0;
    let title = input.title;
    let artistName = input.artist;
    const useCloudinary = shouldUseCloudinary();

    if (input.audioFile) {
      const meta = await extractAudioMetadata(input.audioFile.path);
      if (!durationSec && meta.duration) durationSec = meta.duration;
      if (!title && meta.title) title = meta.title;
      if (!artistName && meta.artist) artistName = meta.artist;
    }

    let audioUrl = input.audioUrl;
    let coverUrl: string | null = input.cover ?? null;

    try {
      if (input.audioFile) {
        if (useCloudinary) {
          const uploadedAudio = await uploadAudioToCloudinary(
            input.audioFile.path
          );
          audioUrl = uploadedAudio.url;
          if (!durationSec && uploadedAudio.duration) {
            durationSec = uploadedAudio.duration;
          }
        } else {
          audioUrl = `/storage/music/${input.audioFile.filename}`;
        }
      }

      if (!audioUrl) {
        throw new ApiError(400, "Either an audio file or audioUrl is required");
      }

      if (input.coverFile) {
        if (useCloudinary) {
          const uploadedCover = await uploadCoverToCloudinary(
            input.coverFile.path
          );
          coverUrl = uploadedCover.url;
        } else {
          coverUrl = `/storage/covers/${input.coverFile.filename}`;
        }
      }
    } finally {
      if (useCloudinary) {
        await Promise.all([
          removeLocalTempFile(input.audioFile?.path),
          removeLocalTempFile(input.coverFile?.path),
        ]);
      }
    }

    let resolvedArtistId = input.artistId;
    if (resolvedArtistId) {
      const artist = await ArtistModel.findById(resolvedArtistId);
      if (!artist) {
        throw new ApiError(404, `Artist not found: ${resolvedArtistId}`);
      }
    } else {
      const artist = await ArtistModel.findOrCreateByName(
        artistName?.trim() || "Unknown Artist"
      );
      resolvedArtistId = artist.id;
    }

    let resolvedCategoryId = input.categoryId ?? null;
    if (!resolvedCategoryId && input.category?.trim()) {
      const cat = await CategoryModel.findOrCreateByName(input.category.trim());
      resolvedCategoryId = cat.id;
    }

    return SongModel.create({
      title: title?.trim() || "Untitled Track",
      artistId: resolvedArtistId,
      albumId: input.albumId ?? null,
      categoryId: resolvedCategoryId,
      coverUrl,
      audioUrl,
      durationSec,
    });
  },

  async updateSong(
    id: number,
    input: {
      title?: string;
      artistId?: number;
      artist?: string;
      categoryId?: number | null;
      category?: string;
      coverFile?: Express.Multer.File;
      cover?: string;
    }
  ): Promise<Song> {
    const existing = await SongModel.findById(id);
    if (!existing) {
      throw new ApiError(404, `Song not found: ${id}`);
    }

    let resolvedArtistId: number | undefined;
    if (input.artistId) {
      const artist = await ArtistModel.findById(input.artistId);
      if (!artist) {
        throw new ApiError(404, `Artist not found: ${input.artistId}`);
      }
      resolvedArtistId = artist.id;
    } else if (input.artist !== undefined && input.artist.trim()) {
      const artist = await ArtistModel.findOrCreateByName(input.artist.trim());
      resolvedArtistId = artist.id;
    }

    let resolvedCategoryId: number | null | undefined;
    if (input.categoryId !== undefined) {
      resolvedCategoryId = input.categoryId;
    } else if (input.category !== undefined && input.category.trim()) {
      const cat = await CategoryModel.findOrCreateByName(input.category.trim());
      resolvedCategoryId = cat.id;
    }

    const useCloudinary = shouldUseCloudinary();
    let coverUrl = input.cover;

    if (input.coverFile) {
      try {
        if (useCloudinary) {
          const uploadedCover = await uploadCoverToCloudinary(
            input.coverFile.path
          );
          coverUrl = uploadedCover.url;
        } else {
          coverUrl = `/storage/covers/${input.coverFile.filename}`;
        }
      } finally {
        if (useCloudinary) {
          await removeLocalTempFile(input.coverFile.path);
        }
      }
    }

    const updated = await SongModel.updateById(id, {
      ...(input.title !== undefined && input.title.trim()
        ? { title: input.title.trim() }
        : {}),
      ...(resolvedArtistId !== undefined ? { artistId: resolvedArtistId } : {}),
      ...(resolvedCategoryId !== undefined
        ? { categoryId: resolvedCategoryId }
        : {}),
      ...(coverUrl !== undefined ? { coverUrl } : {}),
    });

    return updated!;
  },

  async deleteSong(id: number): Promise<void> {
    const deleted = await SongModel.deleteById(id);
    if (!deleted) {
      throw new ApiError(404, `Song not found: ${id}`);
    }
  },
};

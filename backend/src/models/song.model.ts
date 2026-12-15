import { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/db";
import { LibrarySortOption, Song } from "../types/music.types";

interface SongRow extends RowDataPacket {
  id: number;
  title: string;
  artist_id: number;
  artist_name: string;
  album_id: number | null;
  album_title: string | null;
  album_cover_url: string | null;
  category_id: number | null;
  category_name: string | null;
  cover_url: string | null;
  audio_url: string;
  duration_sec: number;
  added_at: Date | string;
}

interface CountRow extends RowDataPacket {
  total: number;
}

export interface CreateSongInput {
  title: string;
  artistId: number;
  albumId?: number | null;
  categoryId?: number | null;
  coverUrl?: string | null;
  audioUrl: string;
  durationSec: number;
}

const SONG_SELECT = `
  SELECT
    s.id,
    s.title,
    s.artist_id,
    a.name AS artist_name,
    s.album_id,
    al.title AS album_title,
    al.cover_url AS album_cover_url,
    s.category_id,
    c.name AS category_name,
    s.cover_url,
    s.audio_url,
    s.duration_sec,
    s.added_at
  FROM songs s
  JOIN artists a ON s.artist_id = a.id
  LEFT JOIN albums al ON s.album_id = al.id
  LEFT JOIN categories c ON s.category_id = c.id
`;

function mapSongRow(row: SongRow): Song {
  return {
    id: Number(row.id),
    title: row.title,
    artistId: Number(row.artist_id),
    artist: row.artist_name,
    albumId: row.album_id !== null ? Number(row.album_id) : null,
    album: row.album_title ?? "Single",
    categoryId: row.category_id !== null ? Number(row.category_id) : null,
    category: row.category_name ?? "Acoustic",
    cover: row.cover_url ?? row.album_cover_url ?? "",
    audioUrl: row.audio_url,
    duration: Number(row.duration_sec),
    addedAt:
      row.added_at instanceof Date
        ? row.added_at.toISOString()
        : new Date(row.added_at).toISOString(),
  };
}

const SORT_CLAUSE: Record<LibrarySortOption, string> = {
  recent: "s.added_at DESC, s.id DESC",
  "title-asc": "s.title ASC, s.id ASC",
  "title-desc": "s.title DESC, s.id DESC",
  "artist-asc": "a.name ASC, s.title ASC, s.id ASC",
};

interface SongFilterOptions {
  category?: string;
  categoryId?: number;
  sort?: LibrarySortOption;
  q?: string;
  artist?: string;
  album?: string;
}

function buildSongFilters(options?: SongFilterOptions): {
  where: string;
  params: unknown[];
} {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (options?.categoryId) {
    conditions.push("s.category_id = ?");
    params.push(options.categoryId);
  } else if (options?.category) {
    conditions.push("c.name = ?");
    params.push(options.category);
  }

  if (options?.q) {
    const pattern = `%${options.q}%`;
    conditions.push(
      "(s.title LIKE ? OR a.name LIKE ? OR al.title LIKE ? OR c.name LIKE ?)"
    );
    params.push(pattern, pattern, pattern, pattern);
  }

  if (options?.artist) {
    conditions.push("a.name = ?");
    params.push(options.artist);
  }

  if (options?.album) {
    conditions.push("al.title = ?");
    params.push(options.album);
  }

  return {
    where: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "",
    params,
  };
}

export const SongModel = {
  async findAll(options?: SongFilterOptions): Promise<Song[]> {
    const { where, params } = buildSongFilters(options);
    const orderBy = SORT_CLAUSE[options?.sort ?? "recent"] ?? SORT_CLAUSE.recent;

    const [rows] = await pool.query<SongRow[]>(
      `${SONG_SELECT}
       ${where}
       ORDER BY ${orderBy}`,
      params
    );

    return rows.map(mapSongRow);
  },

  async findPage(
    options: SongFilterOptions & { page: number; limit: number }
  ): Promise<{ songs: Song[]; total: number }> {
    const { where, params } = buildSongFilters(options);
    const orderBy = SORT_CLAUSE[options.sort ?? "recent"] ?? SORT_CLAUSE.recent;
    const offset = (options.page - 1) * options.limit;

    const [rows] = await pool.query<SongRow[]>(
      `${SONG_SELECT}
       ${where}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
      [...params, options.limit, offset]
    );

    const [countRows] = await pool.query<CountRow[]>(
      `SELECT COUNT(*) AS total
       FROM songs s
       JOIN artists a ON s.artist_id = a.id
       LEFT JOIN albums al ON s.album_id = al.id
       LEFT JOIN categories c ON s.category_id = c.id
       ${where}`,
      params
    );

    return {
      songs: rows.map(mapSongRow),
      total: Number(countRows[0]?.total ?? 0),
    };
  },

  async findById(id: number): Promise<Song | null> {
    const [rows] = await pool.query<SongRow[]>(
      `${SONG_SELECT} WHERE s.id = ? LIMIT 1`,
      [id]
    );
    return rows[0] ? mapSongRow(rows[0]) : null;
  },

  async search(query: string, category?: string): Promise<Song[]> {
    const pattern = `%${query}%`;
    const params: unknown[] = [pattern, pattern, pattern];
    let categoryFilter = "";

    if (category) {
      categoryFilter = "AND c.name = ?";
      params.push(category);
    }

    const [rows] = await pool.query<SongRow[]>(
      `${SONG_SELECT}
       WHERE (s.title LIKE ? OR a.name LIKE ? OR al.title LIKE ?)
       ${categoryFilter}
       ORDER BY s.added_at DESC`,
      params
    );

    return rows.map(mapSongRow);
  },

  async create(input: CreateSongInput): Promise<Song> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO songs (title, artist_id, album_id, category_id, cover_url, audio_url, duration_sec)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        input.title,
        input.artistId,
        input.albumId ?? null,
        input.categoryId ?? null,
        input.coverUrl ?? null,
        input.audioUrl,
        Math.max(0, Math.round(input.durationSec)),
      ]
    );

    const created = await this.findById(result.insertId);
    return created!;
  },

  async updateById(
    id: number,
    input: {
      title?: string;
      artistId?: number;
      categoryId?: number | null;
      coverUrl?: string | null;
    }
  ): Promise<Song | null> {
    const updates: string[] = [];
    const params: unknown[] = [];

    if (input.title !== undefined) {
      updates.push("title = ?");
      params.push(input.title);
    }
    if (input.artistId !== undefined) {
      updates.push("artist_id = ?");
      params.push(input.artistId);
    }
    if (input.categoryId !== undefined) {
      updates.push("category_id = ?");
      params.push(input.categoryId);
    }
    if (input.coverUrl !== undefined) {
      updates.push("cover_url = ?");
      params.push(input.coverUrl);
    }

    if (updates.length > 0) {
      params.push(id);
      await pool.query<ResultSetHeader>(
        `UPDATE songs SET ${updates.join(", ")} WHERE id = ?`,
        params
      );
    }

    return this.findById(id);
  },

  async deleteById(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      `DELETE FROM songs WHERE id = ?`,
      [id]
    );
    return result.affectedRows > 0;
  },
};

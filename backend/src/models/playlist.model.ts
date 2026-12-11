import { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/db";
import { Playlist } from "../types/music.types";

interface PlaylistRow extends RowDataPacket {
  id: number;
  name: string;
  description: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

interface PlaylistSongRow extends RowDataPacket {
  playlist_id: number;
  song_id: number;
}

interface MaxPositionRow extends RowDataPacket {
  max_pos: number | null;
}

function mapPlaylistRow(row: PlaylistRow, songIds: number[]): Playlist {
  return {
    id: Number(row.id),
    name: row.name,
    description: row.description ?? "",
    songIds,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : new Date(row.created_at).toISOString(),
    updatedAt:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : new Date(row.updated_at).toISOString(),
  };
}

export const PlaylistModel = {
  async findAll(): Promise<Playlist[]> {
    const [playlists] = await pool.query<PlaylistRow[]>(
      `SELECT id, name, description, created_at, updated_at
       FROM playlists
       ORDER BY created_at DESC`
    );

    const [songRows] = await pool.query<PlaylistSongRow[]>(
      `SELECT playlist_id, song_id
       FROM playlist_songs
       ORDER BY position ASC, added_at ASC`
    );

    const songMap = new Map<number, number[]>();
    for (const row of songRows) {
      const playlistId = Number(row.playlist_id);
      const list = songMap.get(playlistId) ?? [];
      list.push(Number(row.song_id));
      songMap.set(playlistId, list);
    }

    return playlists.map((pl) =>
      mapPlaylistRow(pl, songMap.get(Number(pl.id)) ?? [])
    );
  },

  async findById(id: number): Promise<Playlist | null> {
    const [playlists] = await pool.query<PlaylistRow[]>(
      `SELECT id, name, description, created_at, updated_at
       FROM playlists
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    const pl = playlists[0];
    if (!pl) return null;

    const [songRows] = await pool.query<PlaylistSongRow[]>(
      `SELECT playlist_id, song_id
       FROM playlist_songs
       WHERE playlist_id = ?
       ORDER BY position ASC, added_at ASC`,
      [id]
    );

    return mapPlaylistRow(
      pl,
      songRows.map((row) => Number(row.song_id))
    );
  },

  async create(input: {
    name: string;
    description?: string;
  }): Promise<Playlist> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO playlists (name, description) VALUES (?, ?)`,
      [input.name, input.description ?? null]
    );

    const created = await this.findById(result.insertId);
    return created!;
  },

  async update(
    id: number,
    input: { name?: string; description?: string }
  ): Promise<Playlist | null> {
    const updates: string[] = [];
    const params: unknown[] = [];

    if (input.name !== undefined) {
      updates.push("name = ?");
      params.push(input.name);
    }
    if (input.description !== undefined) {
      updates.push("description = ?");
      params.push(input.description);
    }

    if (updates.length > 0) {
      params.push(id);
      await pool.query<ResultSetHeader>(
        `UPDATE playlists SET ${updates.join(", ")} WHERE id = ?`,
        params
      );
    }

    return this.findById(id);
  },

  async deleteById(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      `DELETE FROM playlists WHERE id = ?`,
      [id]
    );
    return result.affectedRows > 0;
  },

  async addSong(playlistId: number, songId: number): Promise<void> {
    const [rows] = await pool.query<MaxPositionRow[]>(
      `SELECT MAX(position) AS max_pos FROM playlist_songs WHERE playlist_id = ?`,
      [playlistId]
    );
    const nextPos = (rows[0]?.max_pos ?? -1) + 1;

    await pool.query<ResultSetHeader>(
      `INSERT IGNORE INTO playlist_songs (playlist_id, song_id, position)
       VALUES (?, ?, ?)`,
      [playlistId, songId, nextPos]
    );
  },

  async removeSong(playlistId: number, songId: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      `DELETE FROM playlist_songs WHERE playlist_id = ? AND song_id = ?`,
      [playlistId, songId]
    );
    return result.affectedRows > 0;
  },
};

import { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/db";

interface FavoriteRow extends RowDataPacket {
  song_id: number;
}

export const FavoriteModel = {
  async findAllSongIds(): Promise<number[]> {
    const [rows] = await pool.query<FavoriteRow[]>(
      `SELECT song_id FROM favorites ORDER BY created_at DESC`
    );
    return rows.map((row) => Number(row.song_id));
  },

  async exists(songId: number): Promise<boolean> {
    const [rows] = await pool.query<FavoriteRow[]>(
      `SELECT song_id FROM favorites WHERE song_id = ? LIMIT 1`,
      [songId]
    );
    return rows.length > 0;
  },

  async add(songId: number): Promise<void> {
    await pool.query<ResultSetHeader>(
      `INSERT IGNORE INTO favorites (song_id) VALUES (?)`,
      [songId]
    );
  },

  async remove(songId: number): Promise<void> {
    await pool.query<ResultSetHeader>(
      `DELETE FROM favorites WHERE song_id = ?`,
      [songId]
    );
  },
};

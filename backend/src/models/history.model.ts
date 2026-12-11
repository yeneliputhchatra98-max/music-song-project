import { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/db";

interface HistoryRow extends RowDataPacket {
  song_id: number;
}

export const HistoryModel = {
  async findRecentSongIds(limit = 8): Promise<number[]> {
    const [rows] = await pool.query<HistoryRow[]>(
      `SELECT song_id
       FROM play_history
       GROUP BY song_id
       ORDER BY MAX(played_at) DESC
       LIMIT ?`,
      [limit]
    );
    return rows.map((row) => Number(row.song_id));
  },

  async recordPlay(songId: number): Promise<void> {
    await pool.query<ResultSetHeader>(
      `INSERT INTO play_history (song_id) VALUES (?)`,
      [songId]
    );
  },
};

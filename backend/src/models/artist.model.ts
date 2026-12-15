import { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/db";
import { Artist } from "../types/music.types";

interface ArtistRow extends RowDataPacket {
  id: number;
  name: string;
  avatar_url: string | null;
  bio: string | null;
  genre: string | null;
  created_at: Date | string;
}

const ARTIST_SELECT = `
  SELECT
    a.id,
    a.name,
    a.avatar_url,
    a.bio,
    a.created_at,
    COALESCE(sc.genre, ac.genre, 'Acoustic') AS genre
  FROM artists a
  LEFT JOIN (
    SELECT
      ranked.artist_id,
      ranked.genre
    FROM (
      SELECT
        s.artist_id,
        c.name AS genre,
        ROW_NUMBER() OVER (
          PARTITION BY s.artist_id
          ORDER BY COUNT(*) DESC, c.id ASC
        ) AS rn
      FROM songs s
      JOIN categories c ON s.category_id = c.id
      GROUP BY s.artist_id, c.id, c.name
    ) ranked
    WHERE ranked.rn = 1
  ) sc ON sc.artist_id = a.id
  LEFT JOIN (
    SELECT
      al.artist_id,
      MIN(c.name) AS genre
    FROM albums al
    JOIN categories c ON al.category_id = c.id
    GROUP BY al.artist_id
  ) ac ON ac.artist_id = a.id
`;

function mapArtistRow(row: ArtistRow): Artist {
  return {
    id: Number(row.id),
    name: row.name,
    avatar: row.avatar_url ?? "",
    genre: row.genre ?? "Acoustic",
    bio: row.bio ?? "",
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : new Date(row.created_at).toISOString(),
  };
}

export const ArtistModel = {
  async findAll(): Promise<Artist[]> {
    const [rows] = await pool.query<ArtistRow[]>(
      `${ARTIST_SELECT} ORDER BY a.name ASC`
    );
    return rows.map(mapArtistRow);
  },

  async findById(id: number): Promise<Artist | null> {
    const [rows] = await pool.query<ArtistRow[]>(
      `${ARTIST_SELECT} WHERE a.id = ? LIMIT 1`,
      [id]
    );
    return rows[0] ? mapArtistRow(rows[0]) : null;
  },

  async findByName(name: string): Promise<Artist | null> {
    const [rows] = await pool.query<ArtistRow[]>(
      `${ARTIST_SELECT} WHERE a.name = ? LIMIT 1`,
      [name]
    );
    return rows[0] ? mapArtistRow(rows[0]) : null;
  },

  async create(input: {
    name: string;
    avatarUrl?: string;
    bio?: string;
  }): Promise<Artist> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO artists (name, avatar_url, bio) VALUES (?, ?, ?)`,
      [input.name, input.avatarUrl ?? null, input.bio ?? null]
    );
    const created = await this.findById(result.insertId);
    return created!;
  },

  async findOrCreateByName(name: string): Promise<Artist> {
    const existing = await this.findByName(name);
    if (existing) return existing;
    return this.create({ name });
  },

  async search(query: string): Promise<Artist[]> {
    const pattern = `%${query}%`;
    const [rows] = await pool.query<ArtistRow[]>(
      `${ARTIST_SELECT}
       WHERE a.name LIKE ? OR a.bio LIKE ?
       ORDER BY a.name ASC`,
      [pattern, pattern]
    );
    return rows.map(mapArtistRow);
  },
};

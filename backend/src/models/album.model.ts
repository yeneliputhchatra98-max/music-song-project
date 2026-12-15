import { RowDataPacket } from "mysql2";
import { pool } from "../config/db";
import { Album } from "../types/music.types";

interface AlbumRow extends RowDataPacket {
  id: number;
  title: string;
  artist_id: number;
  artist_name: string;
  category_id: number | null;
  category_name: string | null;
  cover_url: string | null;
  release_year: number | null;
  created_at: Date | string;
}

interface AlbumSongRow extends RowDataPacket {
  id: number;
  album_id: number;
}

const ALBUM_SELECT = `
  SELECT
    al.id,
    al.title,
    al.artist_id,
    a.name AS artist_name,
    al.category_id,
    c.name AS category_name,
    al.cover_url,
    al.release_year,
    al.created_at
  FROM albums al
  JOIN artists a ON al.artist_id = a.id
  LEFT JOIN categories c ON al.category_id = c.id
`;

function mapAlbumRow(row: AlbumRow, songIds: number[]): Album {
  return {
    id: Number(row.id),
    title: row.title,
    artistId: Number(row.artist_id),
    artist: row.artist_name,
    categoryId: row.category_id !== null ? Number(row.category_id) : null,
    category: row.category_name ?? "Acoustic",
    cover: row.cover_url ?? "",
    year: row.release_year !== null ? Number(row.release_year) : null,
    songIds,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : new Date(row.created_at).toISOString(),
  };
}

export const AlbumModel = {
  async findAll(): Promise<Album[]> {
    const [albums] = await pool.query<AlbumRow[]>(
      `${ALBUM_SELECT} ORDER BY al.release_year DESC, al.title ASC`
    );

    const [songRows] = await pool.query<AlbumSongRow[]>(
      `SELECT id, album_id FROM songs WHERE album_id IS NOT NULL ORDER BY added_at ASC`
    );

    const songMap = new Map<number, number[]>();
    for (const row of songRows) {
      const albumId = Number(row.album_id);
      const list = songMap.get(albumId) ?? [];
      list.push(Number(row.id));
      songMap.set(albumId, list);
    }

    return albums.map((album) =>
      mapAlbumRow(album, songMap.get(Number(album.id)) ?? [])
    );
  },

  async findById(id: number): Promise<Album | null> {
    const [albums] = await pool.query<AlbumRow[]>(
      `${ALBUM_SELECT} WHERE al.id = ? LIMIT 1`,
      [id]
    );

    const album = albums[0];
    if (!album) return null;

    const [songRows] = await pool.query<AlbumSongRow[]>(
      `SELECT id, album_id FROM songs WHERE album_id = ? ORDER BY added_at ASC`,
      [id]
    );

    return mapAlbumRow(
      album,
      songRows.map((row) => Number(row.id))
    );
  },

  async search(query: string): Promise<Album[]> {
    const pattern = `%${query}%`;
    const [albums] = await pool.query<AlbumRow[]>(
      `${ALBUM_SELECT}
       WHERE al.title LIKE ? OR a.name LIKE ?
       ORDER BY al.release_year DESC`,
      [pattern, pattern]
    );

    if (albums.length === 0) return [];

    const albumIds = albums.map((a) => Number(a.id));
    const [songRows] = await pool.query<AlbumSongRow[]>(
      `SELECT id, album_id FROM songs WHERE album_id IN (?) ORDER BY added_at ASC`,
      [albumIds]
    );

    const songMap = new Map<number, number[]>();
    for (const row of songRows) {
      const albumId = Number(row.album_id);
      const list = songMap.get(albumId) ?? [];
      list.push(Number(row.id));
      songMap.set(albumId, list);
    }

    return albums.map((album) =>
      mapAlbumRow(album, songMap.get(Number(album.id)) ?? [])
    );
  },
};

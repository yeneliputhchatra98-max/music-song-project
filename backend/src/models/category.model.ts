import { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/db";
import { CategoryInfo } from "../types/music.types";

interface CategoryRow extends RowDataPacket {
  id: number;
  name: string;
  tagline: string | null;
  accent_from: string | null;
  accent_to: string | null;
}

function mapCategoryRow(row: CategoryRow): CategoryInfo {
  return {
    id: Number(row.id),
    name: row.name,
    tagline: row.tagline ?? "",
    accentFrom: row.accent_from ?? "#1E3A34",
    accentTo: row.accent_to ?? "#39D98A",
  };
}

export const CategoryModel = {
  async findAll(): Promise<CategoryInfo[]> {
    const [rows] = await pool.query<CategoryRow[]>(
      `SELECT id, name, tagline, accent_from, accent_to
       FROM categories
       ORDER BY id ASC`
    );
    return rows.map(mapCategoryRow);
  },

  async findById(id: number): Promise<CategoryInfo | null> {
    const [rows] = await pool.query<CategoryRow[]>(
      `SELECT id, name, tagline, accent_from, accent_to
       FROM categories
       WHERE id = ?
       LIMIT 1`,
      [id]
    );
    return rows[0] ? mapCategoryRow(rows[0]) : null;
  },

  async findByName(name: string): Promise<CategoryInfo | null> {
    const [rows] = await pool.query<CategoryRow[]>(
      `SELECT id, name, tagline, accent_from, accent_to
       FROM categories
       WHERE name = ?
       LIMIT 1`,
      [name]
    );
    return rows[0] ? mapCategoryRow(rows[0]) : null;
  },

  async create(input: {
    name: string;
    tagline?: string;
    accentFrom?: string;
    accentTo?: string;
  }): Promise<CategoryInfo> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO categories (name, tagline, accent_from, accent_to)
       VALUES (?, ?, ?, ?)`,
      [
        input.name,
        input.tagline ?? null,
        input.accentFrom ?? null,
        input.accentTo ?? null,
      ]
    );
    const created = await this.findById(result.insertId);
    return created!;
  },
};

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

export const DEFAULT_CATEGORIES = [
  {
    name: "R&B",
    tagline: "Smooth grooves & soulful vibes",
    accentFrom: "#3B1732",
    accentTo: "#EC4899",
  },
  {
    name: "Hip-Hop",
    tagline: "Punchy beats & lyrical flow",
    accentFrom: "#2B1B3D",
    accentTo: "#A855F7",
  },
  {
    name: "Remix",
    tagline: "High-energy club & bass flips",
    accentFrom: "#3D1628",
    accentTo: "#F43F5E",
  },
  {
    name: "Acoustic",
    tagline: "Intimate strings & morning light",
    accentFrom: "#193022",
    accentTo: "#34D399",
  },
] as const;

export const CategoryModel = {
  async ensureDefaultCategories(): Promise<void> {
    for (const cat of DEFAULT_CATEGORIES) {
      await pool.query<ResultSetHeader>(
        `INSERT IGNORE INTO categories (name, tagline, accent_from, accent_to)
         VALUES (?, ?, ?, ?)`,
        [cat.name, cat.tagline, cat.accentFrom, cat.accentTo]
      );
    }

    const allowedNames = DEFAULT_CATEGORIES.map((c) => c.name);
    const acoustic = await this.findByName("Acoustic");
    if (acoustic) {
      await pool.query<ResultSetHeader>(
        `UPDATE songs s
         JOIN categories c ON s.category_id = c.id
         SET s.category_id = ?
         WHERE c.name NOT IN (?)`,
        [acoustic.id, allowedNames]
      );
      await pool.query<ResultSetHeader>(
        `UPDATE albums al
         JOIN categories c ON al.category_id = c.id
         SET al.category_id = ?
         WHERE c.name NOT IN (?)`,
        [acoustic.id, allowedNames]
      );
    }

    await pool.query<ResultSetHeader>(
      `DELETE FROM categories WHERE name NOT IN (?)`,
      [allowedNames]
    );
  },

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

  async findOrCreateByName(name: string): Promise<CategoryInfo> {
    const trimmed = name.trim();
    const existing = await this.findByName(trimmed);
    if (existing) return existing;
    const preset = DEFAULT_CATEGORIES.find((c) => c.name === trimmed);
    return this.create({
      name: trimmed,
      tagline: preset?.tagline,
      accentFrom: preset?.accentFrom,
      accentTo: preset?.accentTo,
    });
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

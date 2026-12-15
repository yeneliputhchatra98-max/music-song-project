import fs from "fs";
import path from "path";
import { pool } from "../config/db";
import { CategoryModel } from "./category.model";

export { CategoryModel } from "./category.model";
export { SongModel } from "./song.model";
export { AlbumModel } from "./album.model";
export { ArtistModel } from "./artist.model";
export { PlaylistModel } from "./playlist.model";
export { FavoriteModel } from "./favorite.model";
export { HistoryModel } from "./history.model";

export async function initializeDatabaseTables(): Promise<void> {
  const localSchemaPath = path.join(__dirname, "schema.sql");
  const fallbackSchemaPath = path.resolve(
    process.cwd(),
    "src",
    "models",
    "schema.sql"
  );
  const schemaPath = fs.existsSync(localSchemaPath)
    ? localSchemaPath
    : fallbackSchemaPath;
  const sql = fs.readFileSync(schemaPath, "utf8");

  const statements = sql
    .split(";")
    .map((s) =>
      s
        .split("\n")
        .filter((line) => !line.trim().startsWith("--"))
        .join("\n")
        .trim()
    )
    .filter((s) => s.length > 0);

  for (const statement of statements) {
    try {
      await pool.query(statement);
    } catch (err) {
      const mysqlErr = err as { code?: string };
      // Ignore duplicate index errors when re-running schema init
      if (mysqlErr?.code === "ER_DUP_KEYNAME") {
        continue;
      }
      throw err;
    }
  }

  await CategoryModel.ensureDefaultCategories();
}

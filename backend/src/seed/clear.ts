import { closeDatabasePool, pool } from "../config/db";

const TABLES = [
  "play_history",
  "favorites",
  "playlist_songs",
  "playlists",
  "songs",
  "albums",
  "artists",
  "categories",
] as const;

async function clearAllData(): Promise<void> {
  const connection = await pool.getConnection();
  try {
    await connection.query("SET FOREIGN_KEY_CHECKS = 0");
    for (const table of TABLES) {
      await connection.query(`TRUNCATE TABLE \`${table}\``);
      console.log(`Cleared table: ${table}`);
    }
  } finally {
    await connection.query("SET FOREIGN_KEY_CHECKS = 1");
    connection.release();
  }
  console.log("All MySQL data deleted successfully (tables kept intact).");
}

clearAllData()
  .catch((err) => {
    console.error("Failed to clear database:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabasePool();
  });

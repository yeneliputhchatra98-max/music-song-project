import fs from "fs";
import path from "path";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { closeDatabasePool, pool } from "../config/db";
import { STORAGE_PATHS, ensureStorageDirectories } from "../config/storage";
import { ArtistModel, CategoryModel, initializeDatabaseTables } from "../models";
import { extractAudioMetadata } from "../utils/audioMetadata";

const AUDIO_EXTENSIONS = new Set([".mp3", ".wav", ".ogg", ".flac", ".aac", ".m4a"]);
const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".svg"];

const DEFAULT_CATEGORIES = [
  { name: "Lo-Fi", tagline: "Warm tape haze & study grooves", accentFrom: "#1E3A34", accentTo: "#39D98A" },
  { name: "Synthwave", tagline: "Midnight drives & analog shimmer", accentFrom: "#3B1538", accentTo: "#FB7185" },
  { name: "Ambient", tagline: "Weightless textures for deep focus", accentFrom: "#14263B", accentTo: "#38BDF8" },
  { name: "Electronic", tagline: "Crisp pulses & architectural beats", accentFrom: "#1A1E42", accentTo: "#6366F1" },
  { name: "Chillhop", tagline: "Downtempo Rhodes & mellow swing", accentFrom: "#382414", accentTo: "#F59E0B" },
  { name: "Acoustic", tagline: "Intimate strings & morning light", accentFrom: "#193022", accentTo: "#34D399" },
];

interface ExistingSongRow extends RowDataPacket {
  id: number;
  audio_url: string;
}

function parseFilename(baseName: string): { title: string; artist: string } {
  const cleaned = baseName.replace(/[_]+/g, " ").trim();
  if (cleaned.includes(" - ")) {
    const [left, ...rest] = cleaned.split(" - ");
    return {
      title: rest.join(" - ").trim() || left.trim(),
      artist: left.trim() || "Unknown Artist",
    };
  }
  // Handle known filenames without " - " separator
  if (cleaned.toLowerCase() === "stay with me thol sophiti") {
    return { title: "Stay with me", artist: "Thol Sophiti" };
  }
  if (cleaned.includes("អូនលែងវិលវិញ") && cleaned.includes("ថុល សុភិទិ")) {
    return { title: "អូនលែងវិលវិញ (Lip-Sync Version)", artist: "ថុល សុភិទិ" };
  }
  return { title: cleaned, artist: "Unknown Artist" };
}

function findMatchingCover(baseName: string): string | null {
  for (const ext of IMAGE_EXTENSIONS) {
    const candidate = `${baseName}${ext}`;
    if (fs.existsSync(path.join(STORAGE_PATHS.covers, candidate))) {
      return `/storage/covers/${candidate}`;
    }
  }
  return null;
}

async function syncMusicFromStorage(): Promise<void> {
  ensureStorageDirectories();
  await initializeDatabaseTables();

  // Ensure categories exist
  for (const cat of DEFAULT_CATEGORIES) {
    await pool.query(
      `INSERT IGNORE INTO categories (name, tagline, accent_from, accent_to) VALUES (?, ?, ?, ?)`,
      [cat.name, cat.tagline, cat.accentFrom, cat.accentTo]
    );
  }
  const defaultCategory = await CategoryModel.findByName("Acoustic");

  // Clear songs/albums/artists/playlists/favorites/history whose audio files no longer exist
  const connection = await pool.getConnection();
  try {
    await connection.query("SET FOREIGN_KEY_CHECKS = 0");
    const [existingSongs] = await connection.query<ExistingSongRow[]>(
      `SELECT id, audio_url FROM songs`
    );
    const missingSongIds: number[] = [];
    for (const row of existingSongs) {
      const fileName = path.basename(row.audio_url);
      if (!fs.existsSync(path.join(STORAGE_PATHS.music, fileName))) {
        missingSongIds.push(Number(row.id));
      }
    }

    if (missingSongIds.length > 0) {
      await connection.query(`DELETE FROM play_history WHERE song_id IN (?)`, [missingSongIds]);
      await connection.query(`DELETE FROM favorites WHERE song_id IN (?)`, [missingSongIds]);
      await connection.query(`DELETE FROM playlist_songs WHERE song_id IN (?)`, [missingSongIds]);
      await connection.query(`DELETE FROM songs WHERE id IN (?)`, [missingSongIds]);
      console.log(`Removed ${missingSongIds.length} sample song(s) with missing .mp3 files.`);
    }

    // Remove unused empty sample albums & artists that have 0 songs
    await connection.query(
      `DELETE FROM albums WHERE id NOT IN (SELECT DISTINCT album_id FROM songs WHERE album_id IS NOT NULL)`
    );
    await connection.query(
      `DELETE FROM artists WHERE id NOT IN (SELECT DISTINCT artist_id FROM songs)`
    );
  } finally {
    await connection.query("SET FOREIGN_KEY_CHECKS = 1");
    connection.release();
  }

  // Scan storage/music for real audio files
  const files = fs
    .readdirSync(STORAGE_PATHS.music)
    .filter((f) => AUDIO_EXTENSIONS.has(path.extname(f).toLowerCase()));

  if (files.length === 0) {
    console.log("No audio files found in storage/music/.");
    return;
  }

  let addedCount = 0;
  for (const file of files) {
    const audioUrl = `/storage/music/${file}`;
    const [existing] = await pool.query<ExistingSongRow[]>(
      `SELECT id, audio_url FROM songs WHERE audio_url = ? LIMIT 1`,
      [audioUrl]
    );
    if (existing.length > 0) {
      console.log(`Already in DB: ${file}`);
      continue;
    }

    const filePath = path.join(STORAGE_PATHS.music, file);
    const baseName = path.basename(file, path.extname(file));
    const meta = await extractAudioMetadata(filePath);
    const fallback = parseFilename(baseName);

    const title = meta.title?.trim() || fallback.title;
    const artistName = meta.artist?.trim() || fallback.artist;
    const durationSec = meta.duration || 0;
    const coverUrl = findMatchingCover(baseName);

    const artist = await ArtistModel.findOrCreateByName(artistName);

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO songs (title, artist_id, album_id, category_id, cover_url, audio_url, duration_sec)
       VALUES (?, ?, NULL, ?, ?, ?, ?)`,
      [
        title,
        artist.id,
        defaultCategory?.id ?? null,
        coverUrl,
        audioUrl,
        durationSec,
      ]
    );

    addedCount++;
    console.log(
      `Added song #${result.insertId}: "${title}" by ${artistName} (${durationSec}s)`
    );
  }

  console.log(`Sync complete. Added ${addedCount} real track(s) from storage/music/.`);
}

syncMusicFromStorage()
  .catch((err) => {
    console.error("Sync failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabasePool();
  });

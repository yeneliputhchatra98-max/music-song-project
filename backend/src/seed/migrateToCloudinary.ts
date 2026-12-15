import fs from "fs";
import path from "path";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { ensureCloudinaryConfig } from "../config/cloudinary";
import { closeDatabasePool, pool, testDatabaseConnection } from "../config/db";
import { STORAGE_PATHS } from "../config/storage";
import {
  uploadAudioToCloudinary,
  uploadCoverToCloudinary,
} from "../services/cloudinary-upload.service";

interface SongMediaRow extends RowDataPacket {
  id: number;
  title: string;
  audio_url: string;
  cover_url: string | null;
}

interface AlbumMediaRow extends RowDataPacket {
  id: number;
  title: string;
  cover_url: string | null;
}

interface ArtistMediaRow extends RowDataPacket {
  id: number;
  name: string;
  avatar_url: string | null;
}

function isRemoteUrl(url: string | null | undefined): boolean {
  return Boolean(url && /^https?:\/\//i.test(url));
}

function resolveLocalFile(
  mediaUrl: string | null | undefined,
  defaultDir: string
): string | null {
  if (!mediaUrl || isRemoteUrl(mediaUrl)) return null;

  const cleaned = mediaUrl.replace(/^\/+/, "");
  const candidates: string[] = [];

  if (cleaned.startsWith("storage/")) {
    const relative = cleaned.slice("storage/".length);
    candidates.push(path.resolve(STORAGE_PATHS.root, relative));
  } else {
    candidates.push(path.resolve(STORAGE_PATHS.root, cleaned));
  }
  candidates.push(path.resolve(defaultDir, path.basename(mediaUrl)));

  for (const candidate of candidates) {
    if (
      candidate.startsWith(STORAGE_PATHS.root) &&
      fs.existsSync(candidate) &&
      fs.statSync(candidate).isFile()
    ) {
      return candidate;
    }
  }

  return null;
}

async function migrateToCloudinary(): Promise<void> {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const limitArg = args.find((a) => a.startsWith("--limit="));
  const songLimit = limitArg
    ? Math.max(1, Number.parseInt(limitArg.split("=")[1] ?? "", 10) || 0)
    : 0;

  if (!dryRun) {
    ensureCloudinaryConfig();
  }

  await testDatabaseConnection();

  const uploadedCache = new Map<string, string>();
  let migratedSongs = 0;
  let migratedAlbums = 0;
  let migratedArtists = 0;
  let skippedMissing = 0;

  const uploadOnce = async (
    localPath: string,
    kind: "audio" | "cover" | "artist"
  ): Promise<string> => {
    const cached = uploadedCache.get(localPath);
    if (cached) return cached;

    if (dryRun) {
      const fakeUrl = `[DRY-RUN:${kind}] ${path.basename(localPath)}`;
      uploadedCache.set(localPath, fakeUrl);
      return fakeUrl;
    }

    let url: string;
    if (kind === "audio") {
      const res = await uploadAudioToCloudinary(localPath);
      url = res.url;
    } else if (kind === "artist") {
      const res = await uploadCoverToCloudinary(
        localPath,
        "personal-music/artists"
      );
      url = res.url;
    } else {
      const res = await uploadCoverToCloudinary(
        localPath,
        "personal-music/covers"
      );
      url = res.url;
    }

    uploadedCache.set(localPath, url);
    return url;
  };

  console.log(
    dryRun
      ? "Running Cloudinary migration in DRY-RUN mode (no uploads or DB updates)..."
      : "Starting migration of local MP3 & Cover files to Cloudinary..."
  );

  // 1. Migrate songs (audio_url & cover_url)
  const [songs] = await pool.query<SongMediaRow[]>(
    `SELECT id, title, audio_url, cover_url FROM songs ORDER BY id ASC`
  );

  const songsToProcess = songLimit > 0 ? songs.slice(0, songLimit) : songs;
  for (const song of songsToProcess) {
    let nextAudioUrl = song.audio_url;
    let nextCoverUrl = song.cover_url;
    let changed = false;

    if (!isRemoteUrl(song.audio_url)) {
      const localAudio = resolveLocalFile(song.audio_url, STORAGE_PATHS.music);
      if (localAudio) {
        nextAudioUrl = await uploadOnce(localAudio, "audio");
        changed = true;
      } else {
        skippedMissing += 1;
        console.warn(
          `[SKIP] Song #${song.id} "${song.title}" — local audio not found: ${song.audio_url}`
        );
      }
    }

    if (song.cover_url && !isRemoteUrl(song.cover_url)) {
      const localCover = resolveLocalFile(song.cover_url, STORAGE_PATHS.covers);
      if (localCover) {
        nextCoverUrl = await uploadOnce(localCover, "cover");
        changed = true;
      } else {
        skippedMissing += 1;
        console.warn(
          `[SKIP] Song #${song.id} "${song.title}" — local cover not found: ${song.cover_url}`
        );
      }
    }

    if (changed) {
      if (!dryRun) {
        await pool.query<ResultSetHeader>(
          `UPDATE songs SET audio_url = ?, cover_url = ? WHERE id = ?`,
          [nextAudioUrl, nextCoverUrl, song.id]
        );
      }
      migratedSongs += 1;
      console.log(
        `[SONG #${song.id}] "${song.title}" -> audio=${nextAudioUrl} | cover=${nextCoverUrl ?? "none"}`
      );
    }
  }

  // 2. Migrate album covers
  if (songLimit === 0) {
    const [albums] = await pool.query<AlbumMediaRow[]>(
      `SELECT id, title, cover_url FROM albums ORDER BY id ASC`
    );

    for (const album of albums) {
      if (!album.cover_url || isRemoteUrl(album.cover_url)) continue;
      const localCover = resolveLocalFile(
        album.cover_url,
        STORAGE_PATHS.covers
      );
      if (!localCover) {
        skippedMissing += 1;
        console.warn(
          `[SKIP] Album #${album.id} "${album.title}" — local cover not found: ${album.cover_url}`
        );
        continue;
      }

      const nextCoverUrl = await uploadOnce(localCover, "cover");
      if (!dryRun) {
        await pool.query<ResultSetHeader>(
          `UPDATE albums SET cover_url = ? WHERE id = ?`,
          [nextCoverUrl, album.id]
        );
      }
      migratedAlbums += 1;
      console.log(`[ALBUM #${album.id}] "${album.title}" -> ${nextCoverUrl}`);
    }

    // 3. Migrate artist avatars
    const [artists] = await pool.query<ArtistMediaRow[]>(
      `SELECT id, name, avatar_url FROM artists ORDER BY id ASC`
    );

    for (const artist of artists) {
      if (!artist.avatar_url || isRemoteUrl(artist.avatar_url)) continue;
      const localAvatar = resolveLocalFile(
        artist.avatar_url,
        STORAGE_PATHS.artists
      );
      if (!localAvatar) {
        skippedMissing += 1;
        console.warn(
          `[SKIP] Artist #${artist.id} "${artist.name}" — local avatar not found: ${artist.avatar_url}`
        );
        continue;
      }

      const nextAvatarUrl = await uploadOnce(localAvatar, "artist");
      if (!dryRun) {
        await pool.query<ResultSetHeader>(
          `UPDATE artists SET avatar_url = ? WHERE id = ?`,
          [nextAvatarUrl, artist.id]
        );
      }
      migratedArtists += 1;
      console.log(
        `[ARTIST #${artist.id}] "${artist.name}" -> ${nextAvatarUrl}`
      );
    }
  }

  console.log("\nMigration Summary:");
  console.log(`- Unique files uploaded: ${uploadedCache.size}`);
  console.log(`- Songs updated:         ${migratedSongs}`);
  console.log(`- Albums updated:        ${migratedAlbums}`);
  console.log(`- Artists updated:       ${migratedArtists}`);
  console.log(`- Missing local files:   ${skippedMissing}`);
}

migrateToCloudinary()
  .catch((err) => {
    console.error("Cloudinary migration failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabasePool();
  });

import { ResultSetHeader, RowDataPacket } from "mysql2";
import { closeDatabasePool, pool } from "../config/db";
import { initializeDatabaseTables } from "../models";

interface IdRow extends RowDataPacket {
  id: number;
}

const SEED_CATEGORIES = [
  {
    name: "Lo-Fi",
    tagline: "Warm tape haze & study grooves",
    accentFrom: "#1E3A34",
    accentTo: "#39D98A",
  },
  {
    name: "Synthwave",
    tagline: "Midnight drives & analog shimmer",
    accentFrom: "#3B1538",
    accentTo: "#FB7185",
  },
  {
    name: "Ambient",
    tagline: "Weightless textures for deep focus",
    accentFrom: "#14263B",
    accentTo: "#38BDF8",
  },
  {
    name: "Electronic",
    tagline: "Crisp pulses & architectural beats",
    accentFrom: "#1A1E42",
    accentTo: "#6366F1",
  },
  {
    name: "Chillhop",
    tagline: "Downtempo Rhodes & mellow swing",
    accentFrom: "#382414",
    accentTo: "#F59E0B",
  },
  {
    name: "Acoustic",
    tagline: "Intimate strings & morning light",
    accentFrom: "#193022",
    accentTo: "#34D399",
  },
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
    name: "មនោសញ្ចេតនា",
    tagline: "បទចម្រៀងមនោសញ្ចេតនា ស្រទន់ ជ្រាលជ្រៅ",
    accentFrom: "#3B1A2E",
    accentTo: "#FB7185",
  },
];

const SEED_ARTISTS = [
  {
    name: "Nora Vance",
    avatarUrl: "/storage/artists/nora-vance.svg",
    bio: "Late-night tape textures and minimalist piano sketches.",
  },
  {
    name: "Kaito Mori",
    avatarUrl: "/storage/artists/kaito-mori.svg",
    bio: "Rain-soaked beats recorded between Tokyo and Kyoto.",
  },
  {
    name: "Solstice Club",
    avatarUrl: "/storage/artists/solstice-club.svg",
    bio: "Retro-futuristic analog arpeggios and wide night horizons.",
  },
  {
    name: "Elara Lin",
    avatarUrl: "/storage/artists/elara-lin.svg",
    bio: "Warm fingerstyle resonance paired with quiet ambient air.",
  },
  {
    name: "Vespera",
    avatarUrl: "/storage/artists/vespera.svg",
    bio: "Precision club rhythms sculpted for deep focus sessions.",
  },
  {
    name: "Taro & The Tides",
    avatarUrl: "/storage/artists/taro-tides.svg",
    bio: "Sun-faded cassette grooves from the coastal studio.",
  },
];

const SEED_ALBUMS = [
  {
    title: "Midnight Glass",
    artist: "Nora Vance",
    category: "Lo-Fi",
    coverUrl: "/storage/covers/midnight-glass.svg",
    releaseYear: 2025,
  },
  {
    title: "Kyoto Raindrops",
    artist: "Kaito Mori",
    category: "Lo-Fi",
    coverUrl: "/storage/covers/kyoto-raindrops.svg",
    releaseYear: 2025,
  },
  {
    title: "Neon Horizon",
    artist: "Solstice Club",
    category: "Synthwave",
    coverUrl: "/storage/covers/neon-horizon.svg",
    releaseYear: 2024,
  },
  {
    title: "Quiet Cedar",
    artist: "Elara Lin",
    category: "Acoustic",
    coverUrl: "/storage/covers/quiet-cedar.svg",
    releaseYear: 2025,
  },
  {
    title: "Pulse Architecture",
    artist: "Vespera",
    category: "Electronic",
    coverUrl: "/storage/covers/pulse-architecture.svg",
    releaseYear: 2026,
  },
  {
    title: "Driftwood Tape",
    artist: "Taro & The Tides",
    category: "Chillhop",
    coverUrl: "/storage/covers/driftwood-tape.svg",
    releaseYear: 2024,
  },
];

const SEED_SONGS = [
  {
    title: "Midnight Glass",
    artist: "Nora Vance",
    album: "Midnight Glass",
    category: "Lo-Fi",
    coverUrl: "/storage/covers/midnight-glass.svg",
    audioUrl: "/storage/music/midnight-glass.mp3",
    durationSec: 30,
  },
  {
    title: "Velvet Static",
    artist: "Nora Vance",
    album: "Midnight Glass",
    category: "Ambient",
    coverUrl: "/storage/covers/midnight-glass.svg",
    audioUrl: "/storage/music/velvet-static.mp3",
    durationSec: 28,
  },
  {
    title: "Kyoto Raindrops",
    artist: "Kaito Mori",
    album: "Kyoto Raindrops",
    category: "Lo-Fi",
    coverUrl: "/storage/covers/kyoto-raindrops.svg",
    audioUrl: "/storage/music/kyoto-raindrops.mp3",
    durationSec: 32,
  },
  {
    title: "Late Train Home",
    artist: "Kaito Mori",
    album: "Kyoto Raindrops",
    category: "Chillhop",
    coverUrl: "/storage/covers/kyoto-raindrops.svg",
    audioUrl: "/storage/music/late-train-home.mp3",
    durationSec: 28,
  },
  {
    title: "Neon Horizon",
    artist: "Solstice Club",
    album: "Neon Horizon",
    category: "Synthwave",
    coverUrl: "/storage/covers/neon-horizon.svg",
    audioUrl: "/storage/music/neon-horizon.mp3",
    durationSec: 30,
  },
  {
    title: "Chrome Boulevard",
    artist: "Solstice Club",
    album: "Neon Horizon",
    category: "Electronic",
    coverUrl: "/storage/covers/neon-horizon.svg",
    audioUrl: "/storage/music/chrome-boulevard.mp3",
    durationSec: 26,
  },
  {
    title: "Quiet Cedar",
    artist: "Elara Lin",
    album: "Quiet Cedar",
    category: "Acoustic",
    coverUrl: "/storage/covers/quiet-cedar.svg",
    audioUrl: "/storage/music/quiet-cedar.mp3",
    durationSec: 30,
  },
  {
    title: "Morning Window",
    artist: "Elara Lin",
    album: "Quiet Cedar",
    category: "Ambient",
    coverUrl: "/storage/covers/quiet-cedar.svg",
    audioUrl: "/storage/music/morning-window.mp3",
    durationSec: 28,
  },
  {
    title: "Pulse Architecture",
    artist: "Vespera",
    album: "Pulse Architecture",
    category: "Electronic",
    coverUrl: "/storage/covers/pulse-architecture.svg",
    audioUrl: "/storage/music/pulse-architecture.mp3",
    durationSec: 28,
  },
  {
    title: "Afterglow Grid",
    artist: "Vespera",
    album: "Pulse Architecture",
    category: "Synthwave",
    coverUrl: "/storage/covers/pulse-architecture.svg",
    audioUrl: "/storage/music/afterglow-grid.mp3",
    durationSec: 32,
  },
  {
    title: "Driftwood Tape",
    artist: "Taro & The Tides",
    album: "Driftwood Tape",
    category: "Chillhop",
    coverUrl: "/storage/covers/driftwood-tape.svg",
    audioUrl: "/storage/music/driftwood-tape.mp3",
    durationSec: 28,
  },
  {
    title: "Harbor Lights",
    artist: "Taro & The Tides",
    album: "Driftwood Tape",
    category: "Acoustic",
    coverUrl: "/storage/covers/driftwood-tape.svg",
    audioUrl: "/storage/music/harbor-lights.mp3",
    durationSec: 30,
  },
];

const SEED_PLAYLISTS = [
  {
    name: "Late Night Focus",
    description: "Warm lo-fi and ambient tracks for deep coding sessions.",
    songs: [
      "Midnight Glass",
      "Kyoto Raindrops",
      "Velvet Static",
      "Morning Window",
    ],
  },
  {
    name: "Neon Night Drive",
    description: "High-contrast synthwave and crisp electronic energy.",
    songs: [
      "Neon Horizon",
      "Pulse Architecture",
      "Afterglow Grid",
      "Chrome Boulevard",
    ],
  },
  {
    name: "Sunday Morning Coffee",
    description: "Acoustic plucks and coastal chillhop to start the day slow.",
    songs: [
      "Quiet Cedar",
      "Driftwood Tape",
      "Harbor Lights",
      "Late Train Home",
    ],
  },
];

const SEED_FAVORITES = [
  "Midnight Glass",
  "Kyoto Raindrops",
  "Neon Horizon",
  "Quiet Cedar",
];

const SEED_RECENT = [
  "Kyoto Raindrops",
  "Midnight Glass",
  "Neon Horizon",
  "Pulse Architecture",
  "Quiet Cedar",
  "Driftwood Tape",
];

async function seed(): Promise<void> {
  console.log("Ensuring MySQL tables exist...");
  await initializeDatabaseTables();

  // 1. Categories
  const categoryIds = new Map<string, number>();
  for (const cat of SEED_CATEGORIES) {
    await pool.query(
      `INSERT IGNORE INTO categories (name, tagline, accent_from, accent_to)
       VALUES (?, ?, ?, ?)`,
      [cat.name, cat.tagline, cat.accentFrom, cat.accentTo]
    );
    const [rows] = await pool.query<IdRow[]>(
      `SELECT id FROM categories WHERE name = ? LIMIT 1`,
      [cat.name]
    );
    if (rows[0]) categoryIds.set(cat.name, Number(rows[0].id));
  }

  // 2. Artists
  const artistIds = new Map<string, number>();
  for (const artist of SEED_ARTISTS) {
    await pool.query(
      `INSERT IGNORE INTO artists (name, avatar_url, bio)
       VALUES (?, ?, ?)`,
      [artist.name, artist.avatarUrl, artist.bio]
    );
    const [rows] = await pool.query<IdRow[]>(
      `SELECT id FROM artists WHERE name = ? LIMIT 1`,
      [artist.name]
    );
    if (rows[0]) artistIds.set(artist.name, Number(rows[0].id));
  }

  // 3. Albums
  const albumIds = new Map<string, number>();
  for (const album of SEED_ALBUMS) {
    const artistId = artistIds.get(album.artist)!;
    const categoryId = categoryIds.get(album.category) ?? null;

    const [existing] = await pool.query<IdRow[]>(
      `SELECT id FROM albums WHERE title = ? AND artist_id = ? LIMIT 1`,
      [album.title, artistId]
    );

    if (existing[0]) {
      albumIds.set(album.title, Number(existing[0].id));
    } else {
      const [result] = await pool.query<ResultSetHeader>(
        `INSERT INTO albums (title, artist_id, category_id, cover_url, release_year)
         VALUES (?, ?, ?, ?, ?)`,
        [album.title, artistId, categoryId, album.coverUrl, album.releaseYear]
      );
      albumIds.set(album.title, result.insertId);
    }
  }

  // 4. Songs
  const songIds = new Map<string, number>();
  for (const song of SEED_SONGS) {
    const artistId = artistIds.get(song.artist)!;
    const albumId = albumIds.get(song.album) ?? null;
    const categoryId = categoryIds.get(song.category) ?? null;

    const [existing] = await pool.query<IdRow[]>(
      `SELECT id FROM songs WHERE title = ? AND artist_id = ? LIMIT 1`,
      [song.title, artistId]
    );

    if (existing[0]) {
      songIds.set(song.title, Number(existing[0].id));
    } else {
      const [result] = await pool.query<ResultSetHeader>(
        `INSERT INTO songs (title, artist_id, album_id, category_id, cover_url, audio_url, duration_sec)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          song.title,
          artistId,
          albumId,
          categoryId,
          song.coverUrl,
          song.audioUrl,
          song.durationSec,
        ]
      );
      songIds.set(song.title, result.insertId);
    }
  }

  // 5. Playlists & Playlist Songs
  for (const pl of SEED_PLAYLISTS) {
    let playlistId: number;
    const [existing] = await pool.query<IdRow[]>(
      `SELECT id FROM playlists WHERE name = ? LIMIT 1`,
      [pl.name]
    );

    if (existing[0]) {
      playlistId = Number(existing[0].id);
    } else {
      const [result] = await pool.query<ResultSetHeader>(
        `INSERT INTO playlists (name, description) VALUES (?, ?)`,
        [pl.name, pl.description]
      );
      playlistId = result.insertId;
    }

    for (let i = 0; i < pl.songs.length; i++) {
      const songId = songIds.get(pl.songs[i]);
      if (songId) {
        await pool.query(
          `INSERT IGNORE INTO playlist_songs (playlist_id, song_id, position)
           VALUES (?, ?, ?)`,
          [playlistId, songId, i]
        );
      }
    }
  }

  // 6. Favorites
  for (const title of SEED_FAVORITES) {
    const songId = songIds.get(title);
    if (songId) {
      await pool.query(`INSERT IGNORE INTO favorites (song_id) VALUES (?)`, [
        songId,
      ]);
    }
  }

  // 7. Play History (only seed if empty so re-running doesn't duplicate plays)
  const [historyCheck] = await pool.query<IdRow[]>(
    `SELECT id FROM play_history LIMIT 1`
  );
  if (historyCheck.length === 0) {
    for (let i = 0; i < SEED_RECENT.length; i++) {
      const songId = songIds.get(SEED_RECENT[i]);
      if (songId) {
        const minutesAgo = i * 5;
        await pool.query(
          `INSERT INTO play_history (song_id, played_at)
           VALUES (?, DATE_SUB(NOW(), INTERVAL ? MINUTE))`,
          [songId, minutesAgo]
        );
      }
    }
  }

  console.log("Seed completed successfully.");
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabasePool();
  });

# Personal Music Studio (`music-song-project`)

Full-stack personal music player & library built with **Next.js (TypeScript + Tailwind CSS)** and **Express + TypeScript + MySQL**.

## Project Structure

```text
music-song/
├── backend/          # Express + TypeScript + MySQL REST API & HTTP Range audio streaming
└── personal-music/   # Next.js 16 + React 19 frontend (White/Pink theme + EN/ខ្មែរ i18n)
```

## Features

- **Music Streaming:** HTTP `206 Partial Content` audio streaming with seeking, shuffle, repeat, and Media Session controls
- **Library & Organization:** Songs, Albums, Artists, Categories, Playlists (create/edit/delete + add/remove tracks), Favorites, Play History, and Search
- **Upload & Edit Songs:** Upload MP3/WAV/M4A files with automatic duration extraction (`music-metadata`) and edit cover art, title, artist, or category directly from the UI
- **Bilingual UI:** Instant English / Khmer (`EN | ខ្មែរ`) language switcher

## Getting Started

### 1. Backend (`backend/`)

```bash
cd backend
cp .env.example .env   # Configure MySQL credentials (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME)
npm install
npm run dev
```

Useful scripts:
- `npm run seed` — Create MySQL tables and insert sample catalog
- `npm run sync:music` — Scan `backend/storage/music/` and sync local `.mp3` files into MySQL
- `npm run db:clear` — Truncate all MySQL tables (keeps table schema)

### 2. Frontend (`personal-music/`)

```bash
cd personal-music
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:4000
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

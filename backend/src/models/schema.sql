-- Personal Music MySQL Schema (Aligned with normalized INT AUTO_INCREMENT tables)

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  tagline VARCHAR(150),
  accent_from VARCHAR(20),
  accent_to VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS artists (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS albums (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  artist_id INT NOT NULL,
  category_id INT,
  cover_url TEXT,
  release_year INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_albums_artist
    FOREIGN KEY (artist_id)
    REFERENCES artists(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_albums_category
    FOREIGN KEY (category_id)
    REFERENCES categories(id)
    ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS songs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  artist_id INT NOT NULL,
  album_id INT,
  category_id INT,
  cover_url TEXT,
  audio_url TEXT NOT NULL,
  duration_sec INT NOT NULL CHECK (duration_sec >= 0),
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_songs_artist
    FOREIGN KEY (artist_id)
    REFERENCES artists(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_songs_album
    FOREIGN KEY (album_id)
    REFERENCES albums(id)
    ON DELETE SET NULL,

  CONSTRAINT fk_songs_category
    FOREIGN KEY (category_id)
    REFERENCES categories(id)
    ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS playlists (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS playlist_songs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  playlist_id INT NOT NULL,
  song_id INT NOT NULL,
  position INT NOT NULL DEFAULT 0,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  UNIQUE (playlist_id, song_id),

  CONSTRAINT fk_playlist_songs_playlist
    FOREIGN KEY (playlist_id)
    REFERENCES playlists(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_playlist_songs_song
    FOREIGN KEY (song_id)
    REFERENCES songs(id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS favorites (
  id INT AUTO_INCREMENT PRIMARY KEY,
  song_id INT NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_favorites_song
    FOREIGN KEY (song_id)
    REFERENCES songs(id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS play_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  song_id INT NOT NULL,
  played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_play_history_song
    FOREIGN KEY (song_id)
    REFERENCES songs(id)
    ON DELETE CASCADE
);

-- Indexes
CREATE INDEX idx_songs_title
ON songs(title);

CREATE INDEX idx_songs_artist
ON songs(artist_id);

CREATE INDEX idx_songs_category
ON songs(category_id);

CREATE INDEX idx_songs_added_at
ON songs(added_at DESC);

CREATE INDEX idx_play_history_played_at
ON play_history(played_at DESC);

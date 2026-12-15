"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Language, TRANSLATIONS, Translations } from "@/lib/i18n";
import { Song } from "@/types/music";
import {
  AudioEngineActions,
  AudioEngineState,
  useAudioEngine,
} from "./useAudioEngine";
import {
  LibraryActions,
  LibraryState,
  useLibraryState,
} from "./useLibraryState";

interface ModalControls {
  songForPlaylistModal: Song | null;
  openAddToPlaylist: (song: Song) => void;
  closeAddToPlaylist: () => void;
  isCreatePlaylistOpen: boolean;
  openCreatePlaylist: () => void;
  closeCreatePlaylist: () => void;
  isUploadSongOpen: boolean;
  openUploadSong: () => void;
  closeUploadSong: () => void;
  songForEditModal: Song | null;
  openEditSong: (song: Song) => void;
  closeEditSong: () => void;
  songForDeleteModal: Song | null;
  openDeleteSong: (song: Song) => void;
  closeDeleteSong: () => void;
  toastMessage: string | null;
  showToast: (message: string) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: Translations;
}

export type MusicContextValue = AudioEngineState &
  AudioEngineActions &
  LibraryState &
  LibraryActions &
  ModalControls;

const MusicContext = createContext<MusicContextValue | null>(null);

const LANG_STORAGE_KEY = "pmusic_lang_v1";

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const library = useLibraryState();
  const [lang, setLangState] = useState<Language>("en");
  const [songForPlaylistModal, setSongForPlaylistModal] = useState<Song | null>(
    null
  );
  const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState(false);
  const [isUploadSongOpen, setIsUploadSongOpen] = useState(false);
  const [songForEditModal, setSongForEditModal] = useState<Song | null>(null);
  const [songForDeleteModal, setSongForDeleteModal] = useState<Song | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem(LANG_STORAGE_KEY);
        if (saved === "km" || saved === "en") {
          setLangState(saved);
          document.documentElement.lang = saved;
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    if (typeof document !== "undefined") {
      document.documentElement.lang = nextLang;
    }
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "en" ? "km" : "en");
  }, [lang, setLang]);

  const t = useMemo(() => TRANSLATIONS[lang], [lang]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  const handleSongPlay = useCallback(
    (song: Song) => {
      library.recordRecentlyPlayed(song.id);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [library.recordRecentlyPlayed]
  );

  const audio = useAudioEngine({
    songs: library.allSongs,
    onSongPlay: handleSongPlay,
  });

  const openAddToPlaylist = useCallback((song: Song) => {
    setSongForPlaylistModal(song);
  }, []);

  const closeAddToPlaylist = useCallback(() => {
    setSongForPlaylistModal(null);
  }, []);

  const openCreatePlaylist = useCallback(() => {
    setIsCreatePlaylistOpen(true);
  }, []);

  const closeCreatePlaylist = useCallback(() => {
    setIsCreatePlaylistOpen(false);
  }, []);

  const openUploadSong = useCallback(() => {
    setIsUploadSongOpen(true);
  }, []);

  const closeUploadSong = useCallback(() => {
    setIsUploadSongOpen(false);
  }, []);

  const openEditSong = useCallback((song: Song) => {
    setSongForEditModal(song);
  }, []);

  const closeEditSong = useCallback(() => {
    setSongForEditModal(null);
  }, []);

  const openDeleteSong = useCallback((song: Song) => {
    setSongForDeleteModal(song);
  }, []);

  const closeDeleteSong = useCallback(() => {
    setSongForDeleteModal(null);
  }, []);

  const deleteSong = useCallback(
    async (songId: string) => {
      await library.deleteSong(songId);
      audio.removeSongFromQueue(songId);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [library.deleteSong, audio.removeSongFromQueue]
  );

  const value = useMemo<MusicContextValue>(
    () => ({
      ...audio,
      ...library,
      deleteSong,
      songForPlaylistModal,
      openAddToPlaylist,
      closeAddToPlaylist,
      isCreatePlaylistOpen,
      openCreatePlaylist,
      closeCreatePlaylist,
      isUploadSongOpen,
      openUploadSong,
      closeUploadSong,
      songForEditModal,
      openEditSong,
      closeEditSong,
      songForDeleteModal,
      openDeleteSong,
      closeDeleteSong,
      toastMessage,
      showToast,
      lang,
      setLang,
      toggleLang,
      t,
    }),
    [
      audio,
      library,
      deleteSong,
      songForPlaylistModal,
      openAddToPlaylist,
      closeAddToPlaylist,
      isCreatePlaylistOpen,
      openCreatePlaylist,
      closeCreatePlaylist,
      isUploadSongOpen,
      openUploadSong,
      closeUploadSong,
      songForEditModal,
      openEditSong,
      closeEditSong,
      songForDeleteModal,
      openDeleteSong,
      closeDeleteSong,
      toastMessage,
      showToast,
      lang,
      setLang,
      toggleLang,
      t,
    ]
  );

  return (
    <MusicContext.Provider value={value}>{children}</MusicContext.Provider>
  );
}

export function useMusic(): MusicContextValue {
  const ctx = useContext(MusicContext);
  if (!ctx) {
    throw new Error("useMusic must be used within a MusicProvider");
  }
  return ctx;
}

"use client";

import React, { Suspense } from "react";
import { AddToPlaylistModal } from "./AddToPlaylistModal";
import { CreatePlaylistModal } from "./CreatePlaylistModal";
import { CuteBackgroundEffects } from "./CuteBackgroundEffects";
import { DeleteSongModal } from "./DeleteSongModal";
import { EditSongModal } from "./EditSongModal";
import { MobileNav } from "./MobileNav";
import { MusicPlayer } from "./MusicPlayer";
import { PwaRegister } from "./PwaRegister";
import { Sidebar } from "./Sidebar";
import { UploadSongModal } from "./UploadSongModal";
import { useMusic } from "@/hooks/MusicProvider";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { toastMessage } = useMusic();

  return (
    <div className="relative flex h-screen supports-[height:100dvh]:h-dvh w-full overflow-hidden bg-gradient-to-br from-white via-[#FFF4F8] to-[#FFE7F0] text-[#1F1523]">
      <PwaRegister />

      {/* Cute Animated Pastel Background */}
      <CuteBackgroundEffects variant="app" active />

      {/* Desktop Left Sidebar */}
      <Suspense
        fallback={
          <aside className="hidden md:flex md:w-56 lg:w-64 xl:w-68 shrink-0 bg-white/85 border-r border-pink-200/70 h-full relative z-10" />
        }
      >
        <div className="relative z-10 flex shrink-0">
          <Sidebar />
        </div>
      </Suspense>

      {/* Main Scrollable Content Area */}
      <main className="relative z-10 flex-1 min-w-0 h-full overflow-y-auto overflow-x-hidden scroll-smooth overscroll-y-contain">
        <div className="max-w-7xl mx-auto pl-[max(14px,env(safe-area-inset-left))] pr-[max(14px,env(safe-area-inset-right))] sm:px-6 lg:px-8 pt-[calc(16px+env(safe-area-inset-top))] sm:pt-[calc(24px+env(safe-area-inset-top))] pb-[calc(160px+env(safe-area-inset-bottom))] md:pb-[calc(120px+env(safe-area-inset-bottom))]">
          {children}
        </div>
      </main>

      {/* Persistent Fixed Bottom Music Player (Desktop + Mobile Mini & Full Sheet) */}
      <MusicPlayer />

      {/* Mobile Bottom Navigation */}
      <Suspense
        fallback={
          <div className="md:hidden fixed bottom-0 inset-x-0 h-16 bg-white/95 border-t border-pink-200/70" />
        }
      >
        <MobileNav />
      </Suspense>

      {/* Global Modals */}
      <AddToPlaylistModal />
      <CreatePlaylistModal />
      <UploadSongModal />
      <EditSongModal />
      <DeleteSongModal />

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 -translate-x-1/2 bottom-[calc(144px+env(safe-area-inset-bottom))] md:bottom-26 z-50 px-4 py-2.5 rounded-full bg-white border border-pink-300 text-xs sm:text-sm font-semibold text-[#1F1523] shadow-xl shadow-pink-500/15 whitespace-nowrap max-w-[90vw] truncate"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

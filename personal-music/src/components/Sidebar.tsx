"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Disc3,
  Heart,
  Home,
  Library,
  ListMusic,
  Plus,
  Search,
  Upload,
} from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Sidebar() {
  const pathname = usePathname();
  const { playlists, favoriteIds, openCreatePlaylist, openUploadSong, t } =
    useMusic();

  const navItems = [
    { href: "/", label: t.navHome, icon: Home },
    { href: "/search", label: t.navSearch, icon: Search },
    { href: "/library", label: t.navLibrary, icon: Library },
    { href: "/favorites", label: t.navFavorites, icon: Heart },
  ];

  return (
    <aside className="hidden md:flex md:w-56 lg:w-64 xl:w-68 shrink-0 flex-col bg-white/85 backdrop-blur-xl border-r border-pink-200/70 h-full select-none">
      {/* Brand header */}
      <div className="px-6 pt-6 pb-5 flex items-center gap-3">
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-400 to-pink-600 flex items-center justify-center shadow-lg shadow-pink-500/25 group-hover:scale-105 transition-transform">
            <Disc3 className="w-5 h-5 text-white" strokeWidth={2.3} />
          </div>
          <div>
            <p className="text-[15px] font-bold tracking-tight text-[#1F1523] leading-none">
              Aurelia
            </p>
            <p className="text-[11px] font-medium text-[#7D6680] mt-1">
              {t.brandSubtitle}
            </p>
          </div>
        </Link>
      </div>

      {/* Language Switcher */}
      <div className="px-5 pb-4">
        <LanguageSwitcher />
      </div>

      {/* Primary navigation */}
      <nav aria-label="Main navigation" className="px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-pink-100/90 text-pink-700 font-semibold shadow-sm shadow-pink-500/5"
                  : "text-[#6B5A6E] hover:text-[#1F1523] hover:bg-pink-50/80"
              }`}
            >
              <span className="flex items-center gap-3.5">
                <Icon
                  className={`w-[19px] h-[19px] transition-colors ${
                    isActive ? "text-pink-600" : "text-[#9A889D]"
                  }`}
                />
                {item.label}
              </span>
              {item.href === "/favorites" && favoriteIds.length > 0 && (
                <span className="text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-full bg-pink-100 text-pink-600">
                  {favoriteIds.length}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Upload Song CTA */}
      <div className="px-3 pt-4">
        <button
          type="button"
          onClick={openUploadSong}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 active:scale-[0.98] text-white text-sm font-bold shadow-md shadow-pink-500/25 transition-all cursor-pointer"
        >
          <Upload className="w-4 h-4" strokeWidth={2.4} />
          {t.uploadSong}
        </button>
      </div>

      {/* Divider */}
      <div className="mx-5 my-4 h-px bg-pink-200/70" />

      {/* Playlists section */}
      <div className="flex-1 min-h-0 flex flex-col px-3 pb-24">
        <div className="px-3 mb-2.5 flex items-center justify-between">
          <Link
            href="/playlists"
            className={`text-xs font-semibold uppercase tracking-wider transition-colors ${
              pathname.startsWith("/playlists")
                ? "text-pink-600"
                : "text-[#9A889D] hover:text-[#1F1523]"
            }`}
          >
            {t.navPlaylists}
          </Link>
          <button
            type="button"
            onClick={openCreatePlaylist}
            title={t.createPlaylist}
            aria-label={t.createPlaylist}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#7D6680] hover:text-pink-600 hover:bg-pink-50 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-0.5 pr-1">
          {playlists.length === 0 ? (
            <button
              type="button"
              onClick={openCreatePlaylist}
              className="w-full text-left px-3 py-3 rounded-xl border border-dashed border-pink-300/80 text-xs text-[#7D6680] hover:border-pink-500 hover:text-pink-600 hover:bg-pink-50/50 transition-colors cursor-pointer"
            >
              {t.createFirstPlaylist}
            </button>
          ) : (
            playlists.map((pl) => {
              const href = `/playlists/${pl.id}`;
              const isActive = pathname === href;
              return (
                <Link
                  key={pl.id}
                  href={href}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm transition-colors ${
                    isActive
                      ? "bg-pink-100/90 text-pink-700 font-semibold"
                      : "text-[#6B5A6E] hover:text-[#1F1523] hover:bg-pink-50/80"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <ListMusic
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? "text-pink-600" : "text-[#9A889D]"
                      }`}
                    />
                    <span className="truncate">{pl.name}</span>
                  </span>
                  <span className="text-[11px] tabular-nums text-[#9A889D] shrink-0">
                    {pl.songIds.length}
                  </span>
                </Link>
              );
            })
          )}
        </div>

        {/* All playlists overview link */}
        <Link
          href="/playlists"
          className="mt-3 mx-1 px-3 py-2 rounded-xl bg-pink-50 hover:bg-pink-100/80 border border-pink-200/60 text-xs font-medium text-[#6B5A6E] hover:text-[#1F1523] flex items-center justify-between transition-colors"
        >
          <span>{t.managePlaylists}</span>
          <span className="tabular-nums text-pink-600 font-semibold">
            {playlists.length}
          </span>
        </Link>
      </div>
    </aside>
  );
}

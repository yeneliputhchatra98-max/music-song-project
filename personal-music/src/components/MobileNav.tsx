"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, Library, Search } from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";

export function MobileNav() {
  const pathname = usePathname();
  const { t } = useMusic();

  const tabs = [
    { href: "/", label: t.navHome, icon: Home },
    { href: "/search", label: t.navSearch, icon: Search },
    { href: "/library", label: t.navLibrary, icon: Library },
    { href: "/favorites", label: t.navFavorites, icon: Heart },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-pink-200/70 pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
    >
      <div className="grid grid-cols-4 h-16 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            tab.href === "/"
              ? pathname === "/"
              : pathname.startsWith(tab.href) ||
                (tab.href === "/library" && pathname.startsWith("/playlists"));

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center gap-1 px-1 min-w-0 transition-colors touch-manipulation ${
                isActive ? "text-pink-600" : "text-[#8C7A8F] active:text-[#1F1523]"
              }`}
            >
              <Icon
                className="w-5 h-5 shrink-0"
                strokeWidth={isActive ? 2.4 : 1.9}
              />
              <span className="text-[10px] min-[360px]:text-[11px] font-medium leading-none truncate max-w-full">
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

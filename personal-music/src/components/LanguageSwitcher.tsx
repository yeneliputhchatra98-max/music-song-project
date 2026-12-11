"use client";

import { Languages } from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";

interface LanguageSwitcherProps {
  compact?: boolean;
}

export function LanguageSwitcher({ compact = false }: LanguageSwitcherProps) {
  const { lang, setLang } = useMusic();

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={`inline-flex items-center rounded-full bg-pink-50 border border-pink-200/80 p-0.5 ${
        compact ? "text-[11px]" : "text-xs"
      }`}
    >
      {!compact && (
        <span className="pl-2 pr-1 text-pink-500">
          <Languages className="w-3.5 h-3.5" />
        </span>
      )}
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`px-2.5 py-1 rounded-full font-semibold transition-all cursor-pointer ${
          lang === "en"
            ? "bg-pink-500 text-white shadow-sm"
            : "text-[#6B5A6E] hover:text-[#1F1523]"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("km")}
        className={`px-2.5 py-1 rounded-full font-semibold transition-all cursor-pointer ${
          lang === "km"
            ? "bg-pink-500 text-white shadow-sm"
            : "text-[#6B5A6E] hover:text-[#1F1523]"
        }`}
      >
        ខ្មែរ
      </button>
    </div>
  );
}

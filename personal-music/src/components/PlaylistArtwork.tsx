"use client";

import { ListMusic } from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";

interface PlaylistArtworkProps {
  songIds: string[];
  className?: string;
}

export function PlaylistArtwork({
  songIds,
  className = "w-full aspect-square rounded-xl",
}: PlaylistArtworkProps) {
  const { getSongById } = useMusic();
  const covers = Array.from(
    new Set(
      songIds
        .map((id) => getSongById(id)?.cover)
        .filter((c): c is string => Boolean(c))
    )
  ).slice(0, 4);

  if (covers.length === 0) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-[#FFF0F6] via-[#FFE2EE] to-[#FBCFE8] border border-pink-200/70 flex items-center justify-center`}
      >
        <ListMusic className="w-10 h-10 text-pink-500/80" />
      </div>
    );
  }

  if (covers.length < 4) {
    return (
      <div className={`${className} overflow-hidden bg-pink-50`}>
        <img
          src={covers[0]}
          alt="Playlist artwork"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${className} overflow-hidden bg-pink-50 grid grid-cols-2 grid-rows-2`}
    >
      {covers.map((src, idx) => (
        <img
          key={`${src}-${idx}`}
          src={src}
          alt=""
          className="w-full h-full object-cover"
        />
      ))}
    </div>
  );
}

import { Suspense } from "react";
import { PlaylistDetailView } from "@/components/PlaylistDetailView";

function PlaylistDetailFallback() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-5 w-28 rounded-lg bg-[#191D24]" />
      <div className="h-48 w-full rounded-3xl bg-[#191D24]" />
      <div className="h-64 w-full rounded-2xl bg-[#191D24]" />
    </div>
  );
}

export default function PlaylistDetailPage() {
  return (
    <Suspense fallback={<PlaylistDetailFallback />}>
      <PlaylistDetailView />
    </Suspense>
  );
}

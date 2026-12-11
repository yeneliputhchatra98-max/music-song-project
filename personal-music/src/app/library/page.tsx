import { Suspense } from "react";
import { LibraryView } from "@/components/LibraryView";

function LibraryFallback() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-9 w-48 rounded-xl bg-[#191D24]" />
      <div className="h-11 w-full rounded-xl bg-[#191D24]" />
      <div className="h-72 w-full rounded-2xl bg-[#191D24]" />
    </div>
  );
}

export default function LibraryPage() {
  return (
    <Suspense fallback={<LibraryFallback />}>
      <LibraryView />
    </Suspense>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import {
  AudioLines,
  Check,
  ChevronDown,
  Disc3,
  Headphones,
  ImagePlus,
  Loader2,
  Mic2,
  Music2,
  Tag,
  Upload,
  UserRound,
  X,
} from "lucide-react";

function getCategoryIcon(catName: string) {
  switch (catName) {
    case "R&B":
      return Headphones;
    case "Hip-Hop":
      return Mic2;
    case "Remix":
      return Disc3;
    case "Acoustic":
      return Music2;
    default:
      return Tag;
  }
}
import { useMusic } from "@/hooks/MusicProvider";
import { apiUploadSong } from "@/lib/api";

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function UploadSongModal() {
  const {
    isUploadSongOpen,
    closeUploadSong,
    categories,
    addUploadedSong,
    refreshCatalog,
    showToast,
    t,
  } = useMusic();

  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [category, setCategory] = useState("R&B");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const categoryMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!coverFile) {
      setCoverPreview(null);
      return;
    }
    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  useEffect(() => {
    if (!isCategoryOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        categoryMenuRef.current &&
        !categoryMenuRef.current.contains(e.target as Node)
      ) {
        setIsCategoryOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsCategoryOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isCategoryOpen]);

  if (!isUploadSongOpen) return null;

  const resetForm = () => {
    setAudioFile(null);
    setCoverFile(null);
    setCoverPreview(null);
    setTitle("");
    setArtist("");
    setCategory(categories[0]?.name ?? "R&B");
    setIsCategoryOpen(false);
    setError(null);
    if (audioInputRef.current) audioInputRef.current.value = "";
    if (coverInputRef.current) coverInputRef.current.value = "";
  };

  const handleClose = () => {
    if (isSubmitting) return;
    resetForm();
    closeUploadSong();
  };

  const handleAudioSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setAudioFile(file);
    setError(null);

    if (file && !title.trim()) {
      const base = file.name.replace(/\.[^/.]+$/, "").trim();
      if (base.includes(" - ")) {
        const [left, ...rest] = base.split(" - ");
        if (!artist.trim()) setArtist(left.trim());
        setTitle(rest.join(" - ").trim());
      } else {
        setTitle(base);
      }
    }
  };

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setCoverFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioFile) {
      setError(t.errSelectAudio);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const uploaded = await apiUploadSong({
        audio: audioFile,
        cover: coverFile,
        title: title.trim() || undefined,
        artist: artist.trim() || undefined,
        category,
      });

      addUploadedSong(uploaded);
      await refreshCatalog();
      resetForm();
      closeUploadSong();
      showToast(t.toastUploaded(uploaded.title));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errUploadFailed);
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryOptions =
    categories.length > 0
      ? categories.map((c) => c.name)
      : ["R&B", "Hip-Hop", "Remix", "Acoustic"];
  const CategoryIcon = getCategoryIcon(category);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Upload song"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))] bg-pink-950/30 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white border border-pink-200 shadow-2xl shadow-pink-500/15 overflow-hidden max-h-[92dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-pink-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1F1523] leading-tight">
                {t.uploadModalTitle}
              </h3>
              <p className="text-[11px] text-[#6B5A6E]">
                {t.uploadModalSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#7D6680] hover:text-[#1F1523] hover:bg-pink-50 cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          {/* Audio File Drop/Picker */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#7D6680] mb-1.5">
              {t.audioFileLabel}
            </label>
            <input
              ref={audioInputRef}
              type="file"
              accept=".mp3,.wav,.ogg,.flac,.aac,.m4a,audio/*"
              onChange={handleAudioSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => audioInputRef.current?.click()}
              className={`w-full px-4 py-4 rounded-xl border border-dashed text-left flex items-center gap-3.5 transition-colors cursor-pointer ${
                audioFile
                  ? "bg-pink-50 border-pink-400"
                  : "bg-[#FFF8FA] border-pink-300/80 hover:border-pink-400 hover:bg-pink-50/70"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center shrink-0">
                <Music2 className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                {audioFile ? (
                  <>
                    <p className="text-sm font-semibold text-[#1F1523] truncate">
                      {audioFile.name}
                    </p>
                    <p className="text-xs text-pink-600 mt-0.5">
                      {formatFileSize(audioFile.size)} · {t.clickToChange}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-semibold text-[#1F1523]">
                      {t.chooseAudioFile}
                    </p>
                    <p className="text-xs text-[#8C7A8F] mt-0.5">
                      {t.audioFormatsHint}
                    </p>
                  </>
                )}
              </div>
            </button>
          </div>

          {/* Cover & Details Row */}
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Optional Cover Art */}
            <div className="sm:w-28 shrink-0">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#7D6680] mb-1.5">
                {t.coverLabel}
              </label>
              <input
                ref={coverInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.svg,image/*"
                onChange={handleCoverSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                className="w-28 h-28 rounded-xl bg-[#FFF8FA] border border-dashed border-pink-300/80 hover:border-pink-400 overflow-hidden flex flex-col items-center justify-center gap-1.5 text-[#8C7A8F] hover:text-pink-600 transition-colors cursor-pointer"
              >
                {coverPreview ? (
                  <img
                    src={coverPreview}
                    alt="Cover preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <ImagePlus className="w-5 h-5" />
                    <span className="text-[11px] font-medium">{t.addCover}</span>
                  </>
                )}
              </button>
            </div>

            {/* Title & Artist */}
            <div className="flex-1 space-y-3">
              <div>
                <label
                  htmlFor="upload-title"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#7D6680] mb-1.5"
                >
                  {t.songTitleLabel}
                </label>
                <div className="relative flex items-center">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 flex h-6 w-6 items-center justify-center rounded-lg bg-pink-100/90 text-pink-600"
                  >
                    <AudioLines className="w-3.5 h-3.5" />
                  </span>
                  <input
                    id="upload-title"
                    type="text"
                    autoComplete="off"
                    maxLength={180}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t.songTitlePlaceholder}
                    className="w-full pl-11 pr-3.5 py-2.5 rounded-xl bg-[#FFF8FA] border border-pink-200 hover:border-pink-300 text-sm font-medium text-[#1F1523] placeholder-[#9A889D] focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-200/60 transition-all"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="upload-artist"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#7D6680] mb-1.5"
                >
                  {t.artistLabel}
                </label>
                <div className="relative flex items-center">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 flex h-6 w-6 items-center justify-center rounded-lg bg-pink-100/90 text-pink-600"
                  >
                    <UserRound className="w-3.5 h-3.5" />
                  </span>
                  <input
                    id="upload-artist"
                    type="text"
                    autoComplete="off"
                    maxLength={120}
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                    placeholder={t.artistPlaceholder}
                    className="w-full pl-11 pr-3.5 py-2.5 rounded-xl bg-[#FFF8FA] border border-pink-200 hover:border-pink-300 text-sm font-medium text-[#1F1523] placeholder-[#9A889D] focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-200/60 transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Category */}
          <div ref={categoryMenuRef} className="relative">
            <label
              id="upload-category-label"
              className="block text-xs font-semibold uppercase tracking-wider text-[#7D6680] mb-1.5"
            >
              {t.categoryLabel}
            </label>
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={isCategoryOpen}
              aria-labelledby="upload-category-label"
              onClick={() => setIsCategoryOpen((prev) => !prev)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#FFF8FA] border text-sm font-medium text-[#1F1523] transition-all cursor-pointer touch-manipulation ${
                isCategoryOpen
                  ? "border-pink-400 ring-2 ring-pink-200/60"
                  : "border-pink-200 hover:border-pink-300"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-pink-100/90 text-pink-600"
                >
                  <CategoryIcon className="w-3.5 h-3.5" />
                </span>
                <span className="truncate">{category}</span>
              </span>
              <span
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pink-100/80 text-pink-500"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    isCategoryOpen ? "rotate-180" : ""
                  }`}
                />
              </span>
            </button>

            {isCategoryOpen && (
              <ul
                role="listbox"
                aria-labelledby="upload-category-label"
                className="absolute bottom-full left-0 right-0 mb-1.5 z-20 rounded-xl bg-white border border-pink-200 shadow-xl shadow-pink-500/15 p-1.5 max-h-48 overflow-y-auto overscroll-contain space-y-0.5"
              >
                {categoryOptions.map((catName) => {
                  const ItemIcon = getCategoryIcon(catName);
                  const selected = catName === category;
                  return (
                    <li key={catName} role="option" aria-selected={selected}>
                      <button
                        type="button"
                        onClick={() => {
                          setCategory(catName);
                          setIsCategoryOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer touch-manipulation ${
                          selected
                            ? "bg-pink-100/90 text-pink-700"
                            : "text-[#1F1523] hover:bg-pink-50"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
                              selected
                                ? "bg-pink-500 text-white"
                                : "bg-pink-50 text-pink-500"
                            }`}
                          >
                            <ItemIcon className="w-3.5 h-3.5" />
                          </span>
                          <span className="truncate">{catName}</span>
                        </span>
                        {selected && (
                          <Check className="w-4 h-4 shrink-0 text-pink-600" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-sm font-medium text-[#6B5A6E] hover:text-[#1F1523] hover:bg-pink-50 transition-colors cursor-pointer disabled:opacity-40"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={!audioFile || isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 disabled:opacity-40 text-white text-sm font-bold shadow-md shadow-pink-500/20 transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t.uploading}
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  {t.uploadSong}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

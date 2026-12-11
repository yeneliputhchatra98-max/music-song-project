"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Music2, Upload, X } from "lucide-react";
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
    artists,
    refreshCatalog,
    showToast,
    t,
  } = useMusic();

  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [category, setCategory] = useState("Acoustic");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!coverFile) {
      setCoverPreview(null);
      return;
    }
    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  if (!isUploadSongOpen) return null;

  const resetForm = () => {
    setAudioFile(null);
    setCoverFile(null);
    setCoverPreview(null);
    setTitle("");
    setArtist("");
    setCategory(categories[0]?.name ?? "Acoustic");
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
      : ["Lo-Fi", "Synthwave", "Ambient", "Electronic", "Chillhop", "Acoustic"];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Upload song"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-pink-950/30 backdrop-blur-sm"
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
                <input
                  id="upload-title"
                  type="text"
                  maxLength={180}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t.songTitlePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8FA] border border-pink-200 text-sm text-[#1F1523] placeholder-[#9A889D] focus:outline-none focus:border-pink-400"
                />
              </div>

              <div>
                <label
                  htmlFor="upload-artist"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#7D6680] mb-1.5"
                >
                  {t.artistLabel}
                </label>
                <input
                  id="upload-artist"
                  type="text"
                  list="existing-artists"
                  maxLength={120}
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  placeholder={t.artistPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8FA] border border-pink-200 text-sm text-[#1F1523] placeholder-[#9A889D] focus:outline-none focus:border-pink-400"
                />
                <datalist id="existing-artists">
                  {artists.map((a) => (
                    <option key={a.id} value={a.name} />
                  ))}
                </datalist>
              </div>
            </div>
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="upload-category"
              className="block text-xs font-semibold uppercase tracking-wider text-[#7D6680] mb-1.5"
            >
              {t.categoryLabel}
            </label>
            <select
              id="upload-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8FA] border border-pink-200 text-sm text-[#1F1523] focus:outline-none focus:border-pink-400 cursor-pointer"
            >
              {categoryOptions.map((catName) => (
                <option
                  key={catName}
                  value={catName}
                  className="bg-white text-[#1F1523]"
                >
                  {catName}
                </option>
              ))}
            </select>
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

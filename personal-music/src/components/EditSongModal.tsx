"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Pencil, Save, X } from "lucide-react";
import { useMusic } from "@/hooks/MusicProvider";
import { apiUpdateSong } from "@/lib/api";

export function EditSongModal() {
  const {
    songForEditModal,
    closeEditSong,
    categories,
    artists,
    refreshCatalog,
    showToast,
    t,
  } = useMusic();

  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [category, setCategory] = useState("Acoustic");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const coverInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!songForEditModal) return;
    setTitle(songForEditModal.title);
    setArtist(songForEditModal.artist);
    setCategory(songForEditModal.category || categories[0]?.name || "Acoustic");
    setCoverFile(null);
    setCoverPreview(null);
    setError(null);
    if (coverInputRef.current) coverInputRef.current.value = "";
  }, [songForEditModal, categories]);

  useEffect(() => {
    if (!coverFile) {
      setCoverPreview(null);
      return;
    }
    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  if (!songForEditModal) return null;

  const song = songForEditModal;

  const handleClose = () => {
    if (isSubmitting) return;
    closeEditSong();
  };

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setCoverFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(t.errTitleRequired);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const updated = await apiUpdateSong(song.id, {
        title: title.trim(),
        artist: artist.trim() || "Unknown Artist",
        category,
        cover: coverFile,
      });

      await refreshCatalog();
      closeEditSong();
      showToast(t.toastUpdated(updated.title));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errUpdateFailed);
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryOptions = Array.from(
    new Set([
      ...(categories.length > 0
        ? categories.map((c) => c.name)
        : [
            "Lo-Fi",
            "Synthwave",
            "Ambient",
            "Electronic",
            "Chillhop",
            "Acoustic",
          ]),
      ...(category ? [category] : []),
    ])
  );

  const displayCover = coverPreview || song.cover;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edit song"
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
              <Pencil className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1F1523] leading-tight">
                {t.editModalTitle}
              </h3>
              <p className="text-[11px] text-[#6B5A6E]">
                {t.editModalSubtitle}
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
          {/* Cover & Details Row */}
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Cover Art Picker */}
            <div className="sm:w-32 shrink-0">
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
                className="group relative w-32 h-32 rounded-xl bg-[#FFF8FA] border border-dashed border-pink-300/90 hover:border-pink-500 overflow-hidden flex flex-col items-center justify-center gap-1.5 text-[#8C7A8F] hover:text-pink-600 transition-colors cursor-pointer"
              >
                {displayCover ? (
                  <>
                    <img
                      src={displayCover}
                      alt="Cover preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-pink-950/45 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-white">
                      <ImagePlus className="w-5 h-5" />
                      <span className="text-[11px] font-semibold">
                        {t.changeCover}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <ImagePlus className="w-5 h-5" />
                    <span className="text-[11px] font-medium">{t.addCover}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                className="mt-1.5 w-32 text-[11px] font-semibold text-pink-600 hover:text-pink-700 text-center cursor-pointer"
              >
                {coverFile ? t.changeSelectedImage : t.addOrChangeCover}
              </button>
            </div>

            {/* Title & Artist */}
            <div className="flex-1 space-y-3">
              <div>
                <label
                  htmlFor="edit-song-title"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#7D6680] mb-1.5"
                >
                  {t.songTitleLabel}
                </label>
                <input
                  id="edit-song-title"
                  type="text"
                  required
                  maxLength={180}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t.songTitlePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8FA] border border-pink-200 text-sm text-[#1F1523] placeholder-[#9A889D] focus:outline-none focus:border-pink-400"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-song-artist"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#7D6680] mb-1.5"
                >
                  {t.artistLabel}
                </label>
                <input
                  id="edit-song-artist"
                  type="text"
                  list="edit-existing-artists"
                  maxLength={120}
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  placeholder={t.artistPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8FA] border border-pink-200 text-sm text-[#1F1523] placeholder-[#9A889D] focus:outline-none focus:border-pink-400"
                />
                <datalist id="edit-existing-artists">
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
              htmlFor="edit-song-category"
              className="block text-xs font-semibold uppercase tracking-wider text-[#7D6680] mb-1.5"
            >
              {t.categoryLabel}
            </label>
            <select
              id="edit-song-category"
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
              disabled={!title.trim() || isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 disabled:opacity-40 text-white text-sm font-bold shadow-md shadow-pink-500/20 transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t.saving}
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {t.saveChanges}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import crypto from "crypto";
import path from "path";
import multer from "multer";
import { STORAGE_PATHS, ensureStorageDirectories } from "../config/storage";
import { ApiError } from "../utils/apiError";

ensureStorageDirectories();

const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    if (file.fieldname === "audio") {
      cb(null, STORAGE_PATHS.music);
    } else if (file.fieldname === "cover") {
      cb(null, STORAGE_PATHS.covers);
    } else if (file.fieldname === "avatar") {
      cb(null, STORAGE_PATHS.artists);
    } else {
      cb(new ApiError(400, `Unsupported upload field: ${file.fieldname}`), "");
    }
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const unique = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
    cb(null, `${unique}${ext}`);
  },
});

const ALLOWED_AUDIO_MIME = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "audio/flac",
  "audio/x-flac",
  "audio/aac",
  "audio/mp4",
  "audio/x-m4a",
]);

const ALLOWED_AUDIO_EXT = new Set([
  ".mp3",
  ".wav",
  ".ogg",
  ".flac",
  ".aac",
  ".m4a",
]);

const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);

const ALLOWED_IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".svg"]);

export const uploadMedia = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB max
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    if (file.fieldname === "audio") {
      if (ALLOWED_AUDIO_MIME.has(file.mimetype) || ALLOWED_AUDIO_EXT.has(ext)) {
        cb(null, true);
      } else {
        cb(new ApiError(400, "Only audio files (mp3, wav, ogg, flac, aac, m4a) are allowed"));
      }
      return;
    }

    if (file.fieldname === "cover" || file.fieldname === "avatar") {
      if (ALLOWED_IMAGE_MIME.has(file.mimetype) || ALLOWED_IMAGE_EXT.has(ext)) {
        cb(null, true);
      } else {
        cb(new ApiError(400, "Only image files (jpg, png, webp, svg) are allowed"));
      }
      return;
    }

    cb(new ApiError(400, `Unexpected file field: ${file.fieldname}`));
  },
});

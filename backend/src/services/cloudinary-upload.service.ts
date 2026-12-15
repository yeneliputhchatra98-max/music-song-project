import fs from "fs";
import { cloudinary, ensureCloudinaryConfig } from "../config/cloudinary";
import { env } from "../config/env";

export interface CloudinaryAudioUploadResult {
  url: string;
  publicId: string;
  duration?: number;
}

export interface CloudinaryCoverUploadResult {
  url: string;
  publicId: string;
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME &&
      env.CLOUDINARY_API_KEY &&
      env.CLOUDINARY_API_SECRET
  );
}

export function shouldUseCloudinary(): boolean {
  return env.NODE_ENV === "production" || isCloudinaryConfigured();
}

export async function uploadAudioToCloudinary(
  filePath: string
): Promise<CloudinaryAudioUploadResult> {
  ensureCloudinaryConfig();

  const result = await cloudinary.uploader.upload(filePath, {
    resource_type: "video",
    folder: "personal-music/audio",
    use_filename: true,
    unique_filename: true,
    timeout: 120000,
  });

  const duration =
    typeof result.duration === "number" && Number.isFinite(result.duration)
      ? Math.round(result.duration)
      : undefined;

  return {
    url: result.secure_url,
    publicId: result.public_id,
    duration,
  };
}

export async function uploadCoverToCloudinary(
  filePath: string,
  folder = "personal-music/covers"
): Promise<CloudinaryCoverUploadResult> {
  ensureCloudinaryConfig();

  const result = await cloudinary.uploader.upload(filePath, {
    resource_type: "image",
    folder,
    use_filename: true,
    unique_filename: true,
    timeout: 60000,
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
}

export async function removeLocalTempFile(filePath?: string): Promise<void> {
  if (!filePath) return;
  try {
    await fs.promises.unlink(filePath);
  } catch {
    // Ignore cleanup errors if the temp file was already removed
  }
}

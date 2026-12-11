import fs from "fs";
import path from "path";
import { env } from "./env";

const storageRoot = path.resolve(process.cwd(), env.STORAGE_DIR);

export const STORAGE_PATHS = {
  root: storageRoot,
  music: path.join(storageRoot, "music"),
  covers: path.join(storageRoot, "covers"),
  artists: path.join(storageRoot, "artists"),
} as const;

export function ensureStorageDirectories(): void {
  Object.values(STORAGE_PATHS).forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
}

import fs from "fs";
import path from "path";
import { Readable } from "stream";
import { ReadableStream as WebReadableStream } from "stream/web";
import { Request, Response } from "express";
import { STORAGE_PATHS } from "../config/storage";
import { SongService } from "../services/song.service";
import { ApiError } from "../utils/apiError";
import { asyncHandler } from "../utils/asyncHandler";
import { parseIdParam } from "../utils/parseId";

const MIME_BY_EXT: Record<string, string> = {
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".flac": "audio/flac",
  ".aac": "audio/aac",
  ".m4a": "audio/mp4",
};

function isRemoteUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

async function streamRemoteAudio(
  audioUrl: string,
  req: Request,
  res: Response
): Promise<void> {
  const controller = new AbortController();
  let nodeStream: Readable | null = null;

  const handleClose = () => {
    controller.abort();
    nodeStream?.destroy();
  };
  res.on("close", handleClose);

  try {
    const upstreamHeaders: Record<string, string> = {};
    if (req.headers.range) {
      upstreamHeaders.Range = req.headers.range;
    }

    const upstream = await fetch(audioUrl, {
      headers: upstreamHeaders,
      signal: controller.signal,
    });

    if (upstream.status === 416) {
      const contentRange = upstream.headers.get("content-range");
      if (contentRange) {
        res.setHeader("Content-Range", contentRange);
      }
      res.status(416).end();
      res.off("close", handleClose);
      return;
    }

    if (!upstream.ok && upstream.status !== 206) {
      res.off("close", handleClose);
      throw new ApiError(
        upstream.status === 404 ? 404 : 502,
        `Failed to fetch remote audio stream (${upstream.status})`
      );
    }

    const contentType = upstream.headers.get("content-type") ?? "audio/mpeg";
    const contentLength = upstream.headers.get("content-length");
    const contentRange = upstream.headers.get("content-range");
    const acceptRanges = upstream.headers.get("accept-ranges") ?? "bytes";

    res.status(upstream.status);
    res.setHeader("Content-Type", contentType);
    res.setHeader("Accept-Ranges", acceptRanges);
    if (contentLength) {
      res.setHeader("Content-Length", contentLength);
    }
    if (contentRange) {
      res.setHeader("Content-Range", contentRange);
    }

    if (!upstream.body) {
      res.end();
      res.off("close", handleClose);
      return;
    }

    nodeStream = Readable.fromWeb(
      upstream.body as unknown as WebReadableStream<Uint8Array>
    );

    const cleanup = () => {
      res.off("close", handleClose);
    };
    res.once("finish", cleanup);

    nodeStream.on("error", () => {
      cleanup();
      if (!res.headersSent) {
        res.status(502).end();
      } else if (!res.writableEnded) {
        res.end();
      }
    });

    nodeStream.pipe(res);
  } catch (err) {
    res.off("close", handleClose);
    if ((err as { name?: string })?.name === "AbortError") {
      return;
    }
    throw err;
  }
}

export const StreamController = {
  streamSong: asyncHandler(async (req: Request, res: Response) => {
    const songId = parseIdParam(req.params.songId, "songId");
    const song = await SongService.getSongById(songId);

    if (isRemoteUrl(song.audioUrl)) {
      await streamRemoteAudio(song.audioUrl, req, res);
      return;
    }

    const fileName = path.basename(song.audioUrl);
    const filePath = path.resolve(STORAGE_PATHS.music, fileName);

    if (!filePath.startsWith(STORAGE_PATHS.music) || !fs.existsSync(filePath)) {
      throw new ApiError(404, `Audio file not found in storage: ${fileName}`);
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_BY_EXT[ext] ?? "audio/mpeg";
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = Number.parseInt(parts[0], 10);
      const end = parts[1] ? Number.parseInt(parts[1], 10) : fileSize - 1;

      if (
        Number.isNaN(start) ||
        Number.isNaN(end) ||
        start > end ||
        start >= fileSize
      ) {
        res.status(416).set("Content-Range", `bytes */${fileSize}`).end();
        return;
      }

      const chunkSize = end - start + 1;
      res.writeHead(206, {
        "Content-Range": `bytes ${start}-${end}/${fileSize}`,
        "Accept-Ranges": "bytes",
        "Content-Length": chunkSize,
        "Content-Type": contentType,
      });

      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }

    res.writeHead(200, {
      "Content-Length": fileSize,
      "Content-Type": contentType,
      "Accept-Ranges": "bytes",
    });

    fs.createReadStream(filePath).pipe(res);
  }),
};

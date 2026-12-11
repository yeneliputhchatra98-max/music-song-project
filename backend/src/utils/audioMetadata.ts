export interface ExtractedAudioMetadata {
  duration: number;
  title?: string;
  artist?: string;
  album?: string;
}

export async function extractAudioMetadata(
  filePath: string
): Promise<ExtractedAudioMetadata> {
  try {
    const mm = await import("music-metadata");
    const metadata = await mm.parseFile(filePath);
    return {
      duration: Math.round(metadata.format.duration ?? 0),
      title: metadata.common.title,
      artist: metadata.common.artist,
      album: metadata.common.album,
    };
  } catch {
    return { duration: 0 };
  }
}

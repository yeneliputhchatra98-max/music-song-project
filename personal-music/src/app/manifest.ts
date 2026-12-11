import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Aurelia — Personal Music",
    short_name: "Aurelia",
    description:
      "Private personal music player and library inspired by Spotify and Apple Music.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF5F8",
    theme_color: "#EC4899",
    icons: [
      {
        src: "/app-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}

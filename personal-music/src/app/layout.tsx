import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/AppShell";
import { MusicProvider } from "@/hooks/MusicProvider";
import { battambang, robotoSlab } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aurelia — Personal Music",
  description:
    "A modern, private personal music player and library inspired by Spotify and Apple Music.",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/app-icon.svg", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Aurelia Music",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFF5F8",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${robotoSlab.variable} ${battambang.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-gradient-to-br from-white via-[#FFF4F8] to-[#FFE8F1] text-[#1F1523] font-sans selection:bg-pink-300/40 selection:text-[#1F1523]">
        <MusicProvider>
          <AppShell>{children}</AppShell>
        </MusicProvider>
      </body>
    </html>
  );
}

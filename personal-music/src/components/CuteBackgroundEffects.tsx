"use client";

import React from "react";

interface CuteBackgroundEffectsProps {
  variant?: "app" | "player";
  active?: boolean;
}

interface FloatingItem {
  id: string;
  kind: "heart" | "note" | "double-note" | "bubble" | "sparkle";
  left: string;
  size: number;
  duration: string;
  delay: string;
  drift: string;
  opacity: number;
  color: string;
}

interface SparkleSpot {
  id: string;
  top: string;
  left: string;
  size: number;
  duration: string;
  delay: string;
  color: string;
}

const FLOATING_ITEMS: FloatingItem[] = [
  {
    id: "f1",
    kind: "heart",
    left: "8%",
    size: 14,
    duration: "13s",
    delay: "0s",
    drift: "16px",
    opacity: 0.42,
    color: "#F472B6",
  },
  {
    id: "f2",
    kind: "note",
    left: "19%",
    size: 15,
    duration: "15s",
    delay: "-4s",
    drift: "-14px",
    opacity: 0.38,
    color: "#EC4899",
  },
  {
    id: "f3",
    kind: "bubble",
    left: "31%",
    size: 12,
    duration: "12s",
    delay: "-7s",
    drift: "12px",
    opacity: 0.48,
    color: "#F9A8D4",
  },
  {
    id: "f4",
    kind: "sparkle",
    left: "44%",
    size: 13,
    duration: "16s",
    delay: "-2s",
    drift: "-16px",
    opacity: 0.42,
    color: "#F472B6",
  },
  {
    id: "f5",
    kind: "double-note",
    left: "58%",
    size: 16,
    duration: "14s",
    delay: "-9s",
    drift: "15px",
    opacity: 0.36,
    color: "#EC4899",
  },
  {
    id: "f6",
    kind: "heart",
    left: "72%",
    size: 12,
    duration: "11.5s",
    delay: "-5s",
    drift: "-12px",
    opacity: 0.44,
    color: "#FB7185",
  },
  {
    id: "f7",
    kind: "bubble",
    left: "84%",
    size: 15,
    duration: "15.5s",
    delay: "-11s",
    drift: "14px",
    opacity: 0.42,
    color: "#FBCFE8",
  },
  {
    id: "f8",
    kind: "note",
    left: "92%",
    size: 13,
    duration: "13.5s",
    delay: "-3s",
    drift: "-12px",
    opacity: 0.38,
    color: "#F472B6",
  },
  {
    id: "f9",
    kind: "bubble",
    left: "14%",
    size: 9,
    duration: "10.5s",
    delay: "-6s",
    drift: "10px",
    opacity: 0.46,
    color: "#F9A8D4",
  },
  {
    id: "f10",
    kind: "heart",
    left: "65%",
    size: 10,
    duration: "12.5s",
    delay: "-1.5s",
    drift: "-10px",
    opacity: 0.38,
    color: "#F472B6",
  },
];

const SPARKLE_SPOTS: SparkleSpot[] = [
  {
    id: "s1",
    top: "11%",
    left: "12%",
    size: 14,
    duration: "3.4s",
    delay: "0s",
    color: "#F472B6",
  },
  {
    id: "s2",
    top: "18%",
    left: "86%",
    size: 16,
    duration: "4.1s",
    delay: "-1.3s",
    color: "#EC4899",
  },
  {
    id: "s3",
    top: "42%",
    left: "9%",
    size: 11,
    duration: "3.8s",
    delay: "-2.1s",
    color: "#FB7185",
  },
  {
    id: "s4",
    top: "52%",
    left: "90%",
    size: 12,
    duration: "3.2s",
    delay: "-0.7s",
    color: "#F472B6",
  },
  {
    id: "s5",
    top: "74%",
    left: "16%",
    size: 13,
    duration: "4.4s",
    delay: "-2.8s",
    color: "#EC4899",
  },
  {
    id: "s6",
    top: "78%",
    left: "82%",
    size: 11,
    duration: "3.6s",
    delay: "-1.8s",
    color: "#F472B6",
  },
];

function CuteGlyph({
  kind,
  size,
  color,
}: {
  kind: FloatingItem["kind"];
  size: number;
  color: string;
}) {
  if (kind === "heart") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={color}
        aria-hidden="true"
      >
        <path d="M12 20.5s-7.5-4.7-9.6-9.1C.8 8 2.6 4.5 6.3 4.5c2.1 0 3.7 1.1 4.7 2.6 1-1.5 2.6-2.6 4.7-2.6 3.7 0 5.5 3.5 3.9 6.9-2.1 4.4-9.6 9.1-9.6 9.1Z" />
      </svg>
    );
  }

  if (kind === "sparkle") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={color}
        aria-hidden="true"
      >
        <path d="M12 2c.7 5.2 4.8 9.3 10 10-5.2.7-9.3 4.8-10 10-.7-5.2-4.8-9.3-10-10 5.2-.7 9.3-4.8 10-10Z" />
      </svg>
    );
  }

  if (kind === "bubble") {
    return (
      <span
        className="block rounded-full border"
        style={{
          width: size,
          height: size,
          borderColor: color,
          background:
            "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.92), rgba(249,168,212,0.22))",
          boxShadow: "0 0 10px rgba(244,114,182,0.22)",
        }}
      />
    );
  }

  return (
    <span
      className="block font-bold leading-none select-none"
      style={{
        fontSize: size,
        color,
        textShadow: "0 0 8px rgba(236,72,153,0.28)",
      }}
    >
      {kind === "double-note" ? "♫" : "♪"}
    </span>
  );
}

export function CuteBackgroundEffects({
  variant = "app",
  active = true,
}: CuteBackgroundEffectsProps) {
  const opacityScale = variant === "player" ? (active ? 1 : 0.65) : 0.85;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${
        variant === "player" ? "absolute inset-0 z-10" : "fixed inset-0 z-0"
      } overflow-hidden select-none`}
    >
      {/* Soft Pastel Dreamy Blobs */}
      <div
        className="cute-blob absolute -top-24 -left-20 w-72 h-72 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(249,168,212,0.34) 0%, rgba(255,240,246,0) 70%)",
          animationDuration: "16s",
        }}
      />
      <div
        className="cute-blob absolute top-1/3 -right-24 w-80 h-80 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(253,164,175,0.28) 0%, rgba(255,245,248,0) 70%)",
          animationDuration: "19s",
          animationDelay: "-6s",
        }}
      />
      <div
        className="cute-blob absolute -bottom-24 left-1/4 w-72 h-72 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(244,114,182,0.22) 0%, rgba(255,247,250,0) 70%)",
          animationDuration: "15s",
          animationDelay: "-10s",
        }}
      />

      {/* Twinkling Cute 4-Point Sparkles */}
      {SPARKLE_SPOTS.map((spot) => (
        <span
          key={spot.id}
          className="cute-sparkle absolute"
          style={
            {
              top: spot.top,
              left: spot.left,
              "--cute-duration": spot.duration,
              animationDelay: spot.delay,
              opacity: opacityScale,
            } as React.CSSProperties
          }
        >
          <CuteGlyph kind="sparkle" size={spot.size} color={spot.color} />
        </span>
      ))}

      {/* Gently Rising Cute Hearts, Notes & Pastel Bubbles */}
      {FLOATING_ITEMS.map((item) => (
        <span
          key={item.id}
          className="cute-float-item absolute -bottom-6"
          style={
            {
              left: item.left,
              "--cute-duration": item.duration,
              "--cute-drift": item.drift,
              "--cute-opacity": (item.opacity * opacityScale).toFixed(2),
              animationDelay: item.delay,
              animationPlayState: active ? "running" : "paused",
            } as React.CSSProperties
          }
        >
          <CuteGlyph kind={item.kind} size={item.size} color={item.color} />
        </span>
      ))}
    </div>
  );
}

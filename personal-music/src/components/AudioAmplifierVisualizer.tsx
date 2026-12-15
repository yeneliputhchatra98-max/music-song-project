"use client";

import React, { useEffect, useRef } from "react";

interface AudioAmplifierVisualizerProps {
  coverSrc: string;
  coverAlt: string;
  isPlaying: boolean;
  volume: number;
  getAnalyser: () => AnalyserNode | null;
  children?: React.ReactNode;
}

const BAR_COUNT = 32;
const HORIZ_SEGMENTS = 28;
const SEGMENT_HEIGHT = 3.5;
const SEGMENT_GAP = 2;

const C = {
  grid: "rgba(236, 72, 153, 0.10)",
  dim: "rgba(236, 72, 153, 0.12)",
  green: "#EC4899",
  greenSoft: "#F9A8D4",
  amber: "#F472B6",
  red: "#BE185D",
  cyan: "#FDA4AF",
  glow: "rgba(236, 72, 153, 0.45)",
  glowRed: "rgba(190, 24, 93, 0.45)",
};

export function AudioAmplifierVisualizer({
  coverSrc,
  coverAlt,
  isPlaying,
  volume,
  getAnalyser,
  children,
}: AudioAmplifierVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const meterCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sideVuCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const analogLedRef = useRef<HTMLSpanElement | null>(null);
  const analogPctRef = useRef<HTMLSpanElement | null>(null);
  const coverBoxRef = useRef<HTMLDivElement | null>(null);
  const auraOuterRef = useRef<HTMLDivElement | null>(null);
  const rimRingRef = useRef<HTMLDivElement | null>(null);
  const bassMeterRef = useRef<HTMLDivElement | null>(null);
  const isPlayingRef = useRef(isPlaying);
  const volumeRef = useRef(volume);
  isPlayingRef.current = isPlaying;
  volumeRef.current = volume;

  useEffect(() => {
    const canvas = canvasRef.current;
    const waveCanvas = waveCanvasRef.current;
    const meterCanvas = meterCanvasRef.current;
    const sideVuCanvas = sideVuCanvasRef.current;
    if (!canvas || !waveCanvas || !meterCanvas || !sideVuCanvas) return;
    const ctx = canvas.getContext("2d");
    const waveCtx = waveCanvas.getContext("2d");
    const meterCtx = meterCanvas.getContext("2d");
    const sideVuCtx = sideVuCanvas.getContext("2d");
    if (!ctx || !waveCtx || !meterCtx || !sideVuCtx) return;

    const peaks = new Float32Array(BAR_COUNT);
    const smoothed = new Float32Array(BAR_COUNT);
    let freqData: Uint8Array<ArrayBuffer> | null = null;
    let timeData: Uint8Array<ArrayBuffer> | null = null;
    let rafId = 0;
    let phase = 0;
    let risingFlow = 0;
    let vuLeft = 0.08;
    let vuRight = 0.08;
    let vuLeftPeak = 0.08;
    let vuRightPeak = 0.08;
    let coverBassPulse = 0;
    let meterLevel = Math.max(0, Math.min(1, volumeRef.current));
    const meterMinAngle = Math.PI * 0.75;
    const meterMaxAngle = Math.PI * 2.25;
    let meterNeedleAngle = meterMinAngle + meterLevel * Math.PI * 1.5;

    const resizeCanvases = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const resizeOne = (
        el: HTMLCanvasElement,
        context: CanvasRenderingContext2D
      ) => {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          el.width = Math.floor(rect.width * dpr);
          el.height = Math.floor(rect.height * dpr);
          context.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
      };
      resizeOne(canvas, ctx);
      resizeOne(waveCanvas, waveCtx);
      resizeOne(meterCanvas, meterCtx);
      resizeOne(sideVuCanvas, sideVuCtx);
    };

    resizeCanvases();
    window.addEventListener("resize", resizeCanvases);
    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => resizeCanvases())
        : null;
    if (resizeObserver) {
      resizeObserver.observe(canvas);
      resizeObserver.observe(waveCanvas);
      resizeObserver.observe(meterCanvas);
      resizeObserver.observe(sideVuCanvas);
    }

    const draw = () => {
      rafId = window.requestAnimationFrame(draw);

      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const wWidth = waveCanvas.clientWidth;
      const wHeight = waveCanvas.clientHeight;
      const mWidth = meterCanvas.clientWidth;
      const mHeight = meterCanvas.clientHeight;
      if (
        width === 0 ||
        height === 0 ||
        wWidth === 0 ||
        wHeight === 0 ||
        mWidth === 0 ||
        mHeight === 0
      ) {
        return;
      }

      const playing = isPlayingRef.current && volumeRef.current > 0;
      const currentVolume = volumeRef.current;
      const analyser = getAnalyser();
      let hasLiveSignal = false;

      if (analyser && playing) {
        if (!freqData || freqData.length !== analyser.frequencyBinCount) {
          freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        }
        if (!timeData || timeData.length !== analyser.fftSize) {
          timeData = new Uint8Array(new ArrayBuffer(analyser.fftSize));
        }
        analyser.getByteFrequencyData(freqData);
        analyser.getByteTimeDomainData(timeData);
        for (let i = 0; i < Math.min(256, freqData.length); i++) {
          if (freqData[i] > 2) {
            hasLiveSignal = true;
            break;
          }
        }
      }

      phase += playing ? 0.19 : 0.022;
      risingFlow += playing ? 0.011 : 0.0022;

      let bassSum = 0;
      let midSum = 0;
      const bassBins = 5;
      const half = BAR_COUNT / 2;

      for (let i = 0; i < BAR_COUNT; i++) {
        const distFromCenter = Math.abs(i - (half - 0.5)) / half;
        let target = 0.04;

        if (hasLiveSignal && freqData) {
          const binIndex = Math.min(
            freqData.length - 1,
            Math.floor(distFromCenter * Math.min(120, freqData.length))
          );
          const raw = freqData[binIndex] / 255;
          target = Math.min(1, Math.pow(raw, 0.85) * 1.12);
        } else if (playing) {
          const kick = Math.pow(Math.max(0, Math.sin(phase * 1.65)), 4);
          const wave =
            0.34 +
            0.28 * Math.sin(phase * 1.35 + distFromCenter * 5.2) +
            0.22 * Math.cos(phase * 2.0 - distFromCenter * 3.8);
          target = Math.max(
            0.08,
            Math.min(
              0.96,
              wave * (1 - distFromCenter * 0.3) +
                kick * (1 - distFromCenter) * 0.48
            )
          );
        } else {
          target = 0.04 + 0.015 * Math.sin(phase + i * 0.45);
        }

        if (target > smoothed[i]) {
          smoothed[i] += (target - smoothed[i]) * 0.78;
        } else {
          smoothed[i] += (target - smoothed[i]) * 0.34;
        }

        if (smoothed[i] > peaks[i]) {
          peaks[i] = smoothed[i];
        } else {
          peaks[i] = Math.max(smoothed[i], peaks[i] - 0.024);
        }

        if (i >= half - bassBins && i < half) bassSum += smoothed[i];
        if (i >= half && i < half + bassBins + 3) midSum += smoothed[i];
      }

      const bassEnergy = playing ? Math.min(1, bassSum / bassBins) : 0;
      const midEnergy = playing ? Math.min(1, midSum / (bassBins + 3)) : 0;
      const targetPulse = Math.min(1, bassEnergy * 1.4);
      coverBassPulse +=
        (targetPulse - coverBassPulse) *
        (targetPulse > coverBassPulse ? 0.8 : 0.18);

      const pulseJitterL = playing
        ? Math.abs(Math.sin(phase * 1.9)) * 0.18
        : 0;
      const pulseJitterR = playing
        ? Math.abs(Math.cos(phase * 2.3)) * 0.18
        : 0;
      const targetL = playing
        ? Math.min(1, bassEnergy * 0.92 + midEnergy * 0.25 + pulseJitterL)
        : 0.05;
      const targetR = playing
        ? Math.min(1, midEnergy * 0.82 + bassEnergy * 0.42 + pulseJitterR)
        : 0.05;
      vuLeft += (targetL - vuLeft) * (targetL > vuLeft ? 0.85 : 0.38);
      vuRight += (targetR - vuRight) * (targetR > vuRight ? 0.85 : 0.38);
      vuLeftPeak =
        vuLeft > vuLeftPeak ? vuLeft : Math.max(vuLeft, vuLeftPeak - 0.026);
      vuRightPeak =
        vuRight > vuRightPeak ? vuRight : Math.max(vuRight, vuRightPeak - 0.026);

      if (coverBoxRef.current) {
        const scale = 1 + coverBassPulse * 0.075;
        const liftY = -coverBassPulse * 3.5;
        const pulseTransform = `translateY(${liftY.toFixed(
          2
        )}px) scale(${scale.toFixed(4)})`;
        coverBoxRef.current.style.transform = pulseTransform;
        coverBoxRef.current.style.boxShadow = `0 18px 40px rgba(190,24,93,${
          0.12 + coverBassPulse * 0.16
        })`;
        if (rimRingRef.current) {
          rimRingRef.current.style.transform = pulseTransform;
        }
        if (auraOuterRef.current) {
          auraOuterRef.current.style.transform = pulseTransform;
        }
      }
      if (auraOuterRef.current) {
        const outerOpacity = 0.12 + coverBassPulse * 0.3;
        auraOuterRef.current.style.opacity = outerOpacity.toFixed(3);
      }
      if (rimRingRef.current) {
        const rimOpacity = 0.2 + coverBassPulse * 0.4;
        rimRingRef.current.style.opacity = rimOpacity.toFixed(3);
      }
      if (bassMeterRef.current) {
        bassMeterRef.current.style.width = `${Math.round(
          Math.max(10, bassEnergy * 100)
        )}%`;
      }

      // VERTICAL SEGMENTED LED
      ctx.clearRect(0, 0, width, height);

      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 0.5;
      for (let gx = 0; gx < width; gx += 8) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 0; gy < height; gy += 8) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      const gapX = 3;
      const barWidth = (width - gapX * (BAR_COUNT - 1)) / BAR_COUNT;
      const stepY = SEGMENT_HEIGHT + SEGMENT_GAP;
      const maxSegments = Math.max(4, Math.floor((height - 4) / stepY));

      for (let i = 0; i < BAR_COUNT; i++) {
        const x = i * (barWidth + gapX);
        const litSegments = Math.max(1, Math.round(smoothed[i] * maxSegments));
        const peakSegment = Math.min(
          maxSegments - 1,
          Math.floor(peaks[i] * maxSegments)
        );

        for (let s = 0; s < maxSegments; s++) {
          const y = height - (s + 1) * stepY;
          ctx.fillStyle = C.dim;
          ctx.fillRect(x, y, barWidth, SEGMENT_HEIGHT);
        }

        for (let s = 0; s < litSegments; s++) {
          const y = height - (s + 1) * stepY;
          const ratio = s / maxSegments;
          let color: string;
          if (ratio > 0.8) color = C.red;
          else if (ratio > 0.54) color = C.amber;
          else if (ratio > 0.28) color = C.green;
          else color = C.cyan;

          ctx.shadowColor = color;
          ctx.shadowBlur = 6;
          ctx.fillStyle = color;
          ctx.fillRect(x, y, barWidth, SEGMENT_HEIGHT);
          ctx.shadowBlur = 0;
        }

        if (playing && peaks[i] > 0.08) {
          const peakY = height - (peakSegment + 1) * stepY;
          ctx.shadowColor = C.red;
          ctx.shadowBlur = 8;
          ctx.fillStyle =
            Math.floor(phase * 6) % 2 === 0 ? C.red : C.amber;
          ctx.fillRect(x, peakY, barWidth, SEGMENT_HEIGHT);
          ctx.shadowBlur = 0;
        }
      }


      // HORIZONTAL WAVEFORM
      waveCtx.clearRect(0, 0, wWidth, wHeight);

      waveCtx.strokeStyle = C.grid;
      waveCtx.lineWidth = 0.5;
      for (let gx = 0; gx < wWidth; gx += 10) {
        waveCtx.beginPath();
        waveCtx.moveTo(gx, 0);
        waveCtx.lineTo(gx, wHeight);
        waveCtx.stroke();
      }
      for (let gy = 0; gy < wHeight; gy += 10) {
        waveCtx.beginPath();
        waveCtx.moveTo(0, gy);
        waveCtx.lineTo(wWidth, gy);
        waveCtx.stroke();
      }

      const vuAreaH = 22;
      const waveAreaH = Math.max(28, wHeight - vuAreaH);
      const waveMid = waveAreaH * 0.5;
      const waveAmpMax = Math.max(10, waveAreaH * 0.38);

      const points = 48;
      waveCtx.save();
      waveCtx.beginPath();
      for (let i = 0; i <= points; i++) {
        const px = (i / points) * wWidth;
        const edgeFade = Math.sin((i / points) * Math.PI);
        let sample = 0;

        if (hasLiveSignal && timeData) {
          const idx = Math.floor((i / points) * (timeData.length - 1));
          const live = ((timeData[idx] - 128) / 128) * 2.6;
          const flow = Math.sin(phase * 2.4 + i * 0.42) * 0.22 * bassEnergy;
          sample = live + flow;
        } else if (playing) {
          sample =
            (Math.sin(phase * 2.8 + i * 0.42) * 0.58 +
              Math.sin(phase * 4.6 - i * 0.26) * 0.42) *
            (0.5 + bassEnergy * 0.8);
        } else {
          sample = Math.sin(phase + i * 0.25) * 0.1;
        }

        const py =
          waveMid + Math.max(-1, Math.min(1, sample)) * waveAmpMax * edgeFade;
        if (i === 0) waveCtx.moveTo(px, py);
        else waveCtx.lineTo(px, py);
      }
      waveCtx.shadowColor = C.glow;
      waveCtx.shadowBlur = 8;
      waveCtx.strokeStyle = C.green;
      waveCtx.lineWidth = 1.5;
      waveCtx.lineCap = "square";
      waveCtx.lineJoin = "miter";
      waveCtx.stroke();

      waveCtx.shadowBlur = 0;
      waveCtx.fillStyle = C.greenSoft;
      for (let i = 0; i <= points; i += 4) {
        const px = (i / points) * wWidth;
        const edgeFade = Math.sin((i / points) * Math.PI);
        let sample = 0;
        if (hasLiveSignal && timeData) {
          const idx = Math.floor((i / points) * (timeData.length - 1));
          sample = ((timeData[idx] - 128) / 128) * 2.6;
        } else if (playing) {
          sample =
            (Math.sin(phase * 2.8 + i * 0.42) * 0.58 +
              Math.sin(phase * 4.6 - i * 0.26) * 0.42) *
            (0.5 + bassEnergy * 0.8);
        }
        const py =
          waveMid + Math.max(-1, Math.min(1, sample)) * waveAmpMax * edgeFade;
        waveCtx.fillRect(px - 1, py - 1, 2, 2);
      }
      waveCtx.restore();

      const drawHorizontalVu = (
        label: string,
        y: number,
        level: number,
        peak: number
      ) => {
        const labelW = 16;
        const trackX = labelW + 4;
        const trackW = wWidth - trackX;
        const segGap = 2;
        const segW = (trackW - segGap * (HORIZ_SEGMENTS - 1)) / HORIZ_SEGMENTS;
        const barH = 5;

        waveCtx.fillStyle = C.green;
        waveCtx.font = "700 9px sans-serif";
        waveCtx.textBaseline = "middle";
        waveCtx.shadowColor = C.glow;
        waveCtx.shadowBlur = 4;
        waveCtx.fillText(label, 0, y + barH / 2 + 0.5);
        waveCtx.shadowBlur = 0;

        const lit = Math.max(1, Math.round(level * HORIZ_SEGMENTS));
        const peakIdx = Math.min(
          HORIZ_SEGMENTS - 1,
          Math.floor(peak * HORIZ_SEGMENTS)
        );

        for (let s = 0; s < HORIZ_SEGMENTS; s++) {
          const sx = trackX + s * (segW + segGap);
          const ratio = s / HORIZ_SEGMENTS;

          if (s < lit) {
            if (ratio > 0.82) {
              waveCtx.fillStyle = C.red;
              waveCtx.shadowColor = C.glowRed;
            } else if (ratio > 0.58) {
              waveCtx.fillStyle = C.amber;
              waveCtx.shadowColor = "rgba(255,176,0,0.5)";
            } else if (ratio > 0.3) {
              waveCtx.fillStyle = C.green;
              waveCtx.shadowColor = C.glow;
            } else {
              waveCtx.fillStyle = C.cyan;
              waveCtx.shadowColor = "rgba(251,207,232,0.5)";
            }
            waveCtx.shadowBlur = 5;
            waveCtx.fillRect(sx, y, segW, barH);
            waveCtx.shadowBlur = 0;
          } else if (playing && s === peakIdx && peak > 0.08) {
            waveCtx.fillStyle = C.red;
            waveCtx.shadowColor = C.glowRed;
            waveCtx.shadowBlur = 6;
            waveCtx.fillRect(sx, y, segW, barH);
            waveCtx.shadowBlur = 0;
          } else {
            waveCtx.fillStyle = C.dim;
            waveCtx.fillRect(sx, y, segW, barH);
          }
        }
      };

      drawHorizontalVu("L", wHeight - 17, vuLeft, vuLeftPeak);
      drawHorizontalVu("R", wHeight - 8, vuRight, vuRightPeak);

      // CONCENTRIC CURVED STEREO VU ARCS (L / R hugging circular cover)
      const now = performance.now();
      const fastBlink = 0.5 + 0.5 * Math.sin(now * 0.024);

      const sw = sideVuCanvas.clientWidth;
      const sh = sideVuCanvas.clientHeight;
      if (sw > 0 && sh > 0) {
        sideVuCtx.clearRect(0, 0, sw, sh);
        const scx = sw * 0.5;
        const scy = sh * 0.5;
        const coverR = (coverBoxRef.current?.clientWidth || 192) * 0.5;
        const desiredGap = Math.max(34, Math.min(54, coverR * 0.56));
        const maxArcByHeight = (sh * 0.5 - 12) / 0.76;
        const arcR = Math.min(
          sw * 0.5 - 8,
          maxArcByHeight,
          coverR + desiredGap
        );
        const radialGap = Math.max(18, arcR - coverR);
        const waveR = coverR + radialGap * 0.62;
        const maxWaveAmp = Math.max(3, radialGap * 0.16);
        const halfSpan = 0.72;
        const totalSegs = 14;
        const segStep = (halfSpan * 2) / totalSegs;
        const gapRad = 0.032;

        const drawCurvedVuArc = (
          side: "L" | "R",
          level: number,
          peak: number
        ) => {
          const isLeft = side === "L";
          const dir = isLeft ? 1 : -1;
          const startAngle = isLeft ? Math.PI - halfSpan : halfSpan;
          const endAngle = startAngle + dir * (halfSpan * 2);
          const anticlockwise = !isLeft;

          const isClipping = playing && (level >= 0.78 || peak >= 0.84);
          const flashOn = isClipping && fastBlink > 0.32;

          // Bottom-to-top flowing dual sound-wave ribbons between cover and VU arc
          const waveSteps = 34;
          const drawFlowRibbon = (
            phaseOffset: number,
            ampScale: number,
            strokeColor: string,
            lineWidth: number,
            glowColor: string,
            glowBlur: number
          ) => {
            sideVuCtx.save();
            sideVuCtx.beginPath();
            for (let i = 0; i <= waveSteps; i++) {
              const t = i / waveSteps; // 0 = bottom, 1 = top
              const angle = startAngle + dir * t * (halfSpan * 2);
              const envelope = Math.sin(t * Math.PI);
              // Map frequency bin traveling upward from bottom to top
              const shiftedT = (t - (risingFlow * 0.85) % 1 + 1) % 1;
              const binIdx = Math.min(
                BAR_COUNT - 1,
                Math.floor(shiftedT * (BAR_COUNT / 2)) +
                  (isLeft ? 0 : Math.floor(BAR_COUNT / 2))
              );
              const freqEnergy = smoothed[binIdx] || 0.1;
              const liveGain = playing
                ? 0.35 + level * 0.65 + freqEnergy * 0.55
                : 0.18;
              const waveVal =
                (Math.sin(t * Math.PI * 5.2 - phase * 1.45 + phaseOffset) *
                  0.65 +
                  Math.sin(t * Math.PI * 9.0 - phase * 2.3 + phaseOffset) *
                    0.35) *
                liveGain;
              const r =
                waveR +
                Math.max(-1, Math.min(1, waveVal)) *
                  maxWaveAmp *
                  ampScale *
                  envelope;
              const px = scx + Math.cos(angle) * r;
              const py = scy + Math.sin(angle) * r;
              if (i === 0) sideVuCtx.moveTo(px, py);
              else sideVuCtx.lineTo(px, py);
            }
            sideVuCtx.strokeStyle = strokeColor;
            sideVuCtx.lineWidth = lineWidth;
            sideVuCtx.lineCap = "round";
            sideVuCtx.lineJoin = "round";
            if (glowBlur > 0) {
              sideVuCtx.shadowColor = glowColor;
              sideVuCtx.shadowBlur = glowBlur;
            }
            sideVuCtx.stroke();
            sideVuCtx.restore();
          };

          // Soft echo wave ribbon trailing behind
          drawFlowRibbon(
            isLeft ? 1.1 : 2.3,
            0.78,
            flashOn
              ? "rgba(255, 23, 68, 0.32)"
              : "rgba(244, 114, 182, 0.34)",
            1.1,
            "rgba(244, 114, 182, 0.35)",
            0
          );

          // Main luminous flowing sound wave ribbon (bottom -> top)
          drawFlowRibbon(
            isLeft ? 0 : 1.2,
            1,
            flashOn
              ? "rgba(255, 23, 68, 0.88)"
              : playing
                ? "rgba(236, 72, 153, 0.82)"
                : "rgba(236, 72, 153, 0.35)",
            1.65,
            flashOn
              ? "rgba(255, 23, 68, 0.75)"
              : "rgba(236, 72, 153, 0.55)",
            playing ? 6 : 2
          );

          // Rising glowing sound-energy motes streaming bottom -> top
          const moteCount = 6;
          for (let m = 0; m < moteCount; m++) {
            const t =
              (m / moteCount +
                risingFlow * (1 + bassEnergy * 0.6) +
                (isLeft ? 0 : 0.08)) %
              1;
            const fade = Math.sin(t * Math.PI);
            const angle = startAngle + dir * t * (halfSpan * 2);
            const wobble =
              Math.sin(t * Math.PI * 5.2 - phase * 1.45 + (isLeft ? 0 : 1.2)) *
              maxWaveAmp *
              0.55 *
              fade;
            const mr = waveR + wobble;
            const mx = scx + Math.cos(angle) * mr;
            const my = scy + Math.sin(angle) * mr;
            const dotR = (playing ? 1.35 + level * 1.1 : 1.1) * (0.6 + fade * 0.5);

            sideVuCtx.save();
            sideVuCtx.beginPath();
            sideVuCtx.arc(mx, my, dotR, 0, Math.PI * 2);
            const isTopHot = t > 0.72 && (isClipping || level > 0.7);
            sideVuCtx.fillStyle = isTopHot
              ? `rgba(255, 23, 68, ${(0.95 * fade).toFixed(3)})`
              : `rgba(236, 72, 153, ${((playing ? 0.85 : 0.35) * fade).toFixed(3)})`;
            sideVuCtx.shadowColor = isTopHot
              ? "rgba(255, 23, 68, 0.85)"
              : "rgba(236, 72, 153, 0.65)";
            sideVuCtx.shadowBlur = playing ? 6 : 2;
            sideVuCtx.fill();
            sideVuCtx.restore();
          }

          // Whisper-thin concentric inner guide arc
          sideVuCtx.beginPath();
          sideVuCtx.arc(
            scx,
            scy,
            arcR - 6,
            startAngle,
            endAngle,
            anticlockwise
          );
          sideVuCtx.strokeStyle = flashOn
            ? "rgba(255, 23, 68, 0.28)"
            : "rgba(236, 72, 153, 0.14)";
          sideVuCtx.lineWidth = 0.75;
          sideVuCtx.lineCap = "round";
          sideVuCtx.stroke();

          const litCount = Math.max(1, Math.round(level * totalSegs));
          const peakIdx = Math.min(
            totalSegs - 1,
            Math.floor(peak * totalSegs)
          );

          for (let s = 0; s < totalSegs; s++) {
            const a1 = startAngle + dir * (s * segStep + gapRad * 0.5);
            const a2 = startAngle + dir * ((s + 1) * segStep - gapRad * 0.5);
            const ratio = s / (totalSegs - 1);

            sideVuCtx.beginPath();
            sideVuCtx.arc(scx, scy, arcR, a1, a2, anticlockwise);
            sideVuCtx.lineCap = "round";

            if (s < litCount) {
              let color: string;
              let glow: string;
              let blur = 6;
              if (ratio > 0.78) {
                color = flashOn ? "#FF1744" : "#E11D48";
                glow = flashOn
                  ? "rgba(255, 23, 68, 0.9)"
                  : "rgba(225, 29, 72, 0.55)";
                blur = flashOn ? 10 : 6;
              } else if (ratio > 0.48) {
                color = "#EC4899";
                glow = "rgba(236, 72, 153, 0.45)";
              } else {
                color = "#F472B6";
                glow = "rgba(244, 114, 182, 0.38)";
              }
              sideVuCtx.save();
              sideVuCtx.strokeStyle = color;
              sideVuCtx.lineWidth = 4;
              sideVuCtx.shadowColor = glow;
              sideVuCtx.shadowBlur = blur;
              sideVuCtx.stroke();
              sideVuCtx.restore();
            } else if (playing && s === peakIdx && peak > 0.08) {
              sideVuCtx.save();
              sideVuCtx.strokeStyle = flashOn ? "#FF1744" : "#E11D48";
              sideVuCtx.lineWidth = 4;
              sideVuCtx.shadowColor = flashOn
                ? "rgba(255, 23, 68, 0.95)"
                : "rgba(225, 29, 72, 0.65)";
              sideVuCtx.shadowBlur = flashOn ? 10 : 7;
              sideVuCtx.stroke();
              sideVuCtx.restore();
            } else {
              sideVuCtx.strokeStyle = "rgba(236, 72, 153, 0.12)";
              sideVuCtx.lineWidth = 3.5;
              sideVuCtx.stroke();
            }
          }

          // Minimal Peak LED jewel just above top tip of arc
          const topAngle = endAngle + dir * 0.105;
          const dotX = scx + Math.cos(topAngle) * arcR;
          const dotY = scy + Math.sin(topAngle) * arcR;

          if (flashOn) {
            const halo = sideVuCtx.createRadialGradient(
              dotX,
              dotY,
              1,
              dotX,
              dotY,
              9.5
            );
            halo.addColorStop(0, "rgba(255, 23, 68, 0.85)");
            halo.addColorStop(0.5, "rgba(255, 23, 68, 0.3)");
            halo.addColorStop(1, "rgba(255, 23, 68, 0)");
            sideVuCtx.beginPath();
            sideVuCtx.arc(dotX, dotY, 9.5, 0, Math.PI * 2);
            sideVuCtx.fillStyle = halo;
            sideVuCtx.fill();
          }

          sideVuCtx.beginPath();
          sideVuCtx.arc(dotX, dotY, flashOn ? 2.8 : 2.3, 0, Math.PI * 2);
          sideVuCtx.fillStyle = flashOn
            ? "#FF1744"
            : isClipping
              ? "#BE185D"
              : playing
                ? "rgba(244, 114, 182, 0.5)"
                : "rgba(236, 72, 153, 0.22)";
          sideVuCtx.fill();

          if (flashOn) {
            sideVuCtx.beginPath();
            sideVuCtx.arc(dotX - 0.6, dotY - 0.6, 0.9, 0, Math.PI * 2);
            sideVuCtx.fillStyle = "rgba(255, 255, 255, 0.9)";
            sideVuCtx.fill();
          }

          // Clean minimal L / R label below bottom tip of arc
          const labelAngle = startAngle - dir * 0.125;
          const lx = scx + Math.cos(labelAngle) * arcR;
          const ly = scy + Math.sin(labelAngle) * arcR;
          sideVuCtx.font = "800 9px sans-serif";
          sideVuCtx.textAlign = "center";
          sideVuCtx.textBaseline = "middle";
          sideVuCtx.fillStyle = "rgba(236, 72, 153, 0.72)";
          sideVuCtx.fillText(side, lx, ly);
        };

        drawCurvedVuArc("L", vuLeft, vuLeftPeak);
        drawCurvedVuArc("R", vuRight, vuRightPeak);
      }

      // ANALOG VU MULTIMETER — real-style dynamic VU bounce scaled by volume
      meterCtx.clearRect(0, 0, mWidth, mHeight);
      const clampedVol = Math.max(0, Math.min(1, currentVolume));
      const stereoVu = Math.min(
        1,
        vuLeft * 0.46 + vuRight * 0.42 + bassEnergy * 0.34
      );
      const volGain = clampedVol === 0 ? 0 : 0.32 + clampedVol * 0.68;
      const targetMeterLevel =
        clampedVol === 0
          ? 0
          : playing
            ? Math.max(0.08, Math.min(1, stereoVu * volGain))
            : 0.04;
      meterLevel +=
        (targetMeterLevel - meterLevel) *
        (targetMeterLevel > meterLevel ? 0.32 : 0.12);
      const sweep = meterMaxAngle - meterMinAngle;
      const targetAngle = meterMinAngle + meterLevel * sweep;
      const clampedTargetAngle = Math.max(
        meterMinAngle,
        Math.min(meterMaxAngle, targetAngle)
      );
      meterNeedleAngle +=
        (clampedTargetAngle - meterNeedleAngle) *
        (clampedTargetAngle > meterNeedleAngle ? 0.34 : 0.14);
      meterNeedleAngle = Math.max(
        meterMinAngle,
        Math.min(meterMaxAngle, meterNeedleAngle)
      );

      const audioPeaking = playing && (vuLeft >= 0.82 || vuRight >= 0.82);
      const isAnalogClip =
        playing &&
        clampedVol > 0 &&
        (meterLevel >= 0.82 || (meterLevel >= 0.72 && audioPeaking));
      const isAnalogMaxed = meterLevel >= 0.94;
      const clipBlinkWave =
        0.5 + 0.5 * Math.sin(now * (isAnalogMaxed ? 0.026 : 0.017));
      const clipPulse = isAnalogClip
        ? 0.2 + 0.8 * Math.pow(clipBlinkWave, 1.4)
        : 0;
      const clipFlashOn = isAnalogClip && clipBlinkWave > 0.35;

      // Subtle analog needle tremor when overdriven/maxed while playing
      const needleJitter =
        playing && isAnalogClip
          ? Math.sin(now * 0.055) * (isAnalogMaxed ? 0.032 : 0.016)
          : 0;
      const displayNeedleAngle = Math.max(
        meterMinAngle,
        Math.min(meterMaxAngle + 0.03, meterNeedleAngle + needleJitter)
      );

      if (analogPctRef.current) {
        analogPctRef.current.textContent =
          isAnalogClip && clipFlashOn
            ? "PEAK"
            : `${Math.round(meterLevel * 100)}%`;
        analogPctRef.current.style.color = isAnalogClip
          ? clipFlashOn
            ? "#FF1744"
            : "#BE185D"
          : "#BE185D";
        analogPctRef.current.style.textShadow =
          isAnalogClip && clipFlashOn
            ? "0 0 8px rgba(255, 23, 68, 0.8)"
            : "none";
      }

      if (analogLedRef.current) {
        if (isAnalogClip) {
          analogLedRef.current.style.backgroundColor = clipFlashOn
            ? "#FF1744"
            : "#9F1239";
          analogLedRef.current.style.boxShadow = clipFlashOn
            ? "0 0 8px #FF1744, 0 0 14px rgba(255, 23, 68, 0.85)"
            : "0 0 3px rgba(225, 29, 72, 0.4)";
        } else if (playing) {
          analogLedRef.current.style.backgroundColor = "#EC4899";
          analogLedRef.current.style.boxShadow =
            "0 0 6px rgba(236, 72, 153, 0.85)";
        } else {
          analogLedRef.current.style.backgroundColor = "#F9A8D4";
          analogLedRef.current.style.boxShadow = "none";
        }
      }

      const centerX = mWidth * 0.5;
      const centerY = mHeight * 0.5;
      const outerRadius = Math.min(mWidth, mHeight) * 0.46;
      const dialRadius = outerRadius - 3.5;
      const scaleRadius = dialRadius * 0.84;

      meterCtx.save();

      // Clean sculpted outer bezel with subtle elevation / clip warning glow
      const bezelGrad = meterCtx.createLinearGradient(
        centerX - outerRadius,
        centerY - outerRadius,
        centerX + outerRadius,
        centerY + outerRadius
      );
      bezelGrad.addColorStop(0, "#FFFFFF");
      bezelGrad.addColorStop(0.6, isAnalogClip ? "#FFE4EC" : "#FFF1F6");
      bezelGrad.addColorStop(1, isAnalogClip ? "#FDA4AF" : "#FBCFE8");

      meterCtx.save();
      meterCtx.shadowColor = isAnalogClip
        ? `rgba(255, 23, 68, ${(0.18 + clipPulse * 0.42).toFixed(3)})`
        : "rgba(190, 24, 93, 0.14)";
      meterCtx.shadowBlur = isAnalogClip ? 8 + clipPulse * 8 : 10;
      meterCtx.shadowOffsetY = isAnalogClip ? 0 : 2;
      meterCtx.beginPath();
      meterCtx.arc(centerX, centerY, outerRadius, 0, Math.PI * 2);
      meterCtx.fillStyle = bezelGrad;
      meterCtx.fill();
      meterCtx.restore();

      meterCtx.beginPath();
      meterCtx.arc(centerX, centerY, outerRadius - 0.5, 0, Math.PI * 2);
      meterCtx.strokeStyle = isAnalogClip
        ? `rgba(255, 23, 68, ${(0.35 + clipPulse * 0.6).toFixed(3)})`
        : "rgba(236, 72, 153, 0.35)";
      meterCtx.lineWidth = isAnalogClip ? 1.4 : 1;
      meterCtx.stroke();

      // High-contrast crisp pure white dial face with delicate rim shading
      const faceGrad = meterCtx.createRadialGradient(
        centerX,
        centerY,
        dialRadius * 0.25,
        centerX,
        centerY,
        dialRadius
      );
      faceGrad.addColorStop(0, "#FFFFFF");
      faceGrad.addColorStop(0.84, "#FFFFFF");
      faceGrad.addColorStop(
        1,
        isAnalogClip && clipFlashOn ? "#FFE4E6" : "#FFF1F6"
      );

      meterCtx.beginPath();
      meterCtx.arc(centerX, centerY, dialRadius, 0, Math.PI * 2);
      meterCtx.fillStyle = faceGrad;
      meterCtx.fill();

      meterCtx.beginPath();
      meterCtx.arc(centerX, centerY, dialRadius, 0, Math.PI * 2);
      meterCtx.strokeStyle = isAnalogClip
        ? `rgba(255, 23, 68, ${(0.18 + clipPulse * 0.35).toFixed(3)})`
        : "rgba(190, 24, 93, 0.14)";
      meterCtx.lineWidth = 0.85;
      meterCtx.stroke();

      // Base scale track
      meterCtx.beginPath();
      meterCtx.arc(centerX, centerY, scaleRadius, meterMinAngle, meterMaxAngle);
      meterCtx.strokeStyle = "rgba(236, 72, 153, 0.13)";
      meterCtx.lineWidth = 4.2;
      meterCtx.lineCap = "round";
      meterCtx.stroke();

      // Danger zone highlight (top 22%) — flashes bright red when clipping
      const dangerStart = meterMinAngle + sweep * 0.78;
      meterCtx.save();
      meterCtx.beginPath();
      meterCtx.arc(centerX, centerY, scaleRadius, dangerStart, meterMaxAngle);
      if (isAnalogClip) {
        meterCtx.strokeStyle = `rgba(255, 23, 68, ${(0.35 + clipPulse * 0.65).toFixed(3)})`;
        meterCtx.shadowColor = "rgba(255, 23, 68, 0.85)";
        meterCtx.shadowBlur = 10 * clipPulse;
      } else {
        meterCtx.strokeStyle = "rgba(225, 29, 72, 0.25)";
      }
      meterCtx.lineWidth = 4.2;
      meterCtx.lineCap = "round";
      meterCtx.stroke();
      meterCtx.restore();

      // Active vivid gradient arc up to needle
      if (displayNeedleAngle > meterMinAngle + 0.02) {
        const arcGrad = meterCtx.createLinearGradient(
          centerX - scaleRadius,
          centerY + scaleRadius,
          centerX + scaleRadius,
          centerY - scaleRadius
        );
        arcGrad.addColorStop(0, "#F472B6");
        arcGrad.addColorStop(0.55, "#EC4899");
        arcGrad.addColorStop(1, isAnalogClip ? "#FF1744" : "#E11D48");

        meterCtx.save();
        meterCtx.beginPath();
        meterCtx.arc(
          centerX,
          centerY,
          scaleRadius,
          meterMinAngle,
          Math.min(meterMaxAngle, displayNeedleAngle)
        );
        meterCtx.strokeStyle = arcGrad;
        meterCtx.lineWidth = 4.2;
        meterCtx.lineCap = "round";
        meterCtx.shadowColor = isAnalogClip
          ? "rgba(255, 23, 68, 0.7)"
          : "rgba(236, 72, 153, 0.42)";
        meterCtx.shadowBlur = isAnalogClip ? 8 : 6;
        meterCtx.stroke();
        meterCtx.restore();
      }

      // Clean minor ticks (16 subdivisions)
      const totalMinorTicks = 16;
      for (let i = 0; i <= totalMinorTicks; i++) {
        if (i % 4 === 0) continue;
        const ratio = i / totalMinorTicks;
        const angle = meterMinAngle + ratio * sweep;
        const isDanger = ratio >= 0.78;
        const tStart = scaleRadius - 5.2;
        const tEnd = scaleRadius - 2.6;
        meterCtx.beginPath();
        meterCtx.moveTo(
          centerX + Math.cos(angle) * tStart,
          centerY + Math.sin(angle) * tStart
        );
        meterCtx.lineTo(
          centerX + Math.cos(angle) * tEnd,
          centerY + Math.sin(angle) * tEnd
        );
        meterCtx.strokeStyle = isDanger
          ? isAnalogClip && clipFlashOn
            ? "#FF1744"
            : "rgba(225, 29, 72, 0.55)"
          : "rgba(157, 23, 77, 0.28)";
        meterCtx.lineWidth = 0.9;
        meterCtx.stroke();
      }

      // High-contrast major ticks & spacious labels
      const scaleFontPx = Math.max(6.5, Math.min(8, dialRadius * 0.19));
      meterCtx.font = `700 ${scaleFontPx.toFixed(1)}px sans-serif`;
      meterCtx.textAlign = "center";
      meterCtx.textBaseline = "middle";
      const scaleLabels = ["-20", "-10", "0", "+3", "+6"];
      scaleLabels.forEach((label, index) => {
        const ratio = index / (scaleLabels.length - 1);
        const angle = meterMinAngle + ratio * sweep;
        const isDanger = index >= scaleLabels.length - 1;
        const tickStart = scaleRadius - 6.8;
        const tickEnd = scaleRadius - 2.4;
        const labelRadius = dialRadius * 0.55;

        meterCtx.beginPath();
        meterCtx.moveTo(
          centerX + Math.cos(angle) * tickStart,
          centerY + Math.sin(angle) * tickStart
        );
        meterCtx.lineTo(
          centerX + Math.cos(angle) * tickEnd,
          centerY + Math.sin(angle) * tickEnd
        );
        meterCtx.strokeStyle = isDanger
          ? isAnalogClip && clipFlashOn
            ? "#FF1744"
            : "#E11D48"
          : "#9D174D";
        meterCtx.lineWidth = isDanger ? 1.6 : 1.3;
        meterCtx.lineCap = "round";
        meterCtx.stroke();

        meterCtx.fillStyle = isDanger
          ? isAnalogClip && clipFlashOn
            ? "#FF1744"
            : "#E11D48"
          : "#831843";
        meterCtx.fillText(
          label,
          centerX + Math.cos(angle) * labelRadius,
          centerY + Math.sin(angle) * labelRadius
        );
      });

      // Clean minimal VU typography
      meterCtx.fillStyle = "#EC4899";
      meterCtx.font = "800 8.5px sans-serif";
      meterCtx.fillText("VU", centerX, centerY - dialRadius * 0.23);

      // Hardware-style PEAK / CLIP flashing LED jewel in lower notch
      const lampY = centerY + dialRadius * 0.47;
      const lampR = 3.5;

      if (isAnalogClip && clipPulse > 0.05) {
        const haloGrad = meterCtx.createRadialGradient(
          centerX,
          lampY,
          1,
          centerX,
          lampY,
          lampR * 3.4
        );
        haloGrad.addColorStop(
          0,
          `rgba(255, 23, 68, ${(0.85 * clipPulse).toFixed(3)})`
        );
        haloGrad.addColorStop(
          0.5,
          `rgba(255, 23, 68, ${(0.32 * clipPulse).toFixed(3)})`
        );
        haloGrad.addColorStop(1, "rgba(255, 23, 68, 0)");
        meterCtx.beginPath();
        meterCtx.arc(centerX, lampY, lampR * 3.4, 0, Math.PI * 2);
        meterCtx.fillStyle = haloGrad;
        meterCtx.fill();
      }

      meterCtx.beginPath();
      meterCtx.arc(centerX, lampY, lampR, 0, Math.PI * 2);
      meterCtx.fillStyle = isAnalogClip
        ? clipFlashOn
          ? "#FF1744"
          : "#9F1239"
        : "rgba(190, 24, 93, 0.14)";
      meterCtx.fill();
      meterCtx.strokeStyle = isAnalogClip
        ? "#FF1744"
        : "rgba(190, 24, 93, 0.3)";
      meterCtx.lineWidth = 0.8;
      meterCtx.stroke();

      // Specular glint on the LED jewel
      meterCtx.beginPath();
      meterCtx.arc(centerX - 1.1, lampY - 1.1, 1.1, 0, Math.PI * 2);
      meterCtx.fillStyle =
        isAnalogClip && clipFlashOn
          ? "rgba(255, 255, 255, 0.95)"
          : "rgba(255, 255, 255, 0.55)";
      meterCtx.fill();

      meterCtx.fillStyle = isAnalogClip
        ? clipFlashOn
          ? "#FF1744"
          : "#BE185D"
        : "rgba(131, 24, 67, 0.42)";
      meterCtx.font = "800 6.5px sans-serif";
      meterCtx.fillText("PEAK", centerX, centerY + dialRadius * 0.74);

      // Razor-sharp crimson tapered needle
      const needleLen = scaleRadius * 0.87;
      const tailLen = dialRadius * 0.17;
      const perpAngle = displayNeedleAngle + Math.PI / 2;
      const baseHalfW = 1.75;

      const tipX = centerX + Math.cos(displayNeedleAngle) * needleLen;
      const tipY = centerY + Math.sin(displayNeedleAngle) * needleLen;
      const tailX = centerX - Math.cos(displayNeedleAngle) * tailLen;
      const tailY = centerY - Math.sin(displayNeedleAngle) * tailLen;
      const leftX = centerX + Math.cos(perpAngle) * baseHalfW;
      const leftY = centerY + Math.sin(perpAngle) * baseHalfW;
      const rightX = centerX - Math.cos(perpAngle) * baseHalfW;
      const rightY = centerY - Math.sin(perpAngle) * baseHalfW;

      meterCtx.save();
      meterCtx.shadowColor = isAnalogClip
        ? "rgba(255, 23, 68, 0.65)"
        : "rgba(225, 29, 72, 0.32)";
      meterCtx.shadowBlur = isAnalogClip ? 7 : 4;
      meterCtx.shadowOffsetX = 0.6;
      meterCtx.shadowOffsetY = 1.4;
      meterCtx.beginPath();
      meterCtx.moveTo(tipX, tipY);
      meterCtx.lineTo(leftX, leftY);
      meterCtx.lineTo(tailX, tailY);
      meterCtx.lineTo(rightX, rightY);
      meterCtx.closePath();
      meterCtx.fillStyle = isAnalogClip && clipFlashOn ? "#FF1744" : "#E11D48";
      meterCtx.fill();
      meterCtx.restore();

      // Clean modern pivot hub cap
      meterCtx.beginPath();
      meterCtx.arc(centerX, centerY, 4.4, 0, Math.PI * 2);
      meterCtx.fillStyle = isAnalogClip && clipFlashOn ? "#FF1744" : "#E11D48";
      meterCtx.fill();

      meterCtx.beginPath();
      meterCtx.arc(centerX, centerY, 2, 0, Math.PI * 2);
      meterCtx.fillStyle = "#FFFFFF";
      meterCtx.fill();

      meterCtx.restore();
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvases);
      resizeObserver?.disconnect();
    };
  }, [getAnalyser]);

  return (
    <>
      <div className="relative w-full max-w-[360px] h-[196px] min-[375px]:h-[214px] min-[390px]:h-[234px] mx-auto flex items-center justify-center my-0.5 shrink-0">
        <canvas
          ref={sideVuCanvasRef}
          aria-label="Left and right curved stereo VU meters"
          className="pointer-events-none absolute inset-0 w-full h-full block"
        />

        {/* Center Circular Album Cover */}
        <div className="relative w-[148px] h-[148px] min-[375px]:w-[166px] min-[375px]:h-[166px] min-[390px]:w-[184px] min-[390px]:h-[184px] shrink-0 flex items-center justify-center">
          <div
            ref={auraOuterRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 rounded-full bg-pink-200/30 blur-2xl will-change-transform"
            style={{ opacity: 0.2 }}
          />

          <div
            ref={rimRingRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 rounded-full border border-pink-200 will-change-transform"
            style={{
              opacity: 0.35,
              borderRadius: "50%",
              boxShadow: "0 10px 30px rgba(236,72,153,0.12)",
            }}
          />

          <div
            ref={coverBoxRef}
            className="relative w-full h-full overflow-hidden rounded-full border-4 border-white ring-1 ring-pink-200 will-change-transform"
            style={{
              borderRadius: "50%",
              boxShadow: "0 18px 40px rgba(190,24,93,0.18)",
            }}
          >
            <img
              src={coverSrc}
              alt={coverAlt}
              className="w-full h-full rounded-full object-cover"
              style={{
                borderRadius: "50%",
                filter: "saturate(1.08) contrast(1.04)",
              }}
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(145deg, rgba(255,255,255,0.16), rgba(255,255,255,0) 48%, rgba(236,72,153,0.07))",
              }}
            />

            {isPlaying && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-2.5 py-1.5 flex items-center gap-1.5 shadow-[0_4px_14px_rgba(190,24,93,0.14)]">
                <span className="w-1.5 h-1.5 bg-pink-500 animate-pulse rounded-full" />
                <span className="text-[8px] font-bold tracking-wider text-pink-600 uppercase">
                  Playing
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="w-full space-y-2 min-[390px]:space-y-3 shrink-0">{children}</div>

      <div
        className="w-full rounded-lg bg-white/95 border border-pink-100 px-3 min-[390px]:px-4 py-2 min-[390px]:py-2.5 relative overflow-hidden shrink-0"
        style={{
          boxShadow: "0 8px 24px rgba(190,24,93,0.08)",
        }}
      >
        <div
          className="flex items-center justify-between mb-1"
        >
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#EC4899]">
            <span className={isPlaying ? "animate-pulse" : ""}>
              Audio analyzer
            </span>
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold tracking-widest text-[#F472B6]">
              SUB
            </span>
            <div className="w-14 min-[390px]:w-16 h-1.5 bg-[#EC4899]/10 border border-[#EC4899]/30 overflow-hidden">
              <div
                ref={bassMeterRef}
                className="h-full transition-[width] duration-75"
                style={{
                  width: "10%",
                  background:
                    "linear-gradient(90deg, #FBCFE8, #EC4899, #F472B6, #BE185D)",
                  boxShadow: "0 0 8px rgba(236,72,153,0.6)",
                }}
              />
            </div>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          aria-label="Live audio bass equalizer"
          className="w-full h-9 min-[390px]:h-11 block"
        />

        <div className="mt-2 pt-2 border-t border-pink-100 grid grid-cols-[minmax(0,1fr)_104px] min-[375px]:grid-cols-[minmax(0,1fr)_116px] min-[390px]:grid-cols-[minmax(0,1fr)_126px] gap-2.5 min-[390px]:gap-3 items-stretch">
          <div className="min-w-0 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[9px] font-bold tracking-[0.12em] text-pink-500 uppercase">
                Waveform
              </span>
              <span className="text-[9px] font-bold tracking-widest text-[#F472B6]">
                {isPlaying ? "STREAMING" : "IDLE"}
              </span>
            </div>
            <canvas
              ref={waveCanvasRef}
              aria-label="Horizontal stereo audio wave and VU meter"
              className="w-full h-[78px] min-[390px]:h-[92px] block"
            />
          </div>

          <div className="min-w-0 border-l border-pink-100 pl-2.5 min-[390px]:pl-3 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1">
              <span className="inline-flex items-center gap-1 text-[9px] font-bold tracking-[0.12em] text-pink-500 uppercase">
                <span
                  ref={analogLedRef}
                  className="w-1.5 h-1.5 rounded-full transition-colors duration-75"
                  style={{
                    backgroundColor: isPlaying ? "#EC4899" : "#F9A8D4",
                    boxShadow: isPlaying
                      ? "0 0 6px rgba(236,72,153,0.85)"
                      : "none",
                  }}
                />
                Analog
              </span>
              <span
                ref={analogPctRef}
                className="text-[9px] font-bold tabular-nums text-[#BE185D]"
              >
                {Math.round(volume * 100)}%
              </span>
            </div>
            <canvas
              ref={meterCanvasRef}
              aria-label="Analog multimeter with moving needle"
              className="w-full h-[84px] min-[390px]:h-[98px] block"
            />
          </div>
        </div>
      </div>
    </>
  );
}
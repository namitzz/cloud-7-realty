"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type Season = "snow" | "rain" | "sun";

const DURATION = 10_000;
const FADE = 1_500;

/** Follows Kashmir's usual seasons, not the live weather. */
function currentSeason(): Season {
  // Add ?season=snow, rain or sun to any address to preview one
  const preview = new URLSearchParams(window.location.search).get("season");
  if (preview === "snow" || preview === "rain" || preview === "sun") return preview;

  const month = new Date().getMonth() + 1;
  if (month === 12 || month <= 2) return "snow";
  if (month <= 4) return "rain";
  return "sun";
}

// Pages that have already played; starts again on a full reload
const played = new Set<string>();

/** A few seconds of light snow, rain or sun, the first time a page is opened. */
export default function SeasonalEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || played.has(pathname)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const season = currentSeason();
    const width = window.innerWidth;
    const height = window.innerHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.scale(scale, scale);

    const count = season === "sun" ? 0 : width < 640 ? 28 : 55;
    const drops = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 1.5 + Math.random() * 2.5,
      speed: 0.7 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
    }));

    let frame = 0;
    let start = 0;
    let last = 0;

    const draw = (now: number) => {
      if (!start) {
        start = last = now;
        played.add(pathname);
      }
      const elapsed = now - start;
      const step = Math.min(now - last, 50) / 1000;
      last = now;
      ctx.clearRect(0, 0, width, height);
      if (elapsed >= DURATION) return;

      ctx.globalAlpha = Math.min(1, elapsed / FADE, (DURATION - elapsed) / FADE);

      if (season === "sun") {
        const x = width * (0.1 + 0.08 * (elapsed / DURATION));
        const glare = ctx.createRadialGradient(x, 0, 0, x, 0, Math.max(width, height) * 0.7);
        glare.addColorStop(0, "rgba(255, 214, 102, 0.55)");
        glare.addColorStop(0.35, "rgba(255, 224, 140, 0.2)");
        glare.addColorStop(1, "rgba(255, 236, 179, 0)");
        ctx.fillStyle = glare;
        ctx.fillRect(0, 0, width, height);
      }

      for (const drop of drops) {
        const fall = season === "snow" ? 45 : 620;
        drop.y += fall * drop.speed * step;
        if (drop.y > height + 20) {
          drop.y = -20;
          drop.x = Math.random() * width;
        }

        ctx.beginPath();
        if (season === "snow") {
          const x = drop.x + Math.sin(elapsed / 1200 + drop.phase) * 14;
          ctx.arc(x, drop.y, drop.size, 0, Math.PI * 2);
          // Pale blue rather than white, so flakes also show on light pages
          ctx.fillStyle = "rgba(190, 211, 234, 0.9)";
          ctx.fill();
        } else {
          ctx.moveTo(drop.x, drop.y);
          ctx.lineTo(drop.x - 2.5, drop.y + 14);
          ctx.strokeStyle = "rgba(110, 140, 175, 0.45)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }

      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, width, height);
    };
  }, [pathname]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}

"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type Season = "snow" | "rain";

const DURATION = 6_500;
const FADE = 1_200;

/** Follows Kashmir's usual seasons, not the live weather. Nothing from May to November. */
function currentSeason(): Season | null {
  // Add ?season=snow or ?season=rain to any address to preview one
  const preview = new URLSearchParams(window.location.search).get("season");
  if (preview === "snow" || preview === "rain") return preview;

  const month = new Date().getMonth() + 1;
  if (month === 12 || month <= 2) return "snow";
  if (month <= 4) return "rain";
  return null;
}

/** A soft round flake, drawn once and reused. */
function flakeSprite(color: string) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const ctx = sprite.getContext("2d")!;
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, `rgba(${color}, 1)`);
  glow.addColorStop(0.45, `rgba(${color}, 0.85)`);
  glow.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  return sprite;
}

/** A streak that is clear at the top and brightest at the tip. */
function streakSprite(color: string) {
  const sprite = document.createElement("canvas");
  sprite.width = 4;
  sprite.height = 64;
  const ctx = sprite.getContext("2d")!;
  const line = ctx.createLinearGradient(0, 0, 0, 64);
  line.addColorStop(0, `rgba(${color}, 0)`);
  line.addColorStop(1, `rgba(${color}, 0.9)`);
  ctx.fillStyle = line;
  ctx.fillRect(0, 0, 4, 64);
  return sprite;
}

// Pages that have already played; starts again on a full reload
const played = new Set<string>();

/** A few seconds of light snow or rain, the first time a page is opened. */
export default function SeasonalEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || played.has(pathname)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const season = currentSeason();
    if (!season) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.scale(scale, scale);

    // White over the homepage video, blue-grey so it shows on the light pages
    const overVideo = pathname === "/";
    const color = overVideo
      ? "255, 255, 255"
      : season === "snow"
        ? "190, 210, 234"
        : "125, 155, 190";
    const sprite = season === "snow" ? flakeSprite(color) : streakSprite(color);
    const phone = width < 640;
    const count = season === "snow" ? (phone ? 40 : 90) : phone ? 45 : 100;

    // depth 0 is far away (small, slow, faint), 1 is close
    const newDrop = () => {
      const depth = Math.random() ** 1.8;
      return {
        depth,
        x: Math.random() * (width + 80) - 40,
        y: Math.random() * height,
        phase: Math.random() * Math.PI * 2,
        // Rain lands at different heights, which gives the ground some depth
        ground: height * (0.8 + 0.2 * Math.random()),
      };
    };
    const drops = Array.from({ length: count }, newDrop);
    let splashes: { x: number; y: number; age: number; size: number }[] = [];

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

      const visible = Math.min(1, elapsed / FADE, (DURATION - elapsed) / FADE);

      if (season === "snow") {
        // A breeze that slowly changes strength and direction
        const breeze = Math.sin(elapsed / 1900) * 22;
        for (const drop of drops) {
          const size = (overVideo ? 7 : 5) + drop.depth * 13;
          drop.y += (40 + drop.depth * 75) * step;
          drop.x += breeze * (0.4 + drop.depth) * step;
          if (drop.y > height + size) {
            Object.assign(drop, newDrop(), { y: -size });
          }
          const sway = Math.sin(elapsed / 900 + drop.phase) * (5 + drop.depth * 12);
          ctx.globalAlpha = visible * (0.5 + drop.depth * 0.5);
          ctx.drawImage(sprite, drop.x + sway - size / 2, drop.y - size / 2, size, size);
        }
      } else {
        for (const drop of drops) {
          const length = 12 + drop.depth * 24;
          const fall = (650 + drop.depth * 550) * step;
          drop.y += fall;
          drop.x -= fall * 0.12;
          if (drop.y > drop.ground) {
            if (drop.depth > 0.25) {
              splashes.push({ x: drop.x, y: drop.ground, age: 0, size: 3 + drop.depth * 5 });
            }
            Object.assign(drop, newDrop(), { y: -length - Math.random() * height * 0.3 });
          }
          ctx.globalAlpha = visible * (0.3 + drop.depth * 0.5);
          ctx.save();
          ctx.translate(drop.x, drop.y);
          ctx.rotate(Math.atan(0.12));
          const thickness = (overVideo ? 1.4 : 0.9) + drop.depth * 0.9;
          ctx.drawImage(sprite, -thickness / 2, -length, thickness, length);
          ctx.restore();
        }

        splashes = splashes.filter((splash) => (splash.age += step) < 0.35);
        ctx.strokeStyle = `rgb(${color})`;
        ctx.lineWidth = 1;
        for (const { x, y, age, size } of splashes) {
          const spread = age / 0.35;
          ctx.globalAlpha = visible * 0.6 * (1 - spread);
          ctx.beginPath();
          ctx.ellipse(x, y, size * (0.3 + spread), size * 0.35 * (0.3 + spread), 0, 0, Math.PI * 2);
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

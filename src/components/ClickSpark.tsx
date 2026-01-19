"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useMode } from "@/store/mode";

type Spark = { x: number; y: number; angle: number; born: number };

/** Global click feedback: short radial spark burst at the press point. */
export function ClickSpark() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparks = useRef<Spark[]>([]);
  const reduced = useReducedMotion();
  const mode = useMode();

  const color =
    mode === "being"
      ? "oklch(0.7 0.22 322)" // being mode violet/pink
      : "oklch(0.72 0.16 243)"; // build mode electric cyan/blue

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const onDown = (e: PointerEvent) => {
      const now = performance.now();
      for (let i = 0; i < 8; i++) {
        sparks.current.push({
          x: e.clientX,
          y: e.clientY,
          angle: (Math.PI * 2 * i) / 8,
          born: now,
        });
      }
    };
    window.addEventListener("pointerdown", onDown);

    let raf = 0;
    const duration = 460;
    const draw = (t: number) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      sparks.current = sparks.current.filter((s) => t - s.born < duration);
      ctx.lineCap = "round";
      for (const s of sparks.current) {
        const p = (t - s.born) / duration;
        const eased = 1 - (1 - p) ** 3;
        const d = 8 + eased * 26;
        const len = 10 * (1 - eased);
        ctx.globalAlpha = 1 - eased;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(s.x + Math.cos(s.angle) * d, s.y + Math.sin(s.angle) * d);
        ctx.lineTo(
          s.x + Math.cos(s.angle) * (d + len),
          s.y + Math.sin(s.angle) * (d + len),
        );
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [color, reduced]);

  if (reduced) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[110]"
    />
  );
}

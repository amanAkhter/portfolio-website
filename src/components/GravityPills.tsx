"use client";

import { useEffect, useRef } from "react";

export type PillSpec = { label: string; weight: 0 | 1 | 2 };

type Body = {
  el: HTMLSpanElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  r: number;
  mass: number;
};

/**
 * Skills under gravity — pills fall, settle, jostle, repel the cursor and can
 * be dragged. Primary skills are heavier and larger, emerging ones lighter.
 */
export function GravityPills({
  pills,
  height = 460,
}: {
  pills: PillSpec[];
  height?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: physics sim intentionally initializes once on mount, verbatim from portfolio-new
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const els = Array.from(
      container.querySelectorAll<HTMLSpanElement>("[data-pill]"),
    );
    let W = container.clientWidth;
    let H = container.clientHeight;

    const bodies: Body[] = els.map((el, i) => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const mass = 1 + Number(el.dataset.weight ?? 1);
      return {
        el,
        x: 20 + Math.random() * Math.max(1, W - w - 40),
        y: -100 - i * 46 - Math.random() * 200,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 0,
        w,
        h,
        r: Math.max(w, h) / 2,
        mass,
      };
    });

    const pointer = { x: -9999, y: -9999, active: false };
    let dragging: Body | null = null;
    let dragOffset = { x: 0, y: 0 };

    const rectOf = () => container.getBoundingClientRect();

    const onPointerMove = (e: PointerEvent) => {
      const rect = rectOf();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      if (dragging) {
        dragging.x = pointer.x - dragOffset.x;
        dragging.y = pointer.y - dragOffset.y;
        dragging.vx = 0;
        dragging.vy = 0;
      }
    };
    const onPointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const onPointerDown = (e: PointerEvent) => {
      const rect = rectOf();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const hit = bodies.find(
        (b) => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h,
      );
      if (hit) {
        dragging = hit;
        dragOffset = { x: px - hit.x, y: py - hit.y };
        hit.el.style.zIndex = "20";
      }
    };
    const onPointerUp = () => {
      if (dragging) {
        dragging.el.style.zIndex = "";
        dragging.vy = -3;
        dragging = null;
      }
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave);
    container.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);

    const ro = new ResizeObserver(() => {
      W = container.clientWidth;
      H = container.clientHeight;
    });
    ro.observe(container);

    let raf = 0;
    let inView = true;
    const step = () => {
      raf = 0;
      if (!inView || document.hidden) return;
      const gravity = 0.34;
      for (const b of bodies) {
        if (b !== dragging) {
          b.vy += gravity;
          // cursor repel
          if (pointer.active) {
            const cx = b.x + b.w / 2 - pointer.x;
            const cy = b.y + b.h / 2 - pointer.y;
            const d = Math.hypot(cx, cy);
            if (d < 140 && d > 0.001) {
              const force = ((140 - d) / 140) * 2.6;
              b.vx += (cx / d) * force;
              b.vy += (cy / d) * force;
            }
          }
          b.vx *= 0.985;
          b.vy *= 0.99;
          b.x += b.vx;
          b.y += b.vy;
        }

        if (b.x < 0) {
          b.x = 0;
          b.vx = Math.abs(b.vx) * 0.45;
        }
        if (b.x + b.w > W) {
          b.x = W - b.w;
          b.vx = -Math.abs(b.vx) * 0.45;
        }
        if (b.y + b.h > H) {
          b.y = H - b.h;
          b.vy = -Math.abs(b.vy) * 0.32;
          b.vx *= 0.9;
        }
      }

      // pairwise separation
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          // biome-ignore lint/style/noNonNullAssertion: i, j are loop-bounded to bodies.length, verbatim from portfolio-new
          const a = bodies[i]!;
          // biome-ignore lint/style/noNonNullAssertion: i, j are loop-bounded to bodies.length, verbatim from portfolio-new
          const b = bodies[j]!;
          const ox = a.x + a.w / 2 - (b.x + b.w / 2);
          const oy = a.y + a.h / 2 - (b.y + b.h / 2);
          const overlapX = (a.w + b.w) / 2 - Math.abs(ox);
          const overlapY = (a.h + b.h) / 2 - Math.abs(oy);
          if (overlapX > 0 && overlapY > 0) {
            if (overlapX < overlapY) {
              const push = (overlapX / 2) * Math.sign(ox || 1);
              if (a !== dragging) a.x += push;
              if (b !== dragging) b.x -= push;
              const tmp = a.vx * 0.5;
              a.vx = b.vx * 0.5;
              b.vx = tmp;
            } else {
              const push = (overlapY / 2) * Math.sign(oy || 1);
              if (a !== dragging) a.y += push;
              if (b !== dragging) b.y -= push;
              a.vy *= 0.6;
              b.vy *= 0.6;
            }
          }
        }
      }

      for (const b of bodies) {
        b.el.style.transform = `translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0)`;
      }
      raf = requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (!raf && inView && !document.hidden) {
        raf = requestAnimationFrame(step);
      }
    };
    const stopLoop = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 },
    );
    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    if (reduced) {
      // Static settled layout instead of physics.
      let x = 8;
      let y = 8;
      for (const b of bodies) {
        if (x + b.w > W) {
          x = 8;
          y += b.h + 10;
        }
        b.x = x;
        b.y = y;
        x += b.w + 10;
        b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`;
      }
    } else {
      io.observe(container);
      document.addEventListener("visibilitychange", onVisibilityChange);
      startLoop();
    }

    return () => {
      stopLoop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      ro.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [pills]);

  return (
    <div
      ref={containerRef}
      className="panel relative w-full touch-none overflow-hidden"
      style={{ height }}
    >
      <p className="sr-only">
        Technical skills under gravity: {pills.map((p) => p.label).join(", ")}.
      </p>
      <div className="pointer-events-none absolute inset-0 grade-bg opacity-60" />
      {pills.map((p) => (
        <span
          key={p.label}
          data-pill
          data-weight={p.weight}
          className="pill absolute left-0 top-0 will-change-transform"
          style={{
            fontSize:
              p.weight === 2
                ? "0.95rem"
                : p.weight === 1
                  ? "0.82rem"
                  : "0.72rem",
            padding: p.weight === 2 ? "0.55rem 1.1rem" : "0.35rem 0.8rem",
            borderColor:
              p.weight === 2
                ? "color-mix(in oklab, var(--accent) 60%, transparent)"
                : undefined,
            color: p.weight === 2 ? "var(--accent)" : undefined,
            fontWeight: p.weight === 2 ? 600 : 400,
          }}
        >
          {p.label}
        </span>
      ))}
    </div>
  );
}

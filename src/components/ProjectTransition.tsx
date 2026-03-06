"use client";

import gsap from "gsap";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type Rect = { top: number; left: number; width: number; height: number };

type Ctx = {
  /** Expand a tile into the viewport, then navigate to the project case study. */
  openProject: (el: HTMLElement, slug: string, tone: string) => void;
  /** Shrink back along the same path into the tile's original position. */
  closeProject: (fallbackPath: string) => void;
  entering: boolean;
  closingSlug: string | null;
};

const TransitionContext = createContext<Ctx>({
  openProject: () => {},
  closeProject: () => {},
  entering: false,
  closingSlug: null,
});

export const useProjectTransition = () => useContext(TransitionContext);

/**
 * Module-scope state: stores the click-time tile position and context for the reverse-close animation.
 * Same-session values reflecting the actual tile and scroll position at click time.
 */
let lastRect: Rect | null = null;
let lastTone =
  "linear-gradient(140deg, oklch(0.22 0.025 240), oklch(0.14 0.018 250))";
let lastScrollY = 0;
let lastPath = "/";
let lastSlug = "";

export function ProjectTransitionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const overlay = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [entering, setEntering] = useState(false);
  const [closingSlug, setClosingSlug] = useState<string | null>(null);
  const tween = useRef<gsap.core.Tween | gsap.core.Timeline | null>(null);

  const closingState = useRef<{
    lastRect: Rect;
    lastTone: string;
    lastScrollY: number;
    lastSlug: string;
    to: string;
  } | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);

  const fullRect = useCallback(
    (): Rect => ({
      top: 0,
      left: 0,
      width: window.innerWidth,
      height: window.innerHeight,
    }),
    [],
  );

  const openProject = useCallback(
    (el: HTMLElement, slug: string, tone: string) => {
      const node = overlay.current;
      const to = `/projects/${slug}`;
      if (!node || reduced) {
        router.push(to);
        return;
      }
      const r = el.getBoundingClientRect();
      lastRect = { top: r.top, left: r.left, width: r.width, height: r.height };
      lastTone = tone;
      lastScrollY = window.scrollY;
      lastPath =
        window.location.pathname +
        window.location.search +
        window.location.hash;
      lastSlug = slug;

      tween.current?.kill();
      gsap.set(node, {
        display: "block",
        opacity: 1,
        ...lastRect,
        borderRadius: 18,
        background: tone,
      });
      setEntering(true);
      const target = fullRect();
      tween.current = gsap.timeline({
        onComplete: () => {
          gsap.to(node, {
            opacity: 0,
            duration: 0.55,
            delay: 0.08,
            ease: "power2.out",
            onComplete: () => {
              gsap.set(node, { display: "none" });
              setEntering(false);
            },
          });
        },
      });
      tween.current.to(node, {
        ...target,
        borderRadius: 0,
        duration: 0.78,
        ease: "expo.inOut",
      });
      // Fire navigation at ~55% through the expand while overlay covers viewport
      tween.current.call(() => router.push(to), [], 0.43);
    },
    [router, reduced, fullRect],
  );

  const executeShrink = useCallback(() => {
    if (fallbackTimerRef.current) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (!closingState.current) return;
    const {
      lastScrollY: targetScrollY,
      lastSlug: targetSlug,
      lastRect: targetRectFallback,
    } = closingState.current;
    closingState.current = null;

    const node = overlay.current;
    if (!node) {
      if (typeof window !== "undefined") {
        (
          window as unknown as { __preventScrollReset?: boolean }
        ).__preventScrollReset = false;
      }
      setEntering(false);
      setClosingSlug(null);
      return;
    }

    const lenis = (
      window as unknown as {
        __lenis?: {
          scrollTo: (val: number, opts: { immediate: boolean }) => void;
        };
      }
    ).__lenis;

    // Immediately restore scroll before anything unmasks
    if (lenis) {
      lenis.scrollTo(targetScrollY, { immediate: true });
    }
    window.scrollTo(0, targetScrollY);

    requestAnimationFrame(() => {
      if (lenis) {
        lenis.scrollTo(targetScrollY, { immediate: true });
      }
      window.scrollTo(0, targetScrollY);

      // Measure target tile on the restored page
      let targetRect = targetRectFallback;
      if (targetSlug) {
        const tile = document.querySelector(
          `[data-project-slug="${targetSlug}"]`,
        ) as HTMLElement | null;
        if (tile) {
          const r = tile.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            targetRect = {
              top: r.top,
              left: r.left,
              width: r.width,
              height: r.height,
            };
          }
        }
      }

      tween.current = gsap.to(node, {
        ...targetRect,
        borderRadius: 18,
        duration: 0.78,
        ease: "expo.inOut",
        onComplete: () => {
          if (typeof window !== "undefined") {
            (
              window as unknown as { __preventScrollReset?: boolean }
            ).__preventScrollReset = false;
          }
          gsap.to(node, {
            opacity: 0,
            duration: 0.35,
            ease: "power2.out",
            onComplete: () => {
              gsap.set(node, { display: "none" });
              setEntering(false);
              setClosingSlug(null);
            },
          });
        },
      });
    });
  }, []);

  const closeProject = useCallback(
    (fallbackPath: string) => {
      const node = overlay.current;
      const to = lastPath || fallbackPath;
      if (!node || reduced) {
        router.push(to);
        return;
      }
      tween.current?.kill();

      if (!lastRect) {
        gsap.set(node, {
          display: "block",
          opacity: 0,
          ...fullRect(),
          borderRadius: 0,
          background: lastTone,
        });
        setEntering(true);
        tween.current = gsap.timeline({
          onComplete: () => {
            gsap.to(node, {
              opacity: 0,
              duration: 0.4,
              onComplete: () => {
                gsap.set(node, { display: "none" });
                setEntering(false);
              },
            });
          },
        });
        tween.current.to(node, {
          opacity: 1,
          duration: 0.3,
          ease: "power2.inOut",
        });
        tween.current.call(() => router.push(to), [], 0.3);
        return;
      }

      // Prevent scroll reset during transition
      if (typeof window !== "undefined") {
        (
          window as unknown as { __preventScrollReset?: boolean }
        ).__preventScrollReset = true;
      }

      // Cover the entire screen first so old page disappears cleanly
      gsap.set(node, {
        display: "block",
        opacity: 1,
        ...fullRect(),
        borderRadius: 0,
        background: lastTone,
      });
      setEntering(true);
      setClosingSlug(lastSlug);

      closingState.current = {
        lastRect,
        lastTone,
        lastScrollY,
        lastSlug,
        to,
      };

      // Set fallback timer in case route event doesn't trigger
      fallbackTimerRef.current = window.setTimeout(() => {
        executeShrink();
      }, 700);

      router.push(to, { scroll: false });
    },
    [router, reduced, fullRect, executeShrink],
  );

  useEffect(() => {
    if (pathname && closingState.current) {
      executeShrink();
    }
  }, [pathname, executeShrink]);

  useEffect(() => {
    const node = overlay.current;
    return () => {
      tween.current?.kill();
      if (fallbackTimerRef.current) {
        window.clearTimeout(fallbackTimerRef.current);
      }
      if (node) gsap.set(node, { display: "none" });
    };
  }, []);

  return (
    <TransitionContext.Provider
      value={{ openProject, closeProject, entering, closingSlug }}
    >
      {children}
      <div
        ref={overlay}
        aria-hidden
        className="pointer-events-none fixed z-[100] hidden overflow-hidden grain"
        style={{ willChange: "transform,width,height,top,left" }}
      />
    </TransitionContext.Provider>
  );
}

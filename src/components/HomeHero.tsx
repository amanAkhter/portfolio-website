"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { HeroPortrait } from "@/components/Hero";
import { ResumeSlot } from "@/components/ResumeSlot";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { PersonalData, ProfessionalData } from "@/lib/content/types";
import { otherMode, useModeStore } from "@/store/mode";
import type { SiteConfigHero } from "@/types/site";

const DEFAULT_CAREER_START_MS = new Date("2021-06-01T00:00:00Z").getTime();

function resolveCareerStartMs(
  experience: ProfessionalData["experience"],
): number {
  const candidates = experience
    .map((e) => e.period?.start)
    .filter((s): s is string => Boolean(s))
    .map((s) => Date.parse(s))
    .filter((ms) => !Number.isNaN(ms) && ms > 0);
  if (candidates.length === 0) return DEFAULT_CAREER_START_MS;
  return Math.min(...candidates, DEFAULT_CAREER_START_MS);
}

export function HomeHero({
  professional,
  personal,
  hero,
  modeLabels = { build: "Build", being: "Being" },
  resumeIsPublic = false,
  resumeUrl = "",
}: {
  professional: ProfessionalData;
  personal: PersonalData;
  hero: SiteConfigHero | null;
  modeLabels?: { build: string; being: string };
  resumeIsPublic?: boolean;
  resumeUrl?: string;
}) {
  const mode = useModeStore((s) => s.mode);
  const requestSwitch = useModeStore((s) => s.requestSwitch);
  const reduced = useReducedMotion();
  const careerStartMs = useMemo(
    () => resolveCareerStartMs(professional.experience),
    [professional.experience],
  );
  const buildLines = [
    professional.profile.headline || "Full Stack Software Engineer",
    professional.profile.alternatePositioning ||
      "Systems & Backend Architecture",
    "Architecture, APIs, infrastructure — end to end.",
  ];
  const lines =
    mode === "build"
      ? buildLines
      : personal.profile.oneLiners.length > 0
        ? personal.profile.oneLiners
        : ["Software Engineer by profession. Systems builder by obsession."];
  const [i, setI] = useState(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: mode is intentionally a re-run trigger (resets the ticker on mode switch), not read in the body
  useEffect(() => {
    setI(0);
    if (reduced || lines.length <= 1) return;
    const t = window.setInterval(
      () => setI((v) => (v + 1) % lines.length),
      3800,
    );
    return () => window.clearInterval(t);
  }, [mode, lines.length, reduced]);

  return (
    <section
      id="top"
      className="relative min-h-[100svh] overflow-hidden px-5 pb-16 pt-28 md:px-10"
    >
      <div className="pointer-events-none absolute inset-0 grade-bg" />
      <div className="noise pointer-events-none absolute inset-0" />

      <div className="relative mx-auto grid w-full max-w-6xl items-end gap-8 md:min-h-[76svh] md:grid-cols-[1.05fr_0.95fr]">
        <div className="order-2 md:order-1">
          <motion.p
            key={`kick-${mode}`}
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            className="eyebrow"
          >
            {mode === "build"
              ? `01 — ${modeLabels.build}`
              : `01 — ${modeLabels.being}`}
          </motion.p>

          <h1 className="display mt-5 text-[clamp(3rem,11vw,7.5rem)]">
            <motion.span
              key={`n1-${mode}`}
              initial={false}
              animate={{ clipPath: "inset(0 0% 0 0)" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="block"
              style={
                mode === "build"
                  ? {
                      backgroundImage:
                        "linear-gradient(115deg, var(--foreground) 20%, var(--glow) 50%, var(--foreground) 80%)",
                      backgroundSize: "220% 100%",
                      backgroundClip: "text",
                      WebkitBackgroundClip: "text",
                      color: "transparent",
                      animation: "hero-name-sheen 7s ease-in-out infinite",
                    }
                  : undefined
              }
            >
              Aman
            </motion.span>
            <motion.span
              key={`n2-${mode}`}
              initial={false}
              animate={{ clipPath: "inset(0 0% 0 0)" }}
              transition={{
                duration: 0.8,
                delay: 0.12,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="block accent-text"
              style={{
                fontStyle: mode === "being" ? "italic" : "normal",
                textShadow:
                  mode === "build"
                    ? "0 0 34px color-mix(in oklab, var(--glow) 55%, transparent)"
                    : undefined,
              }}
            >
              Akhter
            </motion.span>
          </h1>

          <div key={mode} className="mt-7 h-16 max-w-lg md:h-14">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -12, filter: "blur(8px)" }}
                transition={{ duration: 0.5 }}
                className="text-balance text-base leading-relaxed text-muted-foreground md:text-lg"
              >
                {lines[i % lines.length]}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={mode === "build" ? "#projects" : "#mindset"}
              data-cursor="Enter"
              className="pill px-5 py-2.5 font-mono text-[0.7rem] uppercase tracking-[0.18em]"
              style={{
                background: "var(--accent)",
                color: "var(--accent-foreground)",
                borderColor: "transparent",
              }}
            >
              {mode === "build" ? "See the work" : "Enter the mind"}
            </a>
            <button
              type="button"
              data-cursor="Switch"
              onClick={(e) =>
                requestSwitch(otherMode(mode), { x: e.clientX, y: e.clientY })
              }
              className="pill px-5 py-2.5 font-mono text-[0.7rem] uppercase tracking-[0.18em]"
            >
              Switch to {modeLabels[otherMode(mode)]}
            </button>
            <div className="sm:hidden">
              <ResumeSlot
                resumeIsPublic={resumeIsPublic}
                resumeUrl={resumeUrl}
              />
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <span className="font-mono text-[0.62rem] uppercase tracking-[0.24em] text-muted-foreground">
              {mode === "build" ? "Active Experience:" : "Identity Matrix:"}
            </span>
            <LiveTicker mode={mode} startMs={careerStartMs} />
          </div>
        </div>

        <div className="order-1 md:order-2 md:translate-y-6">
          <HeroPortrait
            professionalPortrait={hero?.professionalPortrait ?? ""}
            personalPortrait={hero?.personalPortrait ?? ""}
            professionalAlt={hero?.professionalAlt}
            personalAlt={hero?.personalAlt}
          />
        </div>
      </div>

      <p className="relative mx-auto mt-10 max-w-6xl font-mono text-[0.62rem] uppercase tracking-[0.24em] text-muted-foreground">
        {mode === "build"
          ? "click the portrait — there is another version underneath"
          : "click the portrait — the engineer is still in there"}
      </p>
    </section>
  );
}

function formatYears(startMs: number): string {
  return ((Date.now() - startMs) / (1000 * 60 * 60 * 24 * 365.25)).toFixed(6);
}

function LiveTicker({
  mode,
  startMs,
}: {
  mode: "build" | "being";
  startMs: number;
}) {
  const reduced = useReducedMotion();
  const valueRef = useRef<HTMLSpanElement>(null);
  const initialYears = useMemo(() => formatYears(startMs), [startMs]);

  useEffect(() => {
    if (mode !== "build") return;
    const update = () => {
      if (valueRef.current && !document.hidden) {
        valueRef.current.textContent = formatYears(startMs);
      }
    };
    update();
    if (reduced) return;
    const id = window.setInterval(update, 100);
    return () => window.clearInterval(id);
  }, [mode, startMs, reduced]);

  if (mode === "being") {
    return (
      <span className="font-mono text-xs text-foreground/80">
        INTJ · Slytherin · Systems
      </span>
    );
  }

  return (
    <span
      suppressHydrationWarning
      className="font-mono text-xs tabular-nums tracking-tight accent-text"
    >
      <span ref={valueRef} suppressHydrationWarning>
        {initialYears}
      </span>{" "}
      <span className="text-[0.65rem] text-muted-foreground">years</span>
    </span>
  );
}

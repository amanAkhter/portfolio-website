"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { HeroPortrait } from "@/components/Hero";
import type { PersonalData, ProfessionalData } from "@/lib/content/types";
import { otherMode, useModeStore } from "@/store/mode";
import type { SiteConfigHero } from "@/types/site";

export function HomeHero({
  professional,
  personal,
  hero,
}: {
  professional: ProfessionalData;
  personal: PersonalData;
  hero: SiteConfigHero | null;
}) {
  const mode = useModeStore((s) => s.mode);
  const requestSwitch = useModeStore((s) => s.requestSwitch);
  const buildLines = [
    professional.profile.headline,
    professional.profile.alternatePositioning,
    "Architecture, APIs, infrastructure — end to end.",
  ];
  const lines = mode === "build" ? buildLines : personal.profile.oneLiners;
  const [i, setI] = useState(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: mode is intentionally a re-run trigger (resets the ticker on mode switch), not read in the body
  useEffect(() => {
    setI(0);
    const t = window.setInterval(
      () => setI((v) => (v + 1) % lines.length),
      3800,
    );
    return () => window.clearInterval(t);
  }, [mode, lines.length]);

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
            {mode === "build" ? "01 — Build" : "01 — Being"}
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
              Switch to {otherMode(mode)}
            </button>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <span className="font-mono text-[0.62rem] uppercase tracking-[0.24em] text-muted-foreground">
              {mode === "build" ? "Active Experience:" : "Identity Matrix:"}
            </span>
            <LiveTicker mode={mode} />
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

function LiveTicker({ mode }: { mode: "build" | "being" }) {
  const [years, setYears] = useState(() => {
    const start = new Date("2021-06-01T00:00:00Z").getTime();
    return (Date.now() - start) / (1000 * 60 * 60 * 24 * 365.25);
  });

  useEffect(() => {
    if (mode !== "build") return;
    let raf: number;
    const start = new Date("2021-06-01T00:00:00Z").getTime();
    const tick = () => {
      setYears((Date.now() - start) / (1000 * 60 * 60 * 24 * 365.25));
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [mode]);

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
      <span suppressHydrationWarning>{years.toFixed(6)}</span>{" "}
      <span className="text-[0.65rem] text-muted-foreground">years</span>
    </span>
  );
}

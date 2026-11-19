"use client";

import { motion } from "motion/react";
import { dispatchOpenCommandPalette } from "@/components/CommandPalette";
import { Logo } from "@/components/Logo";
import { ResumeSlot } from "@/components/ResumeSlot";
import { otherMode, useModeStore } from "@/store/mode";

const SECTIONS: Record<
  "build" | "being",
  Array<{ id: string; label: string }>
> = {
  build: [
    { id: "about", label: "About" },
    { id: "experience", label: "Experience" },
    { id: "moves", label: "Moves" },
    { id: "projects", label: "Projects" },
    { id: "skills", label: "Skills" },
    { id: "graph", label: "Graph" },
    { id: "education", label: "Education" },
    { id: "contact", label: "Contact" },
  ],
  being: [
    { id: "mindset", label: "Mindset" },
    { id: "fun-facts", label: "Fun facts" },
    { id: "influences", label: "Influences" },
    { id: "beyond-code", label: "Beyond code" },
    { id: "books", label: "Books" },
    { id: "music", label: "Music" },
    { id: "movies", label: "Movies" },
    { id: "harry-potter", label: "Hogwarts" },
    { id: "personality", label: "Personality" },
  ],
};

export function Nav({
  resumeIsPublic,
  resumeUrl,
  modeLabels = { build: "Build", being: "Being" },
  sectionLabels = {},
}: {
  resumeIsPublic: boolean;
  resumeUrl: string;
  modeLabels?: { build: string; being: string };
  sectionLabels?: Record<string, string>;
}) {
  const mode = useModeStore((s) => s.mode);
  const requestSwitch = useModeStore((s) => s.requestSwitch);
  const items = SECTIONS[mode].map((s) => ({
    ...s,
    label: sectionLabels[s.id] ?? s.label,
  }));

  return (
    <header className="fixed inset-x-0 top-0 z-[80] px-4 pt-4 md:px-8 md:pt-6">
      <nav className="panel mx-auto grid max-w-6xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2.5 md:gap-6 md:px-5">
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2"
          data-cursor="Top"
        >
          <Logo className="h-8 w-8" />
          <span className="hidden font-mono text-[0.68rem] uppercase tracking-[0.24em] sm:inline">
            Aman Akhter
          </span>
        </a>

        <div className="no-scrollbar min-w-0 overflow-x-auto">
          <ul className="flex items-center gap-4 whitespace-nowrap px-1">
            {items.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex shrink-0 items-center gap-2 md:gap-3">
          <button
            type="button"
            onClick={dispatchOpenCommandPalette}
            data-cursor="Search"
            aria-label="Open command palette (Cmd+K)"
            className="hidden items-center gap-1.5 rounded-full border border-border/70 bg-surface-2/50 px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground lg:inline-flex"
          >
            <span>⌘K</span>
          </button>
          <button
            type="button"
            data-cursor="Switch"
            onClick={(e) =>
              requestSwitch(otherMode(mode), { x: e.clientX, y: e.clientY })
            }
            className="relative flex items-center gap-1 rounded-full border border-border p-1 font-mono text-[0.62rem] uppercase tracking-[0.18em]"
            aria-label={`Switch to ${modeLabels[otherMode(mode)]} mode`}
          >
            {(["build", "being"] as const).map((m) => (
              <span key={m} className="relative px-2.5 py-1">
                {mode === m ? (
                  <motion.span
                    layoutId="mode-pill"
                    className="absolute inset-0 rounded-full"
                    style={{
                      background:
                        "color-mix(in oklab, var(--accent) 22%, transparent)",
                    }}
                    transition={{ type: "spring", stiffness: 260, damping: 26 }}
                  />
                ) : null}
                <span
                  className="relative"
                  style={{
                    color:
                      mode === m ? "var(--accent)" : "var(--muted-foreground)",
                  }}
                >
                  {modeLabels[m]}
                </span>
              </span>
            ))}
          </button>
          <div className="hidden sm:block">
            <ResumeSlot resumeIsPublic={resumeIsPublic} resumeUrl={resumeUrl} />
          </div>
        </div>
      </nav>
    </header>
  );
}

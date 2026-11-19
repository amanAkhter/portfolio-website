"use client";

import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import { BeingStory } from "@/components/being/BeingStory";
import { BuildStory } from "@/components/build/BuildStory";
import { ClickSpark } from "@/components/ClickSpark";
import { CommandPalette } from "@/components/CommandPalette";
import { HomeHero } from "@/components/HomeHero";
import { Logo } from "@/components/Logo";
import { ModeTransition } from "@/components/ModeTransition";
import { Nav } from "@/components/Nav";
import { ResumeSlot } from "@/components/ResumeSlot";
import type { PersonalData, ProfessionalData } from "@/lib/content/types";
import { BEING_SECTION_IDS, useModeStore } from "@/store/mode";
import type { SiteConfigHero } from "@/types/site";

export function JourneyView({
  professional,
  personal,
  hero,
  resumeIsPublic,
  resumeUrl,
  modeLabels = { build: "Build", being: "Being" },
  sectionLabels = {},
}: {
  professional: ProfessionalData;
  personal: PersonalData;
  hero: SiteConfigHero | null;
  resumeIsPublic: boolean;
  resumeUrl: string;
  modeLabels?: { build: string; being: string };
  sectionLabels?: Record<string, string>;
}) {
  const mode = useModeStore((s) => s.mode);
  const hydrateMode = useModeStore((s) => s.hydrateMode);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramMode = params.get("mode");
    const hashId = window.location.hash.replace(/^#/, "");
    if (
      paramMode === "being" ||
      (!paramMode && BEING_SECTION_IDS.has(hashId))
    ) {
      hydrateMode("being");
      if (hashId) {
        window.setTimeout(() => {
          document.getElementById(hashId)?.scrollIntoView();
        }, 60);
      }
    } else if (paramMode === "build") {
      hydrateMode("build");
    }
  }, [hydrateMode]);

  useEffect(() => {
    document.documentElement.setAttribute("data-mode", mode);
  }, [mode]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-widest focus:text-accent-foreground"
        >
          Skip to content
        </a>
        <ClickSpark />
        <ModeTransition />
        <CommandPalette
          professional={professional}
          resumeIsPublic={resumeIsPublic}
          resumeUrl={resumeUrl}
          modeLabels={modeLabels}
        />
        <Nav
          resumeIsPublic={resumeIsPublic}
          resumeUrl={resumeUrl}
          modeLabels={modeLabels}
          sectionLabels={sectionLabels}
        />

        <main id="main-content">
          <HomeHero
            professional={professional}
            personal={personal}
            hero={hero}
            modeLabels={modeLabels}
            resumeIsPublic={resumeIsPublic}
            resumeUrl={resumeUrl}
          />
          <div key={mode}>
            {mode === "build" ? (
              <BuildStory d={professional} />
            ) : (
              <BeingStory d={personal} />
            )}
          </div>
        </main>

        <footer className="hairline mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-10 md:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <Logo className="h-7 w-7 shrink-0" />
            <p className="truncate font-mono text-[0.64rem] uppercase tracking-[0.2em] text-muted-foreground">
              {mode === "build"
                ? `${modeLabels.build} — the engineer`
                : `${modeLabels.being} — the person`}
            </p>
          </div>
          <div className="shrink-0">
            <ResumeSlot resumeIsPublic={resumeIsPublic} resumeUrl={resumeUrl} />
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

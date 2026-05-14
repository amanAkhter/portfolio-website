"use client";

import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import { BeingStory } from "@/components/being/BeingStory";
import { BuildStory } from "@/components/build/BuildStory";
import { ClickSpark } from "@/components/ClickSpark";
import { HomeHero } from "@/components/HomeHero";
import { Logo } from "@/components/Logo";
import { ModeTransition } from "@/components/ModeTransition";
import { Nav } from "@/components/Nav";
import { ResumeSlot } from "@/components/ResumeSlot";
import type { PersonalData, ProfessionalData } from "@/lib/content/types";
import { useModeStore } from "@/store/mode";
import type { SiteConfigHero } from "@/types/site";

export function JourneyView({
  professional,
  personal,
  hero,
  resumeIsPublic,
  resumeUrl,
}: {
  professional: ProfessionalData;
  personal: PersonalData;
  hero: SiteConfigHero | null;
  resumeIsPublic: boolean;
  resumeUrl: string;
}) {
  const mode = useModeStore((s) => s.mode);

  useEffect(() => {
    document.documentElement.setAttribute("data-mode", mode);
  }, [mode]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip">
        <ClickSpark />
        <ModeTransition />
        <Nav resumeIsPublic={resumeIsPublic} resumeUrl={resumeUrl} />

        <main>
          <HomeHero
            professional={professional}
            personal={personal}
            hero={hero}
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
              {mode === "build" ? "Build — the engineer" : "Being — the person"}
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

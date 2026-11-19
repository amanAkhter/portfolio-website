"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, GitBranch, Globe } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useEffect, useRef } from "react";
import { Magnetic } from "@/components/Magnetic";
import { useProjectTransition } from "@/components/ProjectTransition";
import { Reveal } from "@/components/Reveal";
import { SplitText } from "@/components/SplitText";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import {
  DEFAULT_ARCHITECTURE_LAYERS,
  DEFAULT_PROJECT_DECISIONS,
  getProjectSlug,
  getProjectTone,
  PROJECT_ARCHITECTURE_LAYERS,
  PROJECT_DECISIONS,
  PROJECT_METRICS,
  type ProjectItem,
} from "@/lib/projects";
import { cn } from "@/lib/utils/cn";
import { isNextOptimizableImageUrl } from "@/lib/utils/images";

function Chip({
  children,
  accent = false,
}: {
  children: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3.5 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.12em] transition-all duration-300",
        accent
          ? "border-accent/40 bg-accent/10 text-accent font-medium shadow-[0_0_12px_var(--accent-soft)]"
          : "border-border bg-card/40 text-muted-foreground hover:border-foreground/30 hover:text-foreground hover:bg-card",
      )}
    >
      {children}
    </span>
  );
}

function SectionLabel({
  index,
  children,
}: {
  index: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline gap-4 mb-4">
      <span className="font-mono text-[0.68rem] accent-text font-semibold">
        {index}
      </span>
      <span className="eyebrow">{children}</span>
    </div>
  );
}

export default function ProjectDetailClient({
  project,
  index,
  prevProject,
  nextProject,
}: {
  project: ProjectItem | undefined;
  index: number;
  prevProject?: ProjectItem | null;
  nextProject?: ProjectItem | null;
}) {
  if (!project) notFound();

  const { closeProject } = useProjectTransition();
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const slug = getProjectSlug(project.name);
  const tone = getProjectTone(slug, index);

  const architectureLayers =
    PROJECT_ARCHITECTURE_LAYERS[slug] ?? DEFAULT_ARCHITECTURE_LAYERS;
  const decisions =
    project.decisions ?? PROJECT_DECISIONS[slug] ?? DEFAULT_PROJECT_DECISIONS;
  const metrics = project.metrics ??
    PROJECT_METRICS[slug] ?? [
      { label: "Role", value: "Full Stack Engineer" },
      { label: "Domain", value: project.categories[0] ?? "System" },
      { label: "Platform", value: "Production Web / Cloud" },
      { label: "Status", value: "Shipped & Operational" },
    ];
  const hasLiveLink = Boolean(project.links?.live);
  const hasRepoLink = Boolean(project.links?.repo);
  const mediaItems = project.media ?? [];

  const prevSlug = prevProject ? getProjectSlug(prevProject.name) : null;
  const nextSlug = nextProject ? getProjectSlug(nextProject.name) : null;
  const nextTone = nextSlug ? getProjectTone(nextSlug, index + 1) : null;

  useEffect(() => {
    if (reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-enter]",
        { opacity: 0, y: 26, filter: "blur(8px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 1,
          delay: 0.55,
          stagger: 0.07,
          ease: "expo.out",
        },
      );
      gsap.to("[data-cover]", {
        yPercent: 12,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-cover]",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <div ref={root} className="min-h-screen">
      {/* Hero Cover Header */}
      <section
        className="relative h-[68svh] min-h-[440px] overflow-hidden grain"
        data-cover
        style={{ background: tone }}
      >
        <div className="mx-auto w-full max-w-6xl px-5 md:px-10 absolute inset-x-0 bottom-0 pb-10 flex flex-col items-start">
          <Magnetic strength={0.3}>
            <button
              type="button"
              data-enter
              data-cursor="link"
              onClick={() => closeProject("/#projects")}
              className="group mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md px-4 py-2 font-mono text-[0.66rem] uppercase tracking-widest text-white/80 transition-all hover:text-white hover:border-white/30 hover:bg-white/10 active:scale-[0.97]"
            >
              <span className="transition-transform duration-300 group-hover:-translate-x-1">
                ←
              </span>
              Back
            </button>
          </Magnetic>

          <p className="eyebrow text-white/60" data-enter>
            {project.categories.join(" · ")}
          </p>
          <h1 className="display-xl mt-4 text-white" data-enter>
            {project.name}
          </h1>

          {(hasLiveLink || hasRepoLink) && (
            <div className="mt-6 flex flex-wrap items-center gap-3" data-enter>
              {hasLiveLink ? (
                <a
                  href={project.links?.live}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="Open"
                  className="group inline-flex items-center gap-2 rounded-full border border-white/25 bg-white px-5 py-2 font-mono text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-black transition-transform hover:scale-[1.02]"
                >
                  <Globe className="size-3.5" aria-hidden="true" />
                  <span>Live system</span>
                  <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ) : null}
              {hasRepoLink ? (
                <a
                  href={project.links?.repo}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="Open"
                  className="group inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 font-mono text-[0.66rem] uppercase tracking-[0.18em] text-white backdrop-blur-md transition-colors hover:border-white/40 hover:bg-white/15"
                >
                  <GitBranch className="size-3.5" aria-hidden="true" />
                  <span>Repository</span>
                  <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ) : null}
            </div>
          )}

          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-10 right-4 select-none font-mono text-9xl md:text-[14rem] font-black text-white/[0.04]"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto w-full max-w-6xl px-5 py-20 md:px-10 md:py-28">
        {/* 01 — Overview */}
        <div data-enter className="max-w-3xl">
          <SectionLabel index="01">Overview</SectionLabel>
          <p className="body-lg mt-6 text-xl md:text-2xl font-light leading-relaxed text-foreground/90">
            {project.description}
          </p>

          {/* Quick Metrics Strip */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {metrics.map((m) => (
              <div
                key={m.label}
                className="glass-soft flex flex-col p-4 border border-border/60"
              >
                <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground">
                  {m.label}
                </span>
                <span className="mt-2 text-sm font-medium text-foreground">
                  {m.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 02 — Stack */}
        {project.stack.length > 0 && (
          <Reveal className="mt-20">
            <SectionLabel index="02">Stack</SectionLabel>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {project.stack.map((t, i) => (
                <Chip key={t} accent={i < 3}>
                  {t}
                </Chip>
              ))}
            </div>
          </Reveal>
        )}

        {/* 03 — Engineering Scope */}
        {project.engineeringScope.length > 0 && (
          <Reveal className="mt-20">
            <SectionLabel index="03">Scope & Capabilities</SectionLabel>
            <ul className="mt-8 grid gap-x-12 gap-y-0 md:grid-cols-2">
              {project.engineeringScope.map((s, i) => (
                <li
                  key={s}
                  className="hairline flex items-baseline gap-4 py-4 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span className="font-mono text-[0.66rem] accent-text shrink-0 font-medium">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        {/* 04 — Architecture & Data Flow */}
        <Reveal className="mt-24">
          <SectionLabel index="04">System Topology</SectionLabel>
          <SplitText
            as="h2"
            text="Architecture & data flow."
            className="display-md"
          />
          <div className="relative mt-8 pl-6 md:pl-8">
            <div
              aria-hidden
              className="absolute bottom-4 left-2 top-4 w-px"
              style={{
                background:
                  "linear-gradient(180deg, var(--accent), color-mix(in oklab, var(--glow) 40%, transparent), transparent)",
              }}
            />
            <div className="flex flex-col gap-3">
              {architectureLayers.map((layer, i) => (
                <div
                  key={layer}
                  className="glass-soft relative flex items-center justify-between gap-4 rounded-2xl border border-border/60 px-6 py-4.5 transition-all hover:border-accent/40"
                >
                  <span
                    aria-hidden
                    className="absolute -left-[22px] size-2 rounded-full border border-accent bg-background md:-left-[30px]"
                  />
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.2em] accent-text">
                      L{String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm text-foreground/90">{layer}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* 05 — Architectural Trade-offs (ADRs) */}
        <Reveal className="mt-24">
          <SectionLabel index="05">Engineering Trade-offs</SectionLabel>
          <SplitText
            as="h2"
            text="Decisions under constraint."
            className="display-md"
          />
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {decisions.map((item, i) => (
              <article
                key={item.decision}
                className="panel flex flex-col justify-between gap-5 p-6 md:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[0.62rem] uppercase tracking-[0.2em] accent-text">
                      ADR — {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="display mt-3 text-xl md:text-2xl">
                    {item.decision}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {item.rationale}
                  </p>
                </div>
                <div className="border-t border-border/60 pt-4">
                  <span className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted-foreground/70">
                    Trade-off
                  </span>
                  <p className="mt-1.5 text-xs leading-relaxed text-foreground/80">
                    {item.tradeoff}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </Reveal>

        {/* 06 — System Visuals (when attached in CMS) */}
        {mediaItems.length > 0 && (
          <Reveal className="mt-24">
            <SectionLabel index="06">Visual Artifacts</SectionLabel>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {mediaItems.map((src, i) => (
                <div
                  key={src}
                  className="panel relative aspect-video overflow-hidden border border-border/60"
                >
                  <Image
                    src={src}
                    alt={`${project.name} interface artifact ${i + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    unoptimized={!isNextOptimizableImageUrl(src)}
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </Reveal>
        )}

        {/* Next Project Showcase (if available) */}
        {nextProject && nextSlug && nextTone && (
          <Reveal className="mt-28">
            <SectionLabel index={mediaItems.length > 0 ? "07" : "06"}>
              Next Production System
            </SectionLabel>
            <div className="mt-6">
              <Link
                href={`/projects/${nextSlug}`}
                className="group relative block overflow-hidden rounded-3xl p-8 md:p-12 transition-all duration-500 hover:scale-[1.01] grain"
                style={{ background: nextTone }}
              >
                <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                  <div>
                    <p className="eyebrow text-white/60">
                      {nextProject.categories.join(" · ")}
                    </p>
                    <h3 className="display-lg mt-2 text-white font-bold">
                      {nextProject.name}
                    </h3>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70">
                      {nextProject.description}
                    </p>
                  </div>
                  <Magnetic strength={0.3}>
                    <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3 font-mono text-xs uppercase tracking-widest text-white backdrop-blur-md transition-all group-hover:bg-white group-hover:text-black">
                      View System →
                    </span>
                  </Magnetic>
                </div>
                <span
                  aria-hidden
                  className="pointer-events-none absolute -bottom-6 -right-6 select-none font-mono text-8xl md:text-9xl font-black text-white/[0.04]"
                >
                  {String(index + 2).padStart(2, "0")}
                </span>
              </Link>
            </div>
          </Reveal>
        )}

        {/* Footer Navigation Buttons */}
        <div className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-10">
          <div className="flex items-center gap-4">
            <Magnetic strength={0.3}>
              <button
                type="button"
                data-cursor="link"
                onClick={() => closeProject("/#projects")}
                className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground hover:border-foreground active:scale-[0.97]"
              >
                ← All systems
              </button>
            </Magnetic>

            {prevProject && prevSlug && (
              <Magnetic strength={0.3}>
                <Link
                  href={`/projects/${prevSlug}`}
                  data-cursor="link"
                  className="hidden sm:inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
                >
                  Prev: {prevProject.name}
                </Link>
              </Magnetic>
            )}
          </div>

          <div className="flex items-center gap-4">
            <Magnetic strength={0.3}>
              <Link
                href="/projects"
                data-cursor="link"
                className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground hover:border-foreground active:scale-[0.97]"
              >
                Catalog index
              </Link>
            </Magnetic>

            {nextProject && nextSlug && (
              <Magnetic strength={0.3}>
                <Link
                  href={`/projects/${nextSlug}`}
                  data-cursor="link"
                  className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-accent transition-colors hover:underline"
                >
                  Next: {nextProject.name} →
                </Link>
              </Magnetic>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

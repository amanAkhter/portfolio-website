"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BentoStrengths } from "@/components/BentoStrengths";
import { DecodeText } from "@/components/DecodeText";
import type { PillSpec } from "@/components/GravityPills";
import { HorizontalScroll } from "@/components/HorizontalScroll";
import { Magnetic } from "@/components/Magnetic";
import { ProjectTile } from "@/components/ProjectTile";
import { Reveal } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { SectionDivider } from "@/components/SectionDivider";
import { SplitText } from "@/components/SplitText";
import { TiltedCard } from "@/components/TiltedCard";
import { Marquee } from "@/components/ui/marquee";
import { Tilt } from "@/components/unlumen-ui/tilt";
import type { ProfessionalData } from "@/lib/content/types";
import { ContactForm } from "./ContactForm";

const BUILD_CARD_TONES = [
  "linear-gradient(145deg, oklch(0.20 0.024 246 / 0.92), oklch(0.145 0.015 260 / 0.98))",
  "linear-gradient(145deg, oklch(0.195 0.022 228 / 0.92), oklch(0.145 0.014 252 / 0.98))",
  "linear-gradient(145deg, oklch(0.205 0.026 258 / 0.92), oklch(0.145 0.015 264 / 0.98))",
] as const;

const TRACE_SPARK_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

function CardWatermark({ index }: { index: string }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute -right-2 -top-4 select-none font-mono text-7xl font-bold leading-none text-foreground opacity-[0.04] transition-opacity duration-500 group-hover:opacity-[0.08]"
    >
      {index}
    </span>
  );
}

function EdgeScanline() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] origin-left scale-x-0 bg-gradient-to-r from-accent via-[var(--glow)] to-transparent transition-transform duration-500 ease-out group-hover:scale-x-100"
    />
  );
}

const GravityPills = dynamic(
  () => import("@/components/GravityPills").then((m) => m.GravityPills),
  {
    loading: () => (
      <div
        className="panel w-full animate-pulse opacity-50"
        style={{ height: 480 }}
      />
    ),
  },
);

const InteractiveGraph = dynamic(
  () => import("@/components/InteractiveGraph").then((m) => m.InteractiveGraph),
  {
    loading: () => (
      <div className="mx-auto w-full max-w-6xl px-5 py-24 md:px-10">
        <div className="panel h-[580px] w-full animate-pulse opacity-40 md:h-[660px]" />
      </div>
    ),
  },
);

/* ------------------------------------------------------------------ */
/* Four moves content (self-contained, doesn't need Firebase)          */
/* ------------------------------------------------------------------ */

const FOUR_MOVES = [
  {
    number: "01",
    title: "Own it end to end",
    description:
      "Idea to architecture to deployment — full-stack ownership, not a handoff between silos.",
  },
  {
    number: "02",
    title: "Design the system, not just the feature",
    description:
      "Product-oriented system design: every feature is built inside an architecture meant to outlast it.",
  },
  {
    number: "03",
    title: "Instrument, then iterate",
    description:
      "Learn → experiment → measure → improve → repeat — treat problems like systems with feedback loops.",
  },
  {
    number: "04",
    title: "Ship production-grade, always",
    description:
      "Reliability isn't an afterthought — debugging and observability are part of the design brief from day one.",
  },
] as const;

// Per-card gradient backgrounds
const moveCardBg = [
  "linear-gradient(145deg, oklch(0.22 0.025 240), oklch(0.14 0.018 250))",
  "linear-gradient(145deg, oklch(0.20 0.025 165), oklch(0.13 0.018 178))",
  "linear-gradient(145deg, oklch(0.24 0.022 258), oklch(0.15 0.016 270))",
  "linear-gradient(145deg, oklch(0.20 0.020 210), oklch(0.13 0.014 225))",
];

const moveCardAccent = [
  "oklch(0.75 0.16 220)",
  "oklch(0.72 0.14 158)",
  "oklch(0.74 0.16 285)",
  "oklch(0.70 0.12 210)",
];

// Distinct per-card entrance transforms (not identical fade-ups)
const cardEntrances = [
  {
    from: { opacity: 0, scale: 0.88, y: 0 },
    to: { opacity: 1, scale: 1, y: 0 },
  },
  { from: { opacity: 0, x: -60, y: 0 }, to: { opacity: 1, x: 0, y: 0 } },
  {
    from: { opacity: 0, rotation: -6, y: 30 },
    to: { opacity: 1, rotation: 0, y: 0 },
  },
  {
    from: { opacity: 0, y: 50, filter: "blur(8px)" },
    to: { opacity: 1, y: 0, filter: "blur(0px)" },
  },
] as const;

/* ------------------------------------------------------------------ */

export function BuildStory({ d }: { d: ProfessionalData }) {
  return (
    <>
      <FeaturedStrip d={d} />
      <SectionDivider tone="build" variant={0} />
      <About d={d} />
      <SectionDivider tone="build" variant={1} />
      <Experience d={d} />
      <SectionDivider tone="build" variant={2} />
      <FourMoves />
      <SectionDivider tone="build" variant={0} />
      <BentoStrengths />
      <SectionDivider tone="build" variant={1} />
      <Projects d={d} />
      <SectionDivider tone="build" variant={2} />
      <Skills d={d} />
      <SectionDivider tone="build" variant={0} />
      <InteractiveGraph skills={d.skills} />
      <SectionDivider tone="build" variant={1} />
      <Education d={d} />
      <SectionDivider tone="build" variant={2} />
      <Contact d={d} />
    </>
  );
}

/* ------------------------------------------------------------------ */

function FeaturedStrip({ d }: { d: ProfessionalData }) {
  const project = d.projects.find((p) => p.featured) ?? d.projects[0];
  const role = d.experience[0];
  return (
    <div className="px-5 md:px-10">
      <div className="mx-auto grid w-full max-w-6xl gap-4 md:grid-cols-3">
        <Reveal variant="up" className="h-full">
          <TiltedCard className="h-full">
            <a
              href="#projects"
              data-cursor="Open"
              className="panel grain group relative block h-full overflow-hidden p-6 transition-colors duration-300 hover:border-ring"
              style={{ background: BUILD_CARD_TONES[0] }}
            >
              <EdgeScanline />
              <CardWatermark index="01" />
              <div className="relative flex items-center justify-between gap-2">
                <p className="eyebrow accent-text">
                  <DecodeText text="Featured system" />
                </p>
                <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
              </div>
              <h3 className="display relative mt-3 text-2xl">
                {project?.name}
              </h3>
              <p className="relative mt-3 line-clamp-3 text-sm text-muted-foreground">
                {project?.description}
              </p>
            </a>
          </TiltedCard>
        </Reveal>
        <Reveal variant="up" delay={0.08} className="h-full">
          <TiltedCard className="h-full">
            <a
              href="#skills"
              data-cursor="Open"
              className="panel grain group relative block h-full overflow-hidden p-6 transition-colors duration-300 hover:border-ring"
              style={{ background: BUILD_CARD_TONES[1] }}
            >
              <EdgeScanline />
              <CardWatermark index="02" />
              <div className="relative flex items-center justify-between gap-2">
                <p className="eyebrow accent-text">
                  <DecodeText text="Core stack" />
                </p>
                <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
              </div>
              <div className="relative mt-4 flex flex-wrap gap-2">
                {d.skills.primary.slice(0, 6).map((s) => (
                  <span key={s} className="pill">
                    {s}
                  </span>
                ))}
              </div>
            </a>
          </TiltedCard>
        </Reveal>
        <Reveal variant="up" delay={0.16} className="h-full">
          <TiltedCard className="h-full">
            <a
              href="#experience"
              data-cursor="Open"
              className="panel grain group relative block h-full overflow-hidden p-6 transition-colors duration-300 hover:border-ring"
              style={{ background: BUILD_CARD_TONES[2] }}
            >
              <EdgeScanline />
              <CardWatermark index="03" />
              <div className="relative flex items-center justify-between gap-2">
                <p className="eyebrow inline-flex items-center gap-2 accent-text">
                  <span className="size-1.5 rounded-full bg-accent animate-pulse" />
                  <DecodeText text="Currently" />
                </p>
                <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
              </div>
              <h3 className="display relative mt-3 text-2xl">{role?.role}</h3>
              <p className="relative mt-2 text-sm text-muted-foreground">
                {role?.company}
              </p>
            </a>
          </TiltedCard>
        </Reveal>
      </div>
    </div>
  );
}

function About({ d }: { d: ProfessionalData }) {
  const growth = Object.entries(d.about.growthAreas);
  return (
    <Section id="about" index="02" title="About" kicker="02 — The engineer">
      <div className="relative">
        <div
          aria-hidden
          className="orb-drift pointer-events-none absolute -right-12 -top-12 h-72 w-72 rounded-full opacity-[0.07] blur-[130px]"
          style={{
            background:
              "radial-gradient(circle, var(--accent), transparent 70%)",
          }}
        />
        <div className="grid gap-4 md:grid-cols-6">
          <Reveal variant="blur" className="md:col-span-4">
            <div
              className="panel glow-ring grain scanlines group relative flex h-full flex-col justify-between overflow-hidden p-7 md:p-9"
              style={{ background: BUILD_CARD_TONES[0] }}
            >
              <EdgeScanline />
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-4">
                  <span className="inline-flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.2em] accent-text">
                    <span className="size-1.5 rounded-full bg-accent animate-pulse" />
                    <DecodeText text={"SYS // ARCHITECTURAL PROFILE"} />
                  </span>
                  {d.profile.primarySpecialization ? (
                    <span className="pill font-mono text-[0.58rem] uppercase tracking-[0.16em] text-muted-foreground">
                      {d.profile.primarySpecialization}
                    </span>
                  ) : null}
                </div>
                <p className="mt-6 text-lg leading-relaxed text-muted-foreground md:text-xl">
                  {d.about.summary}
                </p>
              </div>
              {d.profile.primaryEcosystem.length > 0 ? (
                <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-border/50 pt-5">
                  <span className="mr-1 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted-foreground/70">
                    Ecosystem
                  </span>
                  {d.profile.primaryEcosystem.map((item) => (
                    <span
                      key={item}
                      className="pill font-mono text-[0.6rem] uppercase tracking-[0.12em] text-foreground/90"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </Reveal>
          <Reveal variant="left" delay={0.1} className="md:col-span-2">
            <div
              className="panel grain group relative h-full overflow-hidden p-6"
              style={{ background: BUILD_CARD_TONES[1] }}
            >
              <EdgeScanline />
              <CardWatermark index="02" />
              <p className="eyebrow relative mb-4 accent-text">
                <DecodeText text="Strengths" />
              </p>
              <ul className="relative">
                {d.about.strengths.map((s, i) => (
                  <li
                    key={s}
                    className="hairline group/item flex items-start gap-3 py-2.5 text-sm transition-colors duration-300"
                  >
                    <span className="mt-1 font-mono text-[0.6rem] accent-text transition-transform duration-300 group-hover/item:translate-x-0.5">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="transition-colors duration-300 group-hover/item:text-foreground">
                      {s}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        {d.skills.primary.length > 0 ? (
          <Reveal variant="up" delay={0.14} className="mt-6">
            <div className="panel grain relative overflow-hidden py-1">
              <Marquee pauseOnHover className="[--duration:32s]">
                {d.skills.primary.map((skill) => (
                  <span
                    key={skill}
                    className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground"
                  >
                    {skill}
                  </span>
                ))}
              </Marquee>
            </div>
          </Reveal>
        ) : null}

        <div className="mt-16">
          <p className="eyebrow mb-5 accent-text">
            <DecodeText text="Currently levelling up" />
          </p>
          <div className="grid gap-4 md:grid-cols-3">
            {growth.map(([key, list], gi) => (
              <Reveal key={key} variant="scale" delay={gi * 0.08}>
                <Tilt
                  rotationFactor={6}
                  className="panel grain group relative h-full overflow-hidden p-5 transition-colors duration-500 hover:border-ring"
                  style={{
                    background: BUILD_CARD_TONES[gi % BUILD_CARD_TONES.length],
                  }}
                >
                  <CardWatermark index={String(gi + 1).padStart(2, "0")} />
                  <EdgeScanline />
                  <h4 className="relative font-mono text-xs uppercase tracking-[0.18em] accent-text">
                    <DecodeText text={key.replace(/([A-Z])/g, " $1")} />
                  </h4>
                  <ul className="relative mt-5 space-y-2.5">
                    {list.map((item, li) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 border-t border-border/50 pt-2.5 text-xs leading-relaxed text-muted-foreground first:border-t-0 first:pt-0"
                      >
                        <span className="mt-0.5 font-mono text-[0.6rem] accent-text">
                          {String(li + 1).padStart(2, "0")}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}

const CAREER_EXPERIENCES = [
  {
    company: "Freelance Engineering",
    role: "Backend & Systems Engineer",
    period: "Sep 2022 — May 2023",
    summary:
      "Independent software engineering engagements focused on backend APIs, database design, authentication architectures, and cloud deployments for early-stage products.",
    responsibilities: [
      "Architected and deployed custom REST APIs using Node.js and TypeScript.",
      "Designed normalized and document database schemas across PostgreSQL, MongoDB, and Firestore.",
      "Built authentication and access control systems with JWT, OAuth, and session-based strategies.",
      "Set up containerized environments using Docker for reproducible deployment across VPS providers.",
      "Implemented automated CI/CD pipelines deploying to Linux environments via GitHub Actions.",
      "Integrated third-party APIs including payment, messaging, and notification services.",
    ],
  },
  {
    company: "Self-directed Engineering",
    role: "Systems & Open Source",
    period: "Jun 2021 — Aug 2022",
    summary:
      "Deep-dive technical foundation period building end-to-end applications, exploring distributed systems, database internals, and open-source contributions.",
    responsibilities: [
      "Built and deployed full-stack applications from scratch to understand architectural tradeoffs.",
      "Studied and implemented distributed systems fundamentals: consensus, queues, eventual consistency.",
      "Explored microservices design patterns, event buses, and asynchronous messaging architectures.",
      "Built developer tools, CLI utilities, and automation scripts in Python, Node.js, and Bash.",
      "Deepened database optimization knowledge through query profiling, indexing strategies, and schema migrations.",
    ],
  },
];

function formatExperiencePeriod(
  period:
    | { start: string | null; end: string | null; note?: string }
    | undefined,
  index: number,
): string {
  if (period?.start) {
    return `${period.start} — ${period.end || "Present"}`;
  }
  if (period?.note && !period.note.toUpperCase().startsWith("TODO")) {
    return period.note;
  }
  return index === 0 ? "Jun 2023 — Present" : "Production";
}

function Experience({ d }: { d: ProfessionalData }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const lineRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const firestoreRoles = d.experience.map((role, idx) => ({
    company: role.company,
    role: role.role,
    period: formatExperiencePeriod(role.period, idx),
    summary: role.summary,
    responsibilities: role.responsibilities,
  }));
  const existingCompanies = new Set(
    firestoreRoles.map((r) => r.company.toLowerCase()),
  );
  const allRoles = [
    ...firestoreRoles,
    ...CAREER_EXPERIENCES.filter(
      (r) => !existingCompanies.has(r.company.toLowerCase()),
    ),
  ];

  useEffect(() => {
    const el = lineRef.current;
    if (!el || !sectionRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: "top",
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            end: "bottom 60%",
            scrub: true,
          },
        },
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <Section
      id="experience"
      index="03"
      title="Experience"
      kicker="03 — In production"
    >
      <div ref={sectionRef as never} className="relative mt-8">
        <div
          aria-hidden
          className="orb-drift pointer-events-none absolute -left-20 top-12 h-80 w-80 rounded-full opacity-[0.07] blur-[140px]"
          style={{
            background: "radial-gradient(circle, var(--glow), transparent 70%)",
          }}
        />
        {/* Growing continuous connector line */}
        <div className="absolute left-0 top-3 bottom-3 hidden w-px bg-border/40 md:block">
          <div
            ref={lineRef}
            className="absolute inset-0 w-px origin-top"
            style={{
              background:
                "linear-gradient(to bottom, var(--accent) 0%, var(--glow) 70%, transparent 100%)",
            }}
          />
        </div>

        <div className="flex flex-col gap-6 md:gap-8 md:pl-10">
          {allRoles.map((role, idx) => {
            const isOpen = openIndex === idx;
            return (
              <article key={role.company} className="relative">
                {/* Timeline node marker */}
                <span
                  aria-hidden
                  className="absolute -left-[44.5px] top-8 hidden h-2.5 w-2.5 rounded-full border border-accent bg-background md:block"
                  style={{
                    boxShadow:
                      idx === 0
                        ? "0 0 10px color-mix(in oklab, var(--accent) 80%, transparent)"
                        : undefined,
                  }}
                />
                <Reveal variant="up" delay={idx * 0.08}>
                  <div
                    className={`panel grain group relative overflow-hidden p-6 transition-colors duration-300 hover:border-ring md:p-8 ${
                      isOpen ? "border-accent/45" : ""
                    }`}
                    style={{
                      background:
                        BUILD_CARD_TONES[idx % BUILD_CARD_TONES.length],
                    }}
                  >
                    <EdgeScanline />
                    <CardWatermark index={String(idx + 1).padStart(2, "0")} />
                    <div className="relative flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div>
                        <p className="inline-flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.2em] accent-text">
                          {idx === 0 ? (
                            <span className="size-1.5 rounded-full bg-accent animate-pulse" />
                          ) : null}
                          <DecodeText text={role.company} />
                        </p>
                        <h3 className="display mt-2 text-3xl md:text-4xl">
                          {role.role}
                        </h3>
                      </div>
                      <span className="pill w-fit shrink-0 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground">
                        {role.period}
                      </span>
                    </div>

                    <p className="relative mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">
                      {role.summary}
                    </p>

                    <button
                      type="button"
                      data-cursor={isOpen ? "Close" : "Expand"}
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="pill group/btn relative mt-6 inline-flex w-fit items-center gap-2 px-5 py-2.5 font-mono text-[0.68rem] uppercase tracking-[0.18em] transition-colors hover:border-accent/60 hover:bg-surface-2"
                    >
                      <span>
                        {isOpen ? "Collapse scope" : "Engineering scope"}
                      </span>
                      <ChevronDown
                        className={`size-3.5 text-muted-foreground transition-transform duration-300 group-hover/btn:text-accent ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.ul
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: 0.45,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="relative mt-6 grid gap-x-8 overflow-hidden sm:grid-cols-2"
                        >
                          {role.responsibilities.map((r, i) => (
                            <motion.li
                              key={r}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.03 + i * 0.02 }}
                              className="hairline flex items-start gap-2.5 py-2.5 text-xs leading-relaxed text-muted-foreground"
                            >
                              <span className="mt-0.5 font-mono text-[0.6rem] accent-text">
                                {String(i + 1).padStart(2, "0")}
                              </span>
                              <span>{r}</span>
                            </motion.li>
                          ))}
                        </motion.ul>
                      ) : null}
                    </AnimatePresence>
                  </div>
                </Reveal>
              </article>
            );
          })}
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* FourMoves — "The Aman way, four moves"                              */
/* Identical design to reference FourMoves.tsx                         */
/* ------------------------------------------------------------------ */

function FourMoves() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced || !sectionRef.current) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    // Mobile stacked cards — per-card reveals with distinct entrances
    mm.add("(max-width: 767px)", () => {
      const ctx = gsap.context(() => {
        FOUR_MOVES.forEach((_, i) => {
          const entrance = cardEntrances[i] ?? cardEntrances[0];
          const card = sectionRef.current?.querySelector(
            `.four-moves-card-${i}`,
          );
          if (!card) return;
          gsap.fromTo(
            card,
            { ...entrance.from },
            {
              ...entrance.to,
              duration: 0.85,
              ease: "power3.out",
              scrollTrigger: {
                trigger: card,
                start: "top 82%",
                toggleActions: "play none none none",
              },
            },
          );
        });
      }, sectionRef);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  // Cards shared between mobile and horizontal rail
  const makeCard = (
    move: (typeof FOUR_MOVES)[number],
    i: number,
    mobileOnly = false,
  ) => (
    <div
      key={move.number}
      data-rail-item={mobileOnly ? undefined : true}
      className={[
        mobileOnly ? `four-moves-card-${i}` : "",
        mobileOnly ? "opacity-0" : "",
        mobileOnly
          ? "rounded-3xl p-8 grain relative overflow-hidden"
          : "w-[80vw] md:w-[38vw] lg:w-[30vw] shrink-0 rounded-3xl p-8 grain relative overflow-hidden",
      ]
        .join(" ")
        .trim()}
      style={{ background: moveCardBg[i] ?? moveCardBg[0] }}
    >
      <span
        className="font-mono text-[0.7rem] uppercase tracking-widest"
        style={{ color: moveCardAccent[i] ?? moveCardAccent[0] }}
      >
        Move {move.number}
      </span>
      <h3 className="display-md mt-4 text-white leading-tight">{move.title}</h3>
      <p className="mt-4 text-base leading-relaxed text-white/60">
        {move.description}
      </p>
      {/* Watermark numeral */}
      <span
        aria-hidden
        className="absolute bottom-3 right-6 font-mono text-[6rem] leading-none font-bold text-white opacity-[0.04] select-none pointer-events-none"
      >
        {move.number}
      </span>
    </div>
  );

  return (
    <div
      id="moves"
      ref={sectionRef}
      className="relative scroll-mt-32 py-20 md:py-28"
    >
      {/* Abstract ambient orb behind the section */}
      <div className="pointer-events-none absolute inset-x-0 -z-10 flex justify-center overflow-hidden">
        <div
          aria-hidden
          className="orb-drift h-[380px] w-[380px] rounded-full blur-[120px] opacity-20"
          style={{
            background:
              "radial-gradient(circle, var(--accent), transparent 70%)",
          }}
        />
      </div>

      <div className="mx-auto w-full max-w-6xl px-5 md:px-10">
        {/* Section label */}
        <div className="flex items-baseline gap-4">
          <span className="font-mono text-[0.68rem] accent-text">04</span>
          <span className="eyebrow">Methodology</span>
        </div>
        <SplitText
          as="h2"
          text="The Aman way, four moves."
          className="display-lg mt-6 max-w-3xl"
        />
      </div>

      {/* Mobile stacked */}
      <div className="mx-auto mt-12 w-full max-w-6xl flex-col gap-5 px-5 md:hidden md:px-10">
        {FOUR_MOVES.map((move, i) => makeCard(move, i, true))}
      </div>

      {/* Desktop horizontal scroll rail */}
      <div className="mt-12 hidden md:block">
        <HorizontalScroll>
          {FOUR_MOVES.map((move, i) => makeCard(move, i, false))}
        </HorizontalScroll>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Projects — "Systems shipped to production" (reference-style)        */
/* ------------------------------------------------------------------ */

function Projects({ d }: { d: ProfessionalData }) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);

  // Scroll-driven decorative line under heading
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced || !headingRef.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const line = headingRef.current?.querySelector("[data-line]");
      if (!line) return;
      gsap.fromTo(
        line,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 80%",
            end: "bottom 60%",
            scrub: true,
          },
        },
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative scroll-mt-32 py-24 md:py-32"
    >
      {/* Abstract background — ambient gradient orbs */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          aria-hidden
          className="orb-drift absolute -right-24 top-1/4 h-[500px] w-[500px] rounded-full blur-[160px] opacity-10"
          style={{
            background:
              "radial-gradient(circle, var(--accent), transparent 70%)",
          }}
        />
        <div
          aria-hidden
          className="absolute left-0 bottom-1/4 h-[300px] w-[300px] rounded-full blur-[120px] opacity-[0.07]"
          style={{
            background:
              "radial-gradient(circle, oklch(0.74 0.16 285), transparent 70%)",
            animationDelay: "-7s",
          }}
        />
      </div>

      <div
        ref={headingRef}
        className="mx-auto mb-14 w-full max-w-6xl px-5 md:px-10"
      >
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="flex items-baseline gap-4">
              <span className="font-mono text-[0.68rem] accent-text">06</span>
              <span className="eyebrow">Selected work</span>
            </div>
            <SplitText
              as="h2"
              text="Systems shipped to production."
              className="display-lg mt-6"
            />
          </div>
          <Magnetic strength={0.3}>
            <Link
              href="/projects"
              data-cursor="link"
              className="group inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted-foreground transition-all hover:border-foreground hover:text-foreground active:scale-[0.97]"
            >
              All case studies
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </Magnetic>
        </div>

        {/* Scroll-driven underline */}
        <div className="mt-8 h-px overflow-hidden">
          <div
            data-line
            className="h-full origin-left"
            style={{
              background:
                "linear-gradient(90deg, var(--accent), oklch(0.74 0.16 285), transparent)",
            }}
          />
        </div>
      </div>

      {/* 2-column grid matching reference project */}
      <div className="mx-auto w-full max-w-6xl px-5 md:px-10">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {d.projects.map((p, i) => (
            <Reveal
              key={p.name}
              delay={(i % 2) * 0.08}
              className={i === 0 ? "md:col-span-2" : ""}
            >
              <ProjectTile project={p} index={i} size={i === 0 ? "lg" : "md"} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Skills({ d }: { d: ProfessionalData }) {
  const pills: PillSpec[] = [
    ...d.skills.primary.map((label) => ({ label, weight: 2 as const })),
    ...d.skills.secondary.map((label) => ({ label, weight: 1 as const })),
    ...d.skills.emerging.map((label) => ({ label, weight: 0 as const })),
  ];
  return (
    <Section id="skills" index="07" title="Skills" kicker="07 — Under gravity">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-xl text-sm text-muted-foreground">
          Drag them. Push them around. Heavier pills are the daily drivers; the
          light ones are what I'm pulling into orbit next.
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 text-foreground">
            <span className="size-2 rounded-full bg-accent" />
            Primary
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full border border-border bg-surface-2" />
            Secondary
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full border border-border/70" />
            Emerging
          </span>
          <span className="hidden sm:inline text-muted-foreground/60">
            · {pills.length} Active
          </span>
        </div>
      </div>
      <GravityPills pills={pills} height={480} />
    </Section>
  );
}

const CONTINUOUS_STUDY_TRACKS = [
  {
    index: "01",
    eyebrow: "Formal & CS Fundamentals",
    title: "Systems Architecture & Computing Foundations",
    description:
      "Core grounding in data structures, relational/document storage internals, concurrency primitives, network protocols, and security models.",
    topics: [
      "Algorithms",
      "OS & Networking",
      "Database Internals",
      "AuthN / AuthZ",
    ],
  },
  {
    index: "02",
    eyebrow: "Applied Production Research",
    title: "Distributed Systems & AI Infrastructure",
    description:
      "Continuous deep dives through production engineering, RFCs, architectural case studies, and shipping fault-tolerant backends.",
    topics: [
      "Event Streams",
      "Caching & Consistency",
      "Cloud Primitives",
      "LLM Tooling",
    ],
  },
] as const;

const TRACE_PIPELINE_STAGES = [
  { name: "TLS", latency: "4ms" },
  { name: "JWT", latency: "7ms" },
  { name: "REDIS", latency: "2ms" },
  { name: "BROKER", latency: "11ms" },
] as const;

function SystemTraceProbe() {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const reducedMotion = useReducedMotion();
  const active = hovered || pinned;

  return (
    <button
      type="button"
      data-cursor={active ? "Reset" : "Trace"}
      aria-expanded={active}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => setPinned((prev) => !prev)}
      className="panel grain group relative w-full overflow-hidden p-7 text-left transition-colors duration-500 hover:border-accent/60"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.19 0.024 246 / 0.94), oklch(0.145 0.014 260 / 0.98))",
      }}
    >
      <EdgeScanline />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 top-1/2 h-56 w-56 -translate-y-1/2 rounded-full opacity-25 blur-3xl transition-opacity duration-500 group-hover:opacity-45"
        style={{
          background: "radial-gradient(circle, var(--accent), transparent 68%)",
        }}
      />

      {/* Right telemetry reticle + signal pulse waves */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-6 top-1/2 hidden size-16 -translate-y-1/2 items-center justify-center sm:flex"
      >
        <span className="size-12 rounded-full border border-accent/35 transition-colors duration-300 group-hover:border-accent/70" />
        <span
          className={`absolute size-2 rounded-full transition-colors duration-300 ${
            active
              ? "bg-[var(--glow)] shadow-[0_0_12px_var(--glow)]"
              : "bg-accent/70"
          }`}
        />
        {active && !reducedMotion ? (
          <>
            <motion.span
              key="ring-1"
              initial={{ scale: 0.55, opacity: 0.75 }}
              animate={{ scale: 1.95, opacity: 0 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
              className="absolute inset-0 rounded-full border border-[var(--glow)]"
            />
            <motion.span
              key="ring-2"
              initial={{ scale: 0.55, opacity: 0.65 }}
              animate={{ scale: 1.95, opacity: 0 }}
              transition={{
                duration: 1.5,
                delay: 0.55,
                repeat: Infinity,
                ease: "easeOut",
              }}
              className="absolute inset-0 rounded-full border border-accent"
            />
            {TRACE_SPARK_ANGLES.map((deg) => (
              <motion.span
                key={deg}
                initial={{ opacity: 0.9, x: 0, y: 0, scale: 1 }}
                animate={{
                  opacity: 0,
                  x: Math.cos((deg * Math.PI) / 180) * 34,
                  y: Math.sin((deg * Math.PI) / 180) * 34,
                  scale: 0.3,
                }}
                transition={{
                  duration: 1.1,
                  repeat: Infinity,
                  repeatDelay: 0.35,
                  ease: "easeOut",
                }}
                className="absolute size-1 rounded-full bg-[var(--glow)]"
              />
            ))}
          </>
        ) : null}
      </div>

      <div className="relative z-10 pr-0 sm:pr-20">
        <p className="eyebrow accent-text">
          <DecodeText text={"TELEMETRY // TRACE PROBE"} />
        </p>
        <AnimatePresence mode="wait">
          {active ? (
            <motion.div
              key="active-trace"
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, filter: "blur(6px)", y: 4 }
              }
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mt-2.5 flex flex-wrap items-baseline gap-2.5">
                <p className="display text-2xl text-foreground md:text-3xl">
                  {"P99 · 24.0ms"}
                </p>
                <span className="pill border-accent/40 font-mono text-[0.58rem] uppercase tracking-[0.16em] accent-text">
                  {"200 OK // HEALTHY"}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-1.5 font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted-foreground">
                {TRACE_PIPELINE_STAGES.map((stage, sIdx) => (
                  <span
                    key={stage.name}
                    className="inline-flex items-center gap-1.5"
                  >
                    <span className="rounded border border-border/70 bg-background/60 px-2 py-0.5 text-foreground/90">
                      {stage.name} {stage.latency}
                    </span>
                    {sIdx < TRACE_PIPELINE_STAGES.length - 1 ? (
                      <span aria-hidden className="accent-text">
                        →
                      </span>
                    ) : null}
                  </span>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="idle-trace"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <p className="display mt-2.5 text-xl text-muted-foreground transition-colors group-hover:text-foreground md:text-2xl">
                Run pipeline diagnostic...
              </p>
              <span className="mt-1.5 block font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground/70">
                Hover or click to inspect simulated trace
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </button>
  );
}

function SystemsSchematicSvg() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 130"
      className="my-6 h-32 w-full max-w-[230px]"
      fill="none"
    >
      {/* Blueprint coordinate rings */}
      <circle
        cx="110"
        cy="65"
        r="52"
        stroke="var(--border)"
        strokeOpacity="0.45"
        strokeDasharray="3 4"
      />
      <circle
        cx="110"
        cy="65"
        r="32"
        stroke="var(--accent)"
        strokeOpacity="0.22"
      />
      {/* Routed orthogonal buses */}
      <path
        d="M34 32 H72 L90 50 M34 98 H72 L90 80 M186 65 H138"
        stroke="var(--accent)"
        strokeWidth="1.2"
        strokeOpacity="0.7"
      />
      {/* Central octagonal compute hub */}
      <polygon
        points="98,46 122,46 134,58 134,72 122,84 98,84 86,72 86,58"
        stroke="var(--glow)"
        strokeWidth="1.4"
        fill="oklch(0.18 0.025 245 / 0.65)"
      />
      <circle cx="110" cy="65" r="5" fill="var(--glow)" fillOpacity="0.85" />
      {/* Terminal nodes */}
      <rect
        x="22"
        y="26"
        width="12"
        height="12"
        rx="2"
        stroke="var(--accent)"
        strokeWidth="1.2"
      />
      <rect
        x="22"
        y="92"
        width="12"
        height="12"
        rx="2"
        stroke="var(--accent)"
        strokeWidth="1.2"
      />
      <circle cx="192" cy="65" r="6" stroke="var(--glow)" strokeWidth="1.3" />
    </svg>
  );
}

function Education({ d }: { d: ProfessionalData }) {
  return (
    <Section
      id="education"
      index="09"
      title="Foundations & Craft"
      kicker="09 — Engineering core"
    >
      <div className="relative">
        <div
          aria-hidden
          className="orb-drift pointer-events-none absolute -right-12 top-0 h-80 w-80 rounded-full opacity-[0.09] blur-[140px]"
          style={{
            background:
              "radial-gradient(circle, var(--accent), transparent 70%)",
          }}
        />
        {d.education.length === 0 ? (
          <div className="grid gap-6 md:grid-cols-[0.9fr_1.1fr]">
            {/* Left column: Architectural paradigm + blueprint schematic */}
            <Reveal variant="left">
              <div
                className="panel grain scanlines group relative flex h-full flex-col justify-between overflow-hidden p-7 md:p-8"
                style={{
                  background:
                    "linear-gradient(155deg, oklch(0.20 0.032 246 / 0.92), oklch(0.14 0.014 262 / 0.98))",
                }}
              >
                <EdgeScanline />
                <CardWatermark index="09" />
                <div className="relative">
                  <p className="eyebrow accent-text">
                    <DecodeText text="CORE PARADIGM" />
                  </p>
                  <h3 className="display mt-3 text-3xl md:text-4xl">
                    Systems Craft
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {CONTINUOUS_STUDY_TRACKS[0].description}
                  </p>
                  <SystemsSchematicSvg />
                </div>
                <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-border/50 pt-4 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted-foreground">
                  <span>{"RUNTIME — DETERMINISTIC"}</span>
                  <span>{"SLA — OBSERVABLE"}</span>
                </div>
              </div>
            </Reveal>

            {/* Right column: Study domains + interactive trace probe */}
            <div className="flex flex-col gap-5">
              <Reveal variant="up">
                <div
                  className="panel grain group relative overflow-hidden p-7"
                  style={{ background: BUILD_CARD_TONES[1] }}
                >
                  <EdgeScanline />
                  <p className="eyebrow accent-text">
                    <DecodeText text={CONTINUOUS_STUDY_TRACKS[1].eyebrow} />
                  </p>
                  <h4 className="display mt-2.5 text-2xl md:text-3xl">
                    {CONTINUOUS_STUDY_TRACKS[1].title}
                  </h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {CONTINUOUS_STUDY_TRACKS[1].description}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-border/50 pt-4">
                    {[
                      ...CONTINUOUS_STUDY_TRACKS[0].topics,
                      ...CONTINUOUS_STUDY_TRACKS[1].topics,
                    ].map((topic) => (
                      <span
                        key={topic}
                        className="pill font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted-foreground"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>

              <Reveal variant="up" delay={0.1}>
                <SystemTraceProbe />
              </Reveal>

              <Reveal variant="up" delay={0.16}>
                <a
                  href="#contact"
                  data-cursor="Open"
                  className="panel grain group flex items-center justify-between px-6 py-4 transition-colors hover:border-accent/60"
                  style={{ background: BUILD_CARD_TONES[2] }}
                >
                  <span className="font-mono text-[0.64rem] uppercase tracking-[0.2em] text-muted-foreground transition-colors group-hover:text-foreground">
                    <DecodeText text="Start an architecture brief" />
                  </span>
                  <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                </a>
              </Reveal>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
              {d.education.map((e, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static ordered education list
                <Reveal key={i} variant="up" delay={i * 0.08}>
                  <Tilt
                    rotationFactor={5}
                    className="panel grain group relative flex h-full flex-col justify-between overflow-hidden p-7 transition-colors duration-300 hover:border-ring md:p-8"
                    style={{
                      background: BUILD_CARD_TONES[i % BUILD_CARD_TONES.length],
                    }}
                  >
                    <EdgeScanline />
                    <CardWatermark index={String(i + 1).padStart(2, "0")} />
                    <div className="relative">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="eyebrow accent-text">
                          <DecodeText text="Academic Record" />
                        </span>
                        {e.period ? (
                          <span className="pill font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground">
                            {e.period}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="display mt-3 text-2xl md:text-3xl">
                        {e.institution}
                      </h3>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {e.degree}
                      </p>
                    </div>
                  </Tilt>
                </Reveal>
              ))}
            </div>
            <Reveal variant="up" delay={0.16}>
              <SystemTraceProbe />
            </Reveal>
          </div>
        )}
      </div>
    </Section>
  );
}

function Contact({ d }: { d: ProfessionalData }) {
  const channels = (
    [
      [
        "Email",
        d.contact.email,
        d.contact.email ? `mailto:${d.contact.email}` : "",
      ],
      ["GitHub", d.contact.githubUrl, d.contact.githubUrl],
      ["LinkedIn", d.contact.linkedinUrl, d.contact.linkedinUrl],
      ["Portfolio", d.contact.portfolioUrl, d.contact.portfolioUrl],
    ] as const
  ).filter(([, value]) => Boolean(value));

  return (
    <Section
      id="contact"
      index="10"
      title="Let's build something"
      kicker="10 — Contact"
    >
      <div className="relative grid items-stretch gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div
          aria-hidden
          className="orb-drift pointer-events-none absolute -left-16 bottom-8 h-72 w-72 rounded-full opacity-[0.07] blur-[140px]"
          style={{
            background: "radial-gradient(circle, var(--glow), transparent 70%)",
          }}
        />
        {/* Left column: Availability brief + channels */}
        <div className="flex flex-col gap-5">
          <Reveal variant="blur">
            <div
              className="panel grain group relative overflow-hidden p-7 md:p-8"
              style={{ background: BUILD_CARD_TONES[0] }}
            >
              <EdgeScanline />
              <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-4">
                <span className="inline-flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-foreground">
                  <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <DecodeText text="Available for systems work" />
                </span>
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted-foreground/70">
                  {"UTC+5:30"}
                </span>
              </div>

              <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                {d.profile.shortIntro}
              </p>

              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-border/50 pt-5 font-mono text-[0.6rem] uppercase tracking-[0.16em]">
                <div>
                  <span className="block text-muted-foreground/60">Focus</span>
                  <span className="mt-1 block text-foreground">Full-Stack</span>
                </div>
                <div>
                  <span className="block text-muted-foreground/60">Domain</span>
                  <span className="mt-1 block text-foreground">
                    Distributed
                  </span>
                </div>
                <div>
                  <span className="block text-muted-foreground/60">Infra</span>
                  <span className="mt-1 block text-foreground">Cloud / AI</span>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal variant="up" delay={0.08} className="flex-1">
            {channels.length ? (
              <div
                className="panel grain group relative h-full overflow-hidden p-7 md:p-8"
                style={{ background: BUILD_CARD_TONES[2] }}
              >
                <EdgeScanline />
                <p className="eyebrow mb-4 accent-text">
                  <DecodeText text="Direct channels" />
                </p>
                <ul>
                  {channels.map(([label, value, href]) => (
                    <li key={label} className="hairline">
                      <a
                        href={href}
                        target={href?.startsWith("http") ? "_blank" : undefined}
                        rel={
                          href?.startsWith("http") ? "noreferrer" : undefined
                        }
                        data-cursor="Open"
                        className="group/ch flex items-center justify-between gap-4 py-3.5 transition-colors hover:text-accent"
                      >
                        <span className="font-mono text-[0.66rem] uppercase tracking-[0.2em]">
                          {label}
                        </span>
                        <span className="inline-flex min-w-0 items-center gap-2 text-sm text-muted-foreground group-hover/ch:text-foreground">
                          <span className="truncate">{value}</span>
                          <ArrowUpRight className="size-3.5 shrink-0 transition-transform duration-300 group-hover/ch:translate-x-0.5 group-hover/ch:-translate-y-0.5 group-hover/ch:text-accent" />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div
                className="panel grain group relative flex h-full flex-col justify-between overflow-hidden p-7 md:p-8"
                style={{ background: BUILD_CARD_TONES[2] }}
              >
                <EdgeScanline />
                <div
                  aria-hidden
                  className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full opacity-25 blur-3xl"
                  style={{
                    background:
                      "radial-gradient(circle, var(--accent), transparent 70%)",
                  }}
                />
                <div className="relative">
                  <p className="eyebrow accent-text">
                    <DecodeText text="Direct communication" />
                  </p>
                  <h3 className="display mt-2.5 text-2xl">
                    Start a technical thread
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    Whether it's backend architecture, production scaling, or a
                    full-stack build, use the dispatch form to reach my inbox
                    directly.
                  </p>
                </div>
                <div className="relative mt-6 flex flex-wrap items-center gap-2 border-t border-border/50 pt-5">
                  <span className="pill font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground">
                    Architecture Review
                  </span>
                  <span className="pill font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground">
                    Full-Stack Systems
                  </span>
                  <span className="pill font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground">
                    Advisory
                  </span>
                </div>
              </div>
            )}
          </Reveal>
        </div>

        {/* Right column: Integrated Contact Form */}
        <Reveal variant="up" delay={0.12} className="h-full">
          <ContactForm />
        </Reveal>
      </div>
    </Section>
  );
}

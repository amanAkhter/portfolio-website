"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BentoStrengths } from "@/components/BentoStrengths";
import { GravityPills, type PillSpec } from "@/components/GravityPills";
import { HorizontalScroll } from "@/components/HorizontalScroll";
import { InteractiveGraph } from "@/components/InteractiveGraph";
import { Magnetic } from "@/components/Magnetic";
import { ProjectTile } from "@/components/ProjectTile";
import { Reveal } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { SplitText } from "@/components/SplitText";
import { TiltedCard } from "@/components/TiltedCard";
import { Marquee } from "@/components/ui/marquee";
import { Tilt } from "@/components/unlumen-ui/tilt";
import type { ProfessionalData } from "@/lib/content/types";
import { ContactForm } from "./ContactForm";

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
      <About d={d} />
      <Experience d={d} />
      <FourMoves />
      <BentoStrengths />
      <Projects d={d} />
      <Skills d={d} />
      <InteractiveGraph />
      <Education d={d} />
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
              className="panel block h-full p-6 transition-colors hover:border-ring"
            >
              <p className="eyebrow">Featured project</p>
              <h3 className="display mt-3 text-2xl">{project?.name}</h3>
              <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">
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
              className="panel block h-full p-6 transition-colors hover:border-ring"
            >
              <p className="eyebrow">Core stack</p>
              <div className="mt-4 flex flex-wrap gap-2">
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
              className="panel block h-full p-6 transition-colors hover:border-ring"
            >
              <p className="eyebrow">Currently</p>
              <h3 className="display mt-3 text-2xl">{role?.role}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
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
      <div className="grid gap-4 md:grid-cols-6">
        <Reveal variant="blur" className="md:col-span-4">
          <div className="panel glow-ring flex h-full flex-col justify-center p-8 md:p-10">
            <p className="text-lg leading-relaxed text-muted-foreground md:text-xl">
              {d.about.summary}
            </p>
          </div>
        </Reveal>
        <Reveal variant="left" delay={0.1} className="md:col-span-2">
          <div className="panel h-full p-6">
            <p className="eyebrow mb-4">Strengths</p>
            <ul>
              {d.about.strengths.map((s, i) => (
                <li
                  key={s}
                  className="hairline group flex items-start gap-3 py-2.5 text-sm transition-colors duration-300"
                >
                  <span className="mt-1 font-mono text-[0.6rem] accent-text transition-transform duration-300 group-hover:translate-x-0.5">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="transition-colors duration-300 group-hover:text-foreground">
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
          <div className="panel overflow-hidden py-1">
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
        <p className="eyebrow mb-5">Currently levelling up</p>
        <div className="grid gap-4 md:grid-cols-3">
          {growth.map(([key, list], gi) => (
            <Reveal key={key} variant="scale" delay={gi * 0.08}>
              <Tilt
                rotationFactor={6}
                className="panel group relative h-full overflow-hidden p-5 transition-colors duration-500 hover:border-ring"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-2 -top-4 select-none font-mono text-7xl font-bold text-foreground opacity-[0.04] transition-opacity duration-500 group-hover:opacity-[0.08]"
                >
                  {String(gi + 1).padStart(2, "0")}
                </span>
                <div
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 transition-transform duration-700 ease-out group-hover:scale-x-100"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent, var(--accent), transparent)",
                  }}
                />
                <h4 className="relative font-mono text-xs uppercase tracking-[0.18em] accent-text">
                  {key.replace(/([A-Z])/g, " $1")}
                </h4>
                <div className="relative mt-5 space-y-4">
                  {list.map((item, li) => {
                    const value = 45 + ((li * 7) % 45);
                    return (
                      <div key={item}>
                        <div className="flex items-baseline justify-between">
                          <span className="text-xs text-muted-foreground">
                            {item}
                          </span>
                          <span className="font-mono text-[0.62rem] accent-text">
                            {value}%
                          </span>
                        </div>
                        <div
                          className="mt-1.5 h-[6px] rounded-full"
                          style={{ background: "var(--surface-2)" }}
                        >
                          <motion.div
                            className="h-full rounded-full"
                            style={{
                              background:
                                "linear-gradient(90deg, var(--accent), var(--glow))",
                            }}
                            initial={{ width: 0 }}
                            whileInView={{ width: `${value}%` }}
                            viewport={{ once: true }}
                            transition={{
                              type: "spring",
                              stiffness: 60,
                              damping: 16,
                              delay: li * 0.06,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Tilt>
            </Reveal>
          ))}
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

function Experience({ d }: { d: ProfessionalData }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const lineRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const primaryRole = d.experience[0];
  const allRoles = primaryRole
    ? [
        {
          company: primaryRole.company,
          role: primaryRole.role,
          period: "Jun 2023 — Present",
          summary: primaryRole.summary,
          responsibilities: primaryRole.responsibilities,
        },
        ...CAREER_EXPERIENCES,
      ]
    : CAREER_EXPERIENCES;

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
        {/* Growing continuous connector line */}
        <div className="absolute left-0 top-3 bottom-3 hidden w-px bg-border/40 md:block">
          <div
            ref={lineRef}
            className="absolute inset-0 w-px origin-top"
            style={{
              background:
                "linear-gradient(to bottom, var(--accent) 0%, oklch(0.74 0.16 285) 70%, transparent 100%)",
            }}
          />
        </div>

        <div className="flex flex-col gap-16 md:gap-20 md:pl-10">
          {allRoles.map((role, idx) => {
            const isOpen = openIndex === idx;
            return (
              <article key={role.company} className="relative">
                <Reveal variant="up" delay={idx * 0.08}>
                  <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between">
                    <div>
                      <h3 className="display text-3xl md:text-4xl">
                        {role.role}
                      </h3>
                      <p className="font-mono text-xs uppercase tracking-[0.2em] accent-text mt-1.5">
                        {role.company}
                      </p>
                    </div>
                    <p className="font-mono text-xs text-muted-foreground shrink-0">
                      {role.period}
                    </p>
                  </div>
                  <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">
                    {role.summary}
                  </p>

                  <button
                    type="button"
                    data-cursor={isOpen ? "Close" : "Expand"}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="pill mt-6 font-mono text-[0.68rem] uppercase tracking-[0.18em]"
                  >
                    {isOpen ? "Collapse scope" : "Engineering scope ↓"}
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.ul
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        className="mt-6 grid gap-x-8 overflow-hidden sm:grid-cols-2"
                      >
                        {role.responsibilities.map((r, i) => (
                          <motion.li
                            key={r}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.03 + i * 0.02 }}
                            className="hairline py-2.5 text-xs text-muted-foreground"
                          >
                            — {r}
                          </motion.li>
                        ))}
                      </motion.ul>
                    ) : null}
                  </AnimatePresence>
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
      className="relative scroll-mt-24 py-20 md:py-28"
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
          <span className="font-mono text-[0.68rem] accent-text">04.5</span>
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
      className="relative scroll-mt-24 py-24 md:py-32"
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
              <span className="font-mono text-[0.68rem] accent-text">04</span>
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
    <Section id="skills" index="05" title="Skills" kicker="05 — Under gravity">
      <p className="mb-6 max-w-xl text-sm text-muted-foreground">
        Drag them. Push them around. Heavier pills are the daily drivers; the
        light ones are what I'm pulling into orbit next.
      </p>
      <GravityPills pills={pills} height={480} />
      <div className="mt-4 flex flex-wrap gap-4 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
        <span className="accent-text">■ Primary</span>
        <span>■ Secondary</span>
        <span>■ Emerging</span>
      </div>
    </Section>
  );
}

function Education({ d }: { d: ProfessionalData }) {
  return (
    <Section
      id="education"
      index="06"
      title="Education"
      kicker="06 — Formal record"
    >
      {d.education.length === 0 ? (
        <Reveal variant="scale">
          <div className="panel flex flex-col items-start gap-3 border-dashed p-10">
            <p className="eyebrow">Empty by design</p>
            <p className="max-w-md text-sm text-muted-foreground">
              No education entries have been published yet. This section is
              built and waiting — entries will render here the moment they exist
              in the data.
            </p>
          </div>
        </Reveal>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {d.education.map((e, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: verbatim migration from portfolio-new, static content list
            <div key={i} className="panel p-6">
              <h3 className="display text-2xl">{e.institution}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{e.degree}</p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {e.period}
              </p>
            </div>
          ))}
        </div>
      )}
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
      index="07"
      title="Let's build something"
      kicker="07 — Contact"
    >
      <div className="grid gap-10 md:grid-cols-2">
        <Reveal variant="blur">
          <p className="text-lg leading-relaxed text-muted-foreground">
            {d.profile.shortIntro}
          </p>
        </Reveal>
        <div>
          {channels.length ? (
            <ul>
              {channels.map(([label, value, href]) => (
                <li key={label} className="hairline">
                  <a
                    href={href}
                    data-cursor="Open"
                    className="flex items-center justify-between py-4 transition-colors hover:text-accent"
                  >
                    <span className="font-mono text-[0.68rem] uppercase tracking-[0.2em]">
                      {label}
                    </span>
                    <span className="truncate pl-4 text-sm text-muted-foreground">
                      {value}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="panel border-dashed p-8">
              <p className="eyebrow">Channels pending</p>
              <p className="mt-3 text-sm text-muted-foreground">
                Contact links haven't been published yet. Only channels with a
                real value will ever render here.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto mt-10 w-full max-w-xl">
        <Reveal variant="up">
          <ContactForm />
        </Reveal>
      </div>
    </Section>
  );
}

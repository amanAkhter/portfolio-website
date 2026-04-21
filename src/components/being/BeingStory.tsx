"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { HorizontalScroll } from "@/components/HorizontalScroll";
import { Reveal } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { SplitText } from "@/components/SplitText";
import { TiltedCard } from "@/components/TiltedCard";
import type { PersonalData } from "@/lib/content/types";
import { externalLinks } from "@/lib/content/types";

// fixed radial burst offsets for the Patronus reveal's sparkle animation --
// deterministic (not Math.random() at render time) so it's the same shape
// every cast, just angle-spread around the origin point
const PATRONUS_SPARKLES = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2;
  const distance = 60 + (i % 3) * 18;
  return {
    id: i,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance * 0.7,
    delay: (i % 4) * 0.08,
  };
});

/* ------------------------------------------------------------------ */
/* Abstract scroll-reactive divider                                     */
/* ------------------------------------------------------------------ */

function AbstractDivider({ variant = 0 }: { variant?: number }) {
  const lineRef = useRef<SVGLineElement>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced || !ref.current || !lineRef.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineRef.current,
        { strokeDashoffset: 800 },
        {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 80%",
            end: "bottom 20%",
            scrub: true,
          },
        },
      );
    });
    return () => ctx.revert();
  }, []);

  const orbColor =
    variant === 0
      ? "oklch(0.7 0.22 322)"
      : variant === 1
        ? "oklch(0.72 0.2 285)"
        : "oklch(0.68 0.21 305)";

  return (
    <div
      ref={ref}
      className="relative flex items-center justify-center overflow-hidden py-6"
    >
      {/* Ambient orb */}
      <div
        aria-hidden
        className="orb-drift pointer-events-none absolute h-[260px] w-[260px] rounded-full blur-[100px] opacity-[0.12]"
        style={{
          background: `radial-gradient(circle, ${orbColor}, transparent 70%)`,
          animationDelay: `${variant * -4}s`,
        }}
      />
      {/* SVG line with scroll-driven stroke */}
      <svg
        aria-hidden="true"
        className="relative w-full max-w-3xl overflow-visible"
        height="2"
        viewBox="0 0 800 2"
        preserveAspectRatio="none"
      >
        <line
          ref={lineRef}
          x1="0"
          y1="1"
          x2="800"
          y2="1"
          stroke={orbColor}
          strokeWidth="1"
          strokeOpacity="0.4"
          strokeDasharray="800"
          strokeDashoffset="800"
        />
      </svg>
    </div>
  );
}

export function BeingStory({ d }: { d: PersonalData }) {
  return (
    <>
      <FeaturedStrip d={d} />
      <AbstractDivider variant={0} />
      <Mindset d={d} />
      <AbstractDivider variant={1} />
      <FunFacts d={d} />
      <AbstractDivider variant={2} />
      <Influences d={d} />
      <AbstractDivider variant={0} />
      <BeyondCode d={d} />
      <AbstractDivider variant={1} />
      <Music d={d} />
      <AbstractDivider variant={2} />
      <Books d={d} />
      <AbstractDivider variant={0} />
      <Movies d={d} />
      <AbstractDivider variant={1} />
      <HarryPotter d={d} />
      <AbstractDivider variant={2} />
      <Personality />
    </>
  );
}

/* ------------------------------------------------------------------ */

function FeaturedStrip({ d }: { d: PersonalData }) {
  const fact = d.funFacts[0];
  const song = d.music.find((m) => m.section === "personal" && m.favorite);
  const influence = d.fictionalInfluences[0];
  return (
    <div className="px-5 md:px-10">
      <div className="mx-auto grid w-full max-w-6xl gap-4 md:grid-cols-3">
        <Reveal variant="scale" className="h-full">
          <TiltedCard className="h-full">
            <a
              href="#harry-potter"
              data-cursor="Open"
              className="panel block h-full p-6 transition-colors hover:border-ring"
            >
              <p className="eyebrow">{fact?.category}</p>
              <h3 className="display mt-3 text-3xl italic">{fact?.value}</h3>
            </a>
          </TiltedCard>
        </Reveal>
        <Reveal variant="scale" delay={0.08} className="h-full">
          <TiltedCard className="h-full">
            <a
              href="#music"
              data-cursor="Open"
              className="panel block h-full p-6 transition-colors hover:border-ring"
            >
              <p className="eyebrow">On repeat</p>
              <h3 className="display mt-3 text-3xl italic">{song?.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {song?.artist || "—"}
              </p>
            </a>
          </TiltedCard>
        </Reveal>
        <Reveal variant="scale" delay={0.16} className="h-full">
          <TiltedCard className="h-full">
            <a
              href="#influences"
              data-cursor="Open"
              className="panel block h-full p-6 transition-colors hover:border-ring"
            >
              <p className="eyebrow">Fictional influence</p>
              <h3 className="display mt-3 text-3xl italic">
                {influence?.name}
              </h3>
            </a>
          </TiltedCard>
        </Reveal>
      </div>
    </div>
  );
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#$%&*+/<>";

function DecodeText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = text;
      return;
    }
    let frame = 0;
    let raf = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        const run = () => {
          frame += 1;
          const revealed = Math.floor(frame / 1.6);
          el.textContent = text
            .split("")
            .map((c, i) =>
              i < revealed || c === " "
                ? c
                : (GLYPHS[Math.floor(Math.random() * GLYPHS.length)] ?? c),
            )
            .join("");
          if (revealed <= text.length) raf = requestAnimationFrame(run);
        };
        raf = requestAnimationFrame(run);
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text]);
  return <span ref={ref}>{text}</span>;
}

function Mindset({ d }: { d: PersonalData }) {
  return (
    <Section
      id="mindset"
      index="02"
      title="Mindset"
      kicker="02 — Operating principles"
    >
      <div className="grid gap-4 md:grid-cols-2">
        {d.mindset.map((m, i) => (
          <Reveal key={m.label} variant="scale" delay={Math.min(i * 0.05, 0.4)}>
            <article className="panel group relative h-full overflow-hidden p-6 transition-all duration-500 hover:-translate-y-1 hover:border-ring">
              <span
                aria-hidden
                className="pointer-events-none absolute -right-2 -top-4 select-none font-mono text-7xl font-bold text-foreground opacity-[0.04] transition-opacity duration-500 group-hover:opacity-[0.08]"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div
                aria-hidden
                className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 transition-transform duration-700 ease-out group-hover:scale-x-100"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, var(--accent), transparent)",
                }}
              />
              <p className="relative font-mono text-[0.66rem] uppercase tracking-[0.2em] accent-text">
                <DecodeText text={m.label} />
              </p>
              <p className="relative mt-4 text-sm leading-relaxed text-muted-foreground">
                {m.body}
              </p>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function FunFacts({ d }: { d: PersonalData }) {
  return (
    <Section
      id="fun-facts"
      index="03"
      title="Stat block"
      kicker="03 — Fun facts"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {d.funFacts.map((f, i) => (
          <Reveal key={f.category} variant="scale" delay={i * 0.07}>
            <TiltedCard className="h-full">
              <div className="panel glow-ring relative h-full overflow-hidden p-6 grain group transition-all duration-500 hover:-translate-y-1">
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-2 -top-4 select-none font-mono text-7xl font-bold text-foreground opacity-[0.04] transition-opacity duration-500 group-hover:opacity-[0.08]"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="eyebrow">{f.category}</p>
                <h3 className="display mt-4 text-2xl italic text-foreground">
                  {f.value}
                </h3>
                {f.note ? (
                  <p className="mt-3 text-xs text-muted-foreground">{f.note}</p>
                ) : null}
              </div>
            </TiltedCard>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function Influences({ d }: { d: PersonalData }) {
  // Card background gradients — cycling purples/violets to match Being mode
  const influenceTones = [
    "linear-gradient(145deg, oklch(0.22 0.04 305), oklch(0.14 0.025 320))",
    "linear-gradient(145deg, oklch(0.20 0.04 275), oklch(0.13 0.025 290))",
    "linear-gradient(145deg, oklch(0.24 0.05 325), oklch(0.15 0.03 340))",
    "linear-gradient(145deg, oklch(0.21 0.04 295), oklch(0.13 0.025 310))",
    "linear-gradient(145deg, oklch(0.22 0.04 265), oklch(0.14 0.025 280))",
    "linear-gradient(145deg, oklch(0.20 0.05 315), oklch(0.13 0.03 330))",
    "linear-gradient(145deg, oklch(0.23 0.04 285), oklch(0.15 0.025 300))",
  ];

  return (
    <section id="influences" className="relative scroll-mt-24 py-24 md:py-32">
      {/* Abstract ambient orb */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          aria-hidden
          className="orb-drift absolute left-1/4 top-1/4 h-[400px] w-[400px] rounded-full blur-[140px] opacity-[0.12]"
          style={{
            background:
              "radial-gradient(circle, oklch(0.7 0.22 322), transparent 70%)",
          }}
        />
      </div>

      <div className="mx-auto mb-10 w-full max-w-6xl px-5 md:px-10">
        <Reveal variant="mask">
          <p className="eyebrow">04 — Characters that shaped the strategy</p>
        </Reveal>
        <Reveal variant="up" delay={0.06}>
          <SplitText
            as="h2"
            text="Fictional influences."
            className="display-lg mt-4"
          />
        </Reveal>
      </div>
      <HorizontalScroll>
        {d.fictionalInfluences.map((c, i) => (
          <article
            key={c.name}
            data-rail-item
            className="relative flex h-[360px] w-[72vw] shrink-0 flex-col justify-between overflow-hidden rounded-3xl grain p-7 md:w-[360px]"
            style={{
              background:
                influenceTones[i % influenceTones.length] ?? influenceTones[0],
            }}
          >
            {c.portraitMedia ? (
              <>
                {/* biome-ignore lint/performance/noImgElement: arbitrary R2 URL, next/image's remote-pattern allowlist isn't worth it here */}
                <img
                  src={c.portraitMedia}
                  alt={`Portrait of ${c.name}`}
                  className="absolute inset-0 h-full w-full object-cover opacity-60"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, color-mix(in oklab, var(--background) 20%, transparent) 0%, color-mix(in oklab, var(--background) 55%, transparent) 55%, color-mix(in oklab, var(--background) 92%, transparent) 100%)",
                  }}
                />
              </>
            ) : null}
            {/* Hover scan line */}
            <div
              aria-hidden
              className="group absolute inset-x-0 top-0 h-px origin-left scale-x-0 transition-transform duration-700 ease-out group-hover:scale-x-100"
              style={{
                background:
                  "linear-gradient(90deg, transparent, oklch(0.7 0.22 322), transparent)",
              }}
            />
            <span className="relative font-mono text-[0.62rem] text-white/40">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="relative">
              <h3 className="display-md text-white italic">{c.name}</h3>
              {c.note ? (
                <p className="mt-4 text-sm leading-relaxed text-white/55">
                  {c.note}
                </p>
              ) : null}
            </div>
            {/* Watermark */}
            <span
              aria-hidden
              className="absolute bottom-3 right-5 font-mono text-[5rem] leading-none font-bold text-white opacity-[0.04] select-none pointer-events-none"
            >
              {String(i + 1).padStart(2, "0")}
            </span>
          </article>
        ))}
      </HorizontalScroll>
    </section>
  );
}

function BeyondCode({ d }: { d: PersonalData }) {
  // Unique gradient per card, cycling
  const beyondTones = [
    "linear-gradient(150deg, oklch(0.22 0.045 310 / 0.8), oklch(0.16 0.03 295 / 0.4))",
    "linear-gradient(150deg, oklch(0.20 0.04 280 / 0.8), oklch(0.14 0.025 305 / 0.4))",
    "linear-gradient(150deg, oklch(0.24 0.05 325 / 0.8), oklch(0.16 0.035 310 / 0.4))",
    "linear-gradient(150deg, oklch(0.21 0.04 295 / 0.8), oklch(0.14 0.025 270 / 0.4))",
  ];
  return (
    <Section
      id="beyond-code"
      index="05"
      title="Beyond code"
      kicker="05 — The human part"
    >
      <div className="grid gap-5 md:grid-cols-2">
        {d.beyondCode.map((b, i) => (
          <Reveal key={b.topic} variant="blur" delay={i * 0.1}>
            <article
              className="group relative h-full overflow-hidden rounded-[18px] p-8 grain border border-white/[0.06] transition-all duration-500 hover:-translate-y-1 hover:border-white/[0.12]"
              style={{
                background:
                  beyondTones[i % beyondTones.length] ?? beyondTones[0],
              }}
            >
              {/* Hover scan line */}
              <div
                aria-hidden
                className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 transition-transform duration-700 ease-out group-hover:scale-x-100"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, oklch(0.7 0.22 322), transparent)",
                }}
              />
              {/* Watermark */}
              <span
                aria-hidden
                className="pointer-events-none absolute -right-2 -top-4 select-none font-mono text-7xl font-bold text-white opacity-[0.04]"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="relative display text-3xl italic text-white">
                {b.topic}
              </h3>
              <p className="relative mt-4 text-sm leading-relaxed text-white/60">
                {b.body}
              </p>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function Music({ d }: { d: PersonalData }) {
  const groups = [
    { key: "personal" as const, label: "Personal rotation" },
    { key: "professional" as const, label: "Working / cinematic" },
  ];
  return (
    <Section
      id="music"
      index="06"
      title="Music"
      kicker="06 — Soundtrack (not playing)"
    >
      <div className="grid gap-10 md:grid-cols-2">
        {groups.map((g) => (
          <div key={g.key}>
            <p className="eyebrow mb-4">{g.label}</p>
            <ul>
              {d.music
                .filter((m) => m.section === g.key)
                .map((m, i) => (
                  <Reveal key={m.title} variant="left" delay={i * 0.05}>
                    <li className="hairline flex items-center gap-4 py-4">
                      <span
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-full border"
                        style={{
                          borderColor: m.favorite
                            ? "color-mix(in oklab, var(--accent) 60%, transparent)"
                            : "var(--border)",
                        }}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{
                            background: m.favorite
                              ? "var(--accent)"
                              : "var(--ink)",
                          }}
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-base">
                          {m.title}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {m.artist || "Artist to be confirmed"}
                        </span>
                        {m.audio?.url ? (
                          <audio
                            controls
                            src={m.audio.url}
                            className="mt-2 h-8 w-full max-w-xs"
                          >
                            <track kind="captions" />
                          </audio>
                        ) : null}
                      </span>
                      {m.favorite ? (
                        <span className="pill ml-auto shrink-0 text-[0.6rem] uppercase tracking-[0.18em] accent-text">
                          Favourite
                        </span>
                      ) : null}
                    </li>
                  </Reveal>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

function EmptyShelf({ label }: { label: string }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: verbatim migration from portfolio-new, fixed-length placeholder grid
          key={i}
          className="panel flex aspect-[2/3] items-end border-dashed p-4 opacity-60"
          style={{ borderStyle: "dashed" }}
        >
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground">
            {label} slot {i + 1}
          </span>
        </div>
      ))}
    </div>
  );
}

function ShelfCard({
  imageSrc,
  imageAlt,
  title,
  subtitle,
  favorite,
  index,
}: {
  imageSrc?: string;
  imageAlt: string;
  title: string;
  subtitle?: string;
  favorite?: boolean;
  index: number;
}) {
  return (
    <Reveal variant="blur" delay={(index % 4) * 0.06}>
      <article
        className="panel relative flex aspect-[2/3] flex-col justify-end overflow-hidden p-4"
        style={{
          borderColor: favorite
            ? "color-mix(in oklab, var(--accent) 55%, transparent)"
            : undefined,
        }}
      >
        {imageSrc ? (
          <>
            {/* biome-ignore lint/performance/noImgElement: arbitrary R2 URL, next/image's remote-pattern allowlist isn't worth it here */}
            <img
              src={imageSrc}
              alt={imageAlt}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, transparent 40%, color-mix(in oklab, var(--background) 88%, transparent) 100%)",
              }}
            />
          </>
        ) : null}
        <div className="relative">
          <p className="line-clamp-2 text-sm font-medium">{title}</p>
          {subtitle ? (
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {subtitle}
            </p>
          ) : null}
        </div>
        {favorite ? (
          <span className="pill absolute top-3 right-3 text-[0.55rem] uppercase tracking-[0.18em] accent-text">
            Favourite
          </span>
        ) : null}
      </article>
    </Reveal>
  );
}

function Books({ d }: { d: PersonalData }) {
  return (
    <Section id="books" index="07" title="Books" kicker="07 — The shelf">
      {d.books.length === 0 ? (
        <>
          <p className="mb-6 max-w-lg text-sm text-muted-foreground">
            The shelf is built but still empty — nothing invented here.
            Favourites will get a highlighted spine treatment once entries
            exist.
          </p>
          <EmptyShelf label="Book" />
        </>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {d.books.map((b, i) => (
            <ShelfCard
              key={b.title}
              imageSrc={b.coverMedia}
              imageAlt={b.title ? `Cover of ${b.title}` : "Book cover"}
              title={b.title ?? "Untitled"}
              subtitle={b.author}
              favorite={b.favorite}
              index={i}
            />
          ))}
        </div>
      )}
    </Section>
  );
}

function Movies({ d }: { d: PersonalData }) {
  return (
    <Section
      id="movies"
      index="08"
      title="Movies"
      kicker="08 — The poster wall"
    >
      {d.movies.length === 0 ? (
        <>
          <p className="mb-6 max-w-lg text-sm text-muted-foreground">
            Poster grid ready and waiting. No placeholder titles — honest empty
            state until the data lands.
          </p>
          <EmptyShelf label="Poster" />
        </>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {d.movies.map((m, i) => (
            <ShelfCard
              key={m.title}
              imageSrc={m.posterMedia}
              imageAlt={m.title ? `Poster for ${m.title}` : "Movie poster"}
              title={m.title ?? "Untitled"}
              favorite={m.favorite}
              index={i}
            />
          ))}
        </div>
      )}
    </Section>
  );
}

function HarryPotter({ d }: { d: PersonalData }) {
  const wand = d.funFacts.find((f) => f.category === "Wand");
  const patronus = d.funFacts.find((f) => f.category === "Patronus");
  const house = d.funFacts.find((f) => f.category === "Hogwarts house");
  const [revealed, setRevealed] = useState(false);

  return (
    <Section
      id="harry-potter"
      index="09"
      title="Dark academia"
      kicker="09 — Hogwarts"
    >
      <div className="grid gap-5 md:grid-cols-[0.9fr_1.1fr]">
        <Reveal variant="scale">
          <div className="panel relative h-full overflow-hidden p-8">
            <div className="scanlines pointer-events-none absolute inset-0 opacity-40" />
            <p className="eyebrow">House</p>
            <h3 className="display mt-3 text-5xl italic">{house?.value}</h3>
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">
              {house?.note}
            </p>
            <svg
              viewBox="0 0 120 140"
              className="mt-8 h-40 w-auto opacity-90"
              aria-hidden="true"
            >
              <path
                d="M60 6 L110 26 V78 C110 108 88 126 60 134 C32 126 10 108 10 78 V26 Z"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.6"
              />
              <path
                d="M38 52 C64 44 76 62 58 74 C40 86 52 104 78 96"
                fill="none"
                stroke="var(--glow)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle cx="38" cy="52" r="3" fill="var(--accent)" />
            </svg>
          </div>
        </Reveal>

        <div className="grid gap-5">
          <Reveal variant="up" delay={0.08}>
            <div className="panel p-7">
              <p className="eyebrow">Wand</p>
              <h3 className="display mt-3 text-3xl italic">{wand?.value}</h3>
              <div className="mt-6 grid grid-cols-2 gap-4 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted-foreground">
                <span>Wood — Apple</span>
                <span>Core — Dragon heartstring</span>
              </div>
            </div>
          </Reveal>

          <Reveal variant="up" delay={0.16}>
            {/* biome-ignore lint/a11y/noStaticElementInteractions: verbatim migration from portfolio-new, full a11y pass is Phase 11 */}
            {/* biome-ignore lint/a11y/useKeyWithClickEvents: verbatim migration from portfolio-new, full a11y pass is Phase 11 */}
            <div
              className="panel relative overflow-hidden p-7"
              onMouseEnter={() => setRevealed(true)}
              onClick={() => setRevealed((r) => !r)}
              data-cursor="Reveal"
            >
              <p className="relative eyebrow">Patronus</p>
              <div className="relative mt-3 flex min-h-10 items-center gap-5">
                <AnimatePresence mode="wait">
                  {revealed ? (
                    <motion.h3
                      key="p"
                      initial={{
                        opacity: 0,
                        filter: "blur(14px)",
                        scale: 0.94,
                      }}
                      animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                      transition={{ duration: 0.8 }}
                      className="display text-3xl italic"
                      style={{
                        textShadow:
                          "0 0 24px color-mix(in oklab, var(--glow) 60%, transparent)",
                      }}
                    >
                      {patronus?.value}
                    </motion.h3>
                  ) : (
                    <motion.span
                      key="h"
                      exit={{ opacity: 0 }}
                      className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground"
                    >
                      Expecto Patronum — hover to cast
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              {/* casting rings */}
              <AnimatePresence>
                {revealed ? (
                  <motion.div
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {[0, 1, 2].map((ring) => (
                      <motion.span
                        key={ring}
                        className="absolute rounded-full"
                        style={{
                          border:
                            "1px solid color-mix(in oklab, var(--glow) 45%, transparent)",
                        }}
                        initial={{ width: 16, height: 16, opacity: 0.8 }}
                        animate={{
                          width: 220,
                          height: 220,
                          opacity: 0,
                        }}
                        transition={{
                          duration: 1.8,
                          delay: ring * 0.35,
                          repeat: Number.POSITIVE_INFINITY,
                          repeatDelay: 0.6,
                          ease: "easeOut",
                        }}
                      />
                    ))}
                  </motion.div>
                ) : null}
              </AnimatePresence>

              {/* sparkle burst */}
              <AnimatePresence>
                {revealed
                  ? PATRONUS_SPARKLES.map((p) => (
                      <motion.span
                        key={p.id}
                        className="pointer-events-none absolute h-1 w-1 rounded-full"
                        style={{
                          left: "50%",
                          top: "45%",
                          background: "var(--glow)",
                          boxShadow: "0 0 6px 1px var(--glow)",
                        }}
                        initial={{ opacity: 0, x: 0, y: 0, scale: 0 }}
                        animate={{
                          opacity: [0, 1, 0],
                          x: p.x,
                          y: p.y,
                          scale: [0, 1, 0.4],
                        }}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: 1.1 + p.delay,
                          delay: p.delay,
                          ease: "easeOut",
                        }}
                      />
                    ))
                  : null}
              </AnimatePresence>

              <motion.div
                className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full blur-2xl"
                style={{
                  background:
                    "radial-gradient(circle, color-mix(in oklab, var(--glow) 55%, transparent), transparent 70%)",
                }}
                animate={{
                  opacity: revealed ? 0.9 : 0.15,
                  scale: revealed ? 1.15 : 0.9,
                }}
                transition={{ duration: 0.9 }}
              />
            </div>
          </Reveal>

          <a
            href={externalLinks.wizardingWorld}
            target="_blank"
            rel="noreferrer"
            data-cursor="Open"
            className="pill self-start font-mono text-[0.66rem] uppercase tracking-[0.18em]"
          >
            Wizarding World profile ↗
          </a>
        </div>
      </div>
    </Section>
  );
}

const TRAITS: Array<{ label: string; value: number; note: string }> = [
  { label: "Introverted", value: 78, note: "Energy from depth, not crowds" },
  { label: "Intuitive", value: 84, note: "Patterns before particulars" },
  { label: "Thinking", value: 88, note: "Systems over sentiment" },
  { label: "Judging", value: 74, note: "Plans, then adapts the plan" },
  { label: "Assertive", value: 62, note: "Calm under pressure" },
];

function Personality() {
  return (
    <Section
      id="personality"
      index="10"
      title="INTJ"
      kicker="10 — Debugging myself"
    >
      <div className="grid gap-10 md:grid-cols-[1fr_1fr]">
        <div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Strategic, curious, independent, and usually thinking three steps
            ahead. The same instinct that turns a product into an architecture
            diagram turns a personality result into a set of measurable traits.
          </p>
          <a
            href={externalLinks.sixteenPersonalities}
            target="_blank"
            rel="noreferrer"
            data-cursor="Open"
            className="pill mt-6 font-mono text-[0.66rem] uppercase tracking-[0.18em]"
          >
            16Personalities profile ↗
          </a>
        </div>
        <div className="space-y-5">
          {TRAITS.map((t, i) => (
            <Reveal key={t.label} variant="left" delay={i * 0.07}>
              <div>
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[0.68rem] uppercase tracking-[0.18em]">
                    {t.label}
                  </span>
                  <span className="font-mono text-[0.68rem] accent-text">
                    {t.value}%
                  </span>
                </div>
                <div
                  className="mt-2 h-[6px] rounded-full"
                  style={{ background: "var(--surface-2)" }}
                >
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      background:
                        "linear-gradient(90deg, var(--accent), var(--glow))",
                    }}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${t.value}%` }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 60, damping: 16 }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">{t.note}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

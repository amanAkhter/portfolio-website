"use client";

import { Reveal } from "@/components/Reveal";
import { SplitText } from "@/components/SplitText";
import { TiltedCard } from "@/components/TiltedCard";

const strengths = [
  {
    title: "Full-stack ownership from architecture to deployment",
    detail:
      "Idea to shipped product with no handoff gaps — one person, full stack.",
  },
  {
    title: "Strong backend and API engineering",
    detail:
      "REST, real-time, event-driven — designed for resilience at every layer.",
  },
  {
    title: "Product-oriented system design",
    detail: "Features built inside architectures meant to outlast the sprint.",
  },
  {
    title: "Ability to work across multiple technology stacks",
    detail:
      "Node, React, Firebase, Redis, Kafka, Docker — switch contexts without friction.",
  },
  {
    title: "Production deployment experience",
    detail: "Real workloads, real uptime requirements, real consequences.",
  },
  {
    title: "Cloud and infrastructure understanding",
    detail:
      "Cloud primitives, CDN, DNS, R2, CI/CD — infra as a first-class concern.",
  },
  {
    title: "Distributed-system fundamentals",
    detail:
      "Queues, eventual consistency, distributed state — built not just studied.",
  },
  {
    title: "Database architecture and optimization",
    detail:
      "MongoDB, Firestore, Redis — schemas designed for query patterns, not just storage.",
  },
  {
    title: "Real-time application development",
    detail: "Socket.IO, Firestore listeners, Kafka — low-latency by design.",
  },
  {
    title: "Authentication and authorization design",
    detail:
      "Role-based, token-managed, audited — security as a system property.",
  },
  {
    title: "Debugging and production troubleshooting",
    detail:
      "Observability built in, not bolted on. Root cause, not symptom chasing.",
  },
  {
    title: "Continuous learning across emerging technologies",
    detail:
      "AI/ML integrations, new runtimes, new paradigms — deliberately kept current.",
  },
] as const;

const toneValues = [
  "linear-gradient(140deg, oklch(0.34 0.05 240 / 0.7), oklch(0.15 0.02 250 / 0.5))",
  "linear-gradient(140deg, oklch(0.32 0.03 180 / 0.7), oklch(0.14 0.01 200 / 0.5))",
  "linear-gradient(140deg, oklch(0.33 0.04 90 / 0.7), oklch(0.14 0.01 80 / 0.5))",
  "linear-gradient(140deg, oklch(0.32 0.04 320 / 0.7), oklch(0.14 0.01 300 / 0.5))",
  "linear-gradient(140deg, oklch(0.34 0.03 30 / 0.7), oklch(0.14 0.01 20 / 0.5))",
  "linear-gradient(140deg, oklch(0.31 0.03 150 / 0.7), oklch(0.14 0.01 160 / 0.5))",
  "linear-gradient(140deg, oklch(0.33 0.05 265 / 0.7), oklch(0.14 0.02 265 / 0.5))",
];

const fallbackTone =
  "linear-gradient(140deg, oklch(0.22 0.015 240 / 0.7), oklch(0.14 0.01 250 / 0.5))";

const bentoClasses: string[] = [
  "col-span-2 md:col-span-2 md:row-span-2",
  "col-span-2 md:col-span-1",
  "col-span-2 md:col-span-1",
  "col-span-2 md:col-span-2",
  "col-span-2 md:col-span-1 md:row-span-2",
  "col-span-2 md:col-span-1",
  "col-span-2 md:col-span-2",
  "col-span-2 md:col-span-1",
  "col-span-2 md:col-span-1",
  "col-span-2 md:col-span-1 md:row-span-2",
  "col-span-2 md:col-span-2",
  "col-span-2 md:col-span-1",
];

export function BentoStrengths() {
  return (
    <section id="strengths" className="scroll-mt-32 py-24">
      <div className="mx-auto w-full max-w-6xl px-5 md:px-10">
        <div className="flex items-baseline gap-4">
          <span className="font-mono text-[0.68rem] accent-text">05</span>
          <span className="eyebrow">Capabilities</span>
        </div>
        <SplitText
          as="h2"
          text="Twelve things I bring to a codebase."
          className="display-lg mt-6 max-w-3xl"
        />

        <div className="mt-14 grid grid-cols-2 md:grid-cols-4 md:auto-rows-[minmax(180px,auto)] gap-4 w-full">
          {strengths.map((s, i) => {
            const tone = toneValues[i % toneValues.length] ?? fallbackTone;
            return (
              <Reveal
                key={s.title}
                className={bentoClasses[i] ?? "col-span-2 md:col-span-1"}
                delay={i * 0.04}
              >
                <TiltedCard className="h-full min-h-[160px] md:min-h-0 rounded-3xl overflow-hidden border border-border/40">
                  <div
                    className="relative h-full flex flex-col justify-between p-6 md:p-7 grain"
                    style={{ background: tone }}
                  >
                    <span
                      aria-hidden
                      className="absolute bottom-3 right-4 font-mono text-[5rem] md:text-[7rem] leading-none font-bold text-white opacity-[0.04] select-none pointer-events-none"
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    <span className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-white/40">
                      {String(i + 1).padStart(2, "0")} / {strengths.length}
                    </span>

                    <div className="relative z-10">
                      <p className="text-[1rem] md:text-[1.05rem] font-medium leading-snug text-white">
                        {s.title}
                      </p>
                      <p className="mt-2 text-[0.78rem] leading-relaxed text-white/55">
                        {s.detail}
                      </p>
                    </div>
                  </div>
                </TiltedCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import type { ReactNode } from "react";
import { Reveal } from "@/components/Reveal";

export function Section({
  id,
  index,
  title,
  kicker,
  children,
  className = "",
}: {
  id: string;
  index?: string;
  title: string;
  kicker?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={`relative scroll-mt-32 px-5 py-24 md:px-10 md:py-32 ${className}`}
    >
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-10 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 md:mb-14">
          <div className="min-w-0">
            <Reveal variant="mask">
              <p className="eyebrow">{kicker ?? title}</p>
            </Reveal>
            <Reveal variant="up" delay={0.06}>
              <h2 className="display mt-3 text-4xl md:text-6xl">{title}</h2>
            </Reveal>
          </div>
          {index ? (
            <span className="shrink-0 font-mono text-xs text-muted-foreground">
              {index}
            </span>
          ) : null}
        </header>
        {children}
      </div>
    </section>
  );
}

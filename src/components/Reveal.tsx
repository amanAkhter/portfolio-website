"use client";

import type { TargetAndTransition } from "motion/react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { useProjectTransition } from "@/components/ProjectTransition";
import { useMode } from "@/store/mode";

type Variant = "up" | "mask" | "blur" | "left" | "scale";

/** Per-section entrance choreography. Vary `variant` so nothing feels templated. */
export function Reveal({
  children,
  variant = "up",
  delay = 0,
  className,
}: {
  children: ReactNode;
  variant?: Variant;
  delay?: number;
  className?: string;
}) {
  const mode = useMode();
  const { closingSlug } = useProjectTransition();
  const spring =
    mode === "being"
      ? { type: "spring" as const, stiffness: 120, damping: 14, delay }
      : { duration: 0.62, ease: [0.16, 1, 0.3, 1] as const, delay };

  const variants: Record<
    Variant,
    { from: TargetAndTransition; to: TargetAndTransition }
  > = {
    up: { from: { opacity: 0, y: 34 }, to: { opacity: 1, y: 0 } },
    left: { from: { opacity: 0, x: -40 }, to: { opacity: 1, x: 0 } },
    scale: { from: { opacity: 0, scale: 0.92 }, to: { opacity: 1, scale: 1 } },
    blur: {
      from: { opacity: 0, filter: "blur(14px)" },
      to: { opacity: 1, filter: "blur(0px)" },
    },
    mask: {
      from: { clipPath: "inset(0 100% 0 0)", opacity: 0.4 },
      to: { clipPath: "inset(0 0% 0 0)", opacity: 1 },
    },
  };

  const v = variants[variant];

  return (
    <motion.div
      className={className ?? ""}
      initial={closingSlug ? false : v.from}
      whileInView={v.to}
      viewport={{ once: true, margin: "-12% 0px" }}
      transition={spring}
    >
      {children}
    </motion.div>
  );
}

export function Stagger({
  items,
  render,
  className,
}: {
  items: string[];
  render: (item: string, i: number) => ReactNode;
  className?: string;
}) {
  return (
    <div className={className ?? ""}>
      {items.map((item, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: verbatim migration from portfolio-new
        <Reveal key={item + i} delay={Math.min(i * 0.045, 0.5)} variant="up">
          {render(item, i)}
        </Reveal>
      ))}
    </div>
  );
}

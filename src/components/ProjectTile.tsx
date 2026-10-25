"use client";

import { GitBranch, Globe } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useProjectTransition } from "@/components/ProjectTransition";
import { TiltedCard } from "@/components/TiltedCard";
import {
  getProjectSlug,
  getProjectTone,
  PROJECT_TONES,
  type ProjectItem,
} from "@/lib/projects";
import { cn } from "@/lib/utils/cn";

export { PROJECT_TONES, getProjectSlug, getProjectTone, type ProjectItem };

export function ProjectTile({
  project,
  index,
  className,
  size = "md",
}: {
  project: ProjectItem;
  index: number;
  className?: string;
  size?: "md" | "lg";
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const { openProject, closingSlug } = useProjectTransition();
  const router = useRouter();
  const slug = getProjectSlug(project.name);
  const tone = getProjectTone(slug, index);
  const isTargetOfClose = closingSlug === slug;

  useEffect(() => {
    router.prefetch(`/projects/${slug}`);
  }, [router, slug]);

  return (
    <TiltedCard className={cn("w-full", className)}>
      <button
        type="button"
        ref={ref}
        data-cursor="view"
        data-project-slug={slug}
        onClick={() => ref.current && openProject(ref.current, slug, tone)}
        className={cn(
          "group relative block w-full overflow-hidden rounded-[18px] text-left grain transition-all duration-500 hover:border-white/20 border border-border/40",
          size === "lg" ? "aspect-16/10" : "aspect-4/3",
        )}
        style={{
          background: tone,
          opacity: isTargetOfClose ? 1 : undefined,
        }}
      >
        <span
          aria-hidden
          className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(120% 90% at 50% 110%, color-mix(in oklab, var(--accent) 22%, transparent), transparent 60%)",
          }}
        />

        {/* Hover top edge glow */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 transition-transform duration-700 ease-out group-hover:scale-x-100"
          style={{
            background:
              "linear-gradient(90deg, transparent, var(--accent), transparent)",
          }}
        />

        <span className="absolute inset-0 flex flex-col justify-between p-6 md:p-8">
          <span className="flex items-center justify-between font-mono text-[0.68rem] uppercase tracking-[0.2em] text-white/50">
            <span>{String(index + 1).padStart(2, "0")}</span>
            <span className="flex items-center gap-2.5">
              {project.links?.live ? (
                <Globe
                  className="size-3.5 text-white/70"
                  aria-label="Live deployment available"
                />
              ) : null}
              {project.links?.repo ? (
                <GitBranch
                  className="size-3.5 text-white/70"
                  aria-label="Repository available"
                />
              ) : null}
              <span>{project.categories[0] ?? "System"}</span>
            </span>
          </span>

          <span className="block">
            <span className="display-md block text-white transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
              {project.name}
            </span>
            <span className="mt-3 block max-w-lg text-sm leading-relaxed text-white/60 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
              {project.description}
            </span>

            {/* Quick tech chip hint on hover */}
            {project.stack.length > 0 && (
              <span className="mt-4 flex flex-wrap gap-1.5 opacity-0 transition-opacity duration-500 delay-75 group-hover:opacity-100">
                {project.stack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-wider text-white/80 backdrop-blur-sm"
                  >
                    {tech}
                  </span>
                ))}
                {project.stack.length > 4 && (
                  <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[0.6rem] text-white/50">
                    +{project.stack.length - 4}
                  </span>
                )}
              </span>
            )}
          </span>
        </span>

        {/* Watermark numeral */}
        <span
          aria-hidden
          className="absolute bottom-3 right-5 font-mono text-[5rem] md:text-[6.5rem] leading-none font-bold text-white opacity-[0.04] select-none pointer-events-none"
        >
          {String(index + 1).padStart(2, "0")}
        </span>
      </button>
    </TiltedCard>
  );
}

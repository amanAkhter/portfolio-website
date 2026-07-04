import type { Metadata } from "next";
import Link from "next/link";
import { Magnetic } from "@/components/Magnetic";
import { ProjectTile } from "@/components/ProjectTile";
import { Reveal } from "@/components/Reveal";
import { SplitText } from "@/components/SplitText";
import { getProfessionalData } from "@/lib/content/getProfessionalData";

export const metadata: Metadata = {
  title: "Work — Systems Shipped to Production",
  description:
    "Case studies across social platforms, enterprise applications and developer infrastructure — built by Aman Akhter.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Work — Systems Shipped to Production",
    description:
      "Case studies across social platforms, enterprise applications and developer infrastructure — built by Aman Akhter.",
    url: "/projects",
  },
};

export default async function ProjectsPage() {
  const professional = await getProfessionalData();
  const { projects } = professional;
  const categories = [...new Set(projects.flatMap((p) => p.categories))];

  return (
    <main className="min-h-screen px-5 pb-20 pt-28 md:px-10 md:pt-36">
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-4">
            <span className="font-mono text-[0.68rem] accent-text">—</span>
            <span className="eyebrow">Case studies</span>
          </div>
          <Magnetic strength={0.3}>
            <Link
              href="/#projects"
              data-cursor="link"
              className="group inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 font-mono text-[0.66rem] uppercase tracking-widest text-muted-foreground transition-all hover:border-foreground hover:text-foreground"
            >
              <span className="transition-transform duration-300 group-hover:-translate-x-1">
                ←
              </span>
              Back to home
            </Link>
          </Magnetic>
        </div>

        <SplitText as="h1" text="Selected work." className="display-xl mt-6" />

        <Reveal className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted-foreground">
          {categories.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-2">
          {projects.map((p, i) => (
            <Reveal
              key={p.name}
              delay={(i % 2) * 0.06}
              className={i % 3 === 0 ? "md:col-span-2" : ""}
            >
              <ProjectTile
                project={p}
                index={i}
                size={i % 3 === 0 ? "lg" : "md"}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </main>
  );
}

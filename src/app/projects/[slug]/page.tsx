import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteUrl } from "@/config/siteConfig";
import { hasFirebaseAdminCredentials } from "@/handlers/firebase/services/firebaseAdmin";
import { getProfessionalData } from "@/lib/content/getProfessionalData";
import { getProjectSlug } from "@/lib/projects";
import ProjectDetailClient from "./ProjectDetailClient";

export async function generateStaticParams() {
  if (!hasFirebaseAdminCredentials()) return [];
  const professional = await getProfessionalData();
  return professional.projects.map((p) => ({
    slug: getProjectSlug(p.name),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const professional = await getProfessionalData();
  const project = professional.projects.find(
    (p) => getProjectSlug(p.name) === slug,
  );
  if (!project) return { title: "Project not found" };
  const title = `${project.name} — Production System Case Study`;
  return {
    title,
    description: project.description,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      title,
      description: project.description,
      url: `/projects/${slug}`,
      type: "article",
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const professional = await getProfessionalData();
  const index = professional.projects.findIndex(
    (p) => getProjectSlug(p.name) === slug,
  );
  if (index === -1) notFound();

  const project = professional.projects[index];
  const prevProject = index > 0 ? professional.projects[index - 1] : null;
  const nextProject =
    index < professional.projects.length - 1
      ? professional.projects[index + 1]
      : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description: project.description,
    url: `${siteUrl}/projects/${slug}`,
    author: {
      "@type": "Person",
      name: professional.profile.name || "Aman Akhter",
      url: siteUrl,
    },
    keywords: project.stack.join(", "),
  };

  return (
    <>
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      <ProjectDetailClient
        project={project}
        index={index}
        prevProject={prevProject}
        nextProject={nextProject}
      />
    </>
  );
}

import "server-only";
import { contactSettingsRepo } from "@/handlers/firebase/repo/contactSettingsRepo";
import { educationRepo } from "@/handlers/firebase/repo/educationRepo";
import { experienceRepo } from "@/handlers/firebase/repo/experienceRepo";
import { professionalAboutRepo } from "@/handlers/firebase/repo/professionalAboutRepo";
import { professionalProfileRepo } from "@/handlers/firebase/repo/professionalProfileRepo";
import { projectsRepo } from "@/handlers/firebase/repo/projectsRepo";
import { siteConfigRepo } from "@/handlers/firebase/repo/siteConfigRepo";
import { skillsRepo } from "@/handlers/firebase/repo/skillsRepo";
import { hasFirebaseAdminCredentials } from "@/handlers/firebase/services/firebaseAdmin";
import type { ProfessionalData } from "./types";

const EMPTY_PROFESSIONAL_DATA: ProfessionalData = {
  profile: {
    name: "",
    primaryRole: "",
    headline: "",
    alternatePositioning: "",
    shortIntro: "",
    primarySpecialization: [],
    primaryEcosystem: [],
  },
  about: { summary: "", strengths: [], growthAreas: {} },
  experience: [],
  projects: [],
  skills: { primary: [], secondary: [], emerging: [] },
  education: [],
  contact: {},
};

export async function getProfessionalData(): Promise<ProfessionalData> {
  if (!hasFirebaseAdminCredentials()) {
    return EMPTY_PROFESSIONAL_DATA;
  }

  const [
    profile,
    about,
    experience,
    projects,
    skills,
    education,
    contact,
    meta,
  ] = await Promise.all([
    professionalProfileRepo.get(),
    professionalAboutRepo.get(),
    experienceRepo.list(),
    projectsRepo.list(),
    skillsRepo.list(),
    educationRepo.list(),
    contactSettingsRepo.get(),
    siteConfigRepo.getMeta(),
  ]);

  return {
    profile: {
      name: profile?.name ?? "",
      primaryRole: profile?.headline ?? "",
      headline: profile?.headline ?? "",
      alternatePositioning: profile?.positioning ?? "",
      shortIntro: profile?.shortIntro ?? "",
      primarySpecialization: profile?.primarySpecialization ?? [],
      primaryEcosystem: profile?.ecosystem ?? [],
    },
    about: {
      summary: about?.summary ?? "",
      strengths: about?.strengths ?? [],
      growthAreas: about?.growthAreas ?? {},
    },
    experience: experience
      .filter((e) => e.published)
      .map((e) => ({
        company: e.company,
        role: e.role,
        summary: e.summary,
        responsibilities: e.responsibilities,
        period: e.period,
      })),
    projects: projects
      .filter((p) => p.published)
      .map((p) => ({
        name: p.name,
        categories: p.categories,
        description: p.description,
        engineeringScope: p.engineeringScope,
        stack: p.stack,
        links: {
          repo: p.links?.repo || undefined,
          live: p.links?.live || undefined,
        },
        media: (p.media ?? []).filter(Boolean),
        featured: p.featured,
      })),
    skills: {
      primary: skills
        .filter((s) => s.published && s.tier === "primary")
        .map((s) => s.name),
      secondary: skills
        .filter((s) => s.published && s.tier === "secondary")
        .map((s) => s.name),
      emerging: skills
        .filter((s) => s.published && s.tier === "emerging")
        .map((s) => s.name),
    },
    education: education
      .filter((e) => e.published)
      .map((e) => ({
        institution: e.institution,
        degree: e.degree,
        period: e.period.end
          ? `${e.period.start} — ${e.period.end}`
          : `${e.period.start} — Present`,
      })),
    contact: {
      portfolioUrl: contact?.portfolioUrl || meta?.social?.portfolioUrl || "",
      githubUrl: contact?.github || meta?.social?.github || "",
      linkedinUrl: contact?.linkedin || meta?.social?.linkedin || "",
      email: contact?.email || meta?.social?.email || "",
    },
  };
}

import type { Orderable, Publishable } from "./common";

export type ProfessionalProfile = {
  name: string;
  headline: string;
  positioning: string;
  shortIntro: string;
  primarySpecialization: string[];
  ecosystem: string[];
};

export type ProfessionalAbout = {
  summary: string;
  strengths: string[];
  growthAreas: Record<string, string[]>;
};

export type Experience = Orderable &
  Publishable & {
    id: string;
    company: string;
    role: string;
    summary: string;
    period: {
      start: string | null;
      end: string | null;
    };
    responsibilities: string[];
    stack: string[];
  };

export type Project = Orderable &
  Publishable & {
    id: string;
    name: string;
    categories: string[];
    description: string;
    engineeringScope: string[];
    stack: string[];
    links: {
      repo: string;
      live: string;
    };
    media: string[];
    featured: boolean;
  };

export type SkillTier = "primary" | "secondary" | "emerging";

export type Skill = Orderable &
  Publishable & {
    id: string;
    name: string;
    tier: SkillTier;
  };

export type Education = Orderable &
  Publishable & {
    id: string;
    institution: string;
    degree: string;
    field: string;
    period: {
      start: string;
      end: string | null;
    };
    details: string[];
  };

export type ContactSettings = {
  email: string;
  github: string;
  linkedin: string;
  portfolioUrl: string;
  resendToAddress: string;
  needsReview: boolean;
};

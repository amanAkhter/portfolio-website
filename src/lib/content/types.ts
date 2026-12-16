export type Music = {
  title: string;
  artist?: string;
  section: "personal" | "professional";
  favorite?: boolean;
  note?: string;
  links?: Record<string, string>;
  audio?: {
    url: string;
    fileName: string;
    contentType: string;
    sizeBytes: number;
  };
};

export type ProfessionalData = {
  profile: {
    name: string;
    primaryRole: string;
    headline: string;
    alternatePositioning: string;
    shortIntro: string;
    primarySpecialization: string[];
    primaryEcosystem: string[];
  };
  about: {
    summary: string;
    strengths: string[];
    growthAreas: Record<string, string[]>;
  };
  experience: Array<{
    company: string;
    role: string;
    summary: string;
    responsibilities: string[];
    period?: { start: string | null; end: string | null; note?: string };
  }>;
  projects: Array<{
    name: string;
    categories: string[];
    description: string;
    engineeringScope: string[];
    stack: string[];
    links?: {
      repo?: string;
      live?: string;
    };
    media?: string[];
    featured?: boolean;
  }>;
  skills: { primary: string[]; secondary: string[]; emerging: string[] };
  education: Array<{ institution?: string; degree?: string; period?: string }>;
  contact: {
    portfolioUrl?: string;
    githubUrl?: string;
    linkedinUrl?: string;
    email?: string;
    note?: string;
  };
};

export type PersonalData = {
  profile: { oneLiners: string[] };
  mindset: Array<{ label: string; body: string }>;
  funFacts: Array<{ category: string; value: string; note?: string }>;
  fictionalInfluences: Array<{
    name: string;
    note?: string;
    portraitMedia?: string;
  }>;
  beyondCode: Array<{ topic: string; body: string }>;
  books: Array<{
    title?: string;
    author?: string;
    favorite?: boolean;
    rating?: number | null;
    notes?: string;
    coverMedia?: string;
  }>;
  movies: Array<{
    title?: string;
    year?: string;
    favorite?: boolean;
    notes?: string;
    posterMedia?: string;
  }>;
  music: Music[];
};

/** Outbound profile links referenced in the source material. */
export const externalLinks = {
  wizardingWorld:
    "https://www.harrypotter.com/profile/1d87a5ac-4105-49a6-bdc9-4a89324b88b9",
  sixteenPersonalities:
    "https://www.16personalities.com/profiles/5339ebbc6561a",
};

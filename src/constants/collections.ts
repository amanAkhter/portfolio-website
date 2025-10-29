// single source of truth for Firestore collection/doc names
// nothing outside this file should retype these as string literals

export const COLLECTIONS = {
  admins: "admins",
  sections: "sections",
  siteConfig: "siteConfig",
  professionalProfile: "professional_profile",
  professionalAbout: "professional_about",
  experience: "experience",
  projects: "projects",
  skills: "skills",
  education: "education",
  contactSettings: "contact_settings",
  personalProfile: "personal_profile",
  mindset: "mindset",
  funFacts: "fun_facts",
  fictionalInfluences: "fictional_influences",
  beyondCode: "beyond_code",
  books: "books",
  music: "music",
  movies: "movies",
  media: "media",
  contactMessages: "contact_messages",
  resumeRequests: "resume_requests",
} as const;

export const ADMIN_SUBCOLLECTIONS = {
  sessions: "sessions",
} as const;

// fixed doc IDs inside singleton collections
export const SITE_CONFIG_DOCS = {
  hero: "hero",
  meta: "meta",
  oneLiners: "oneLiners",
  modeSwitch: "modeSwitch",
  resume: "resume",
} as const;

export const SINGLETON_DOC_ID = "main";

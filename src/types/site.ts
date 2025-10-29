export type SiteConfigHero = {
  professionalPortrait: string;
  personalPortrait: string;
  professionalAlt: string;
  personalAlt: string;
  taglines: string[];
};

export type SiteConfigMeta = {
  siteTitle: string;
  description: string;
  social: {
    github: string;
    linkedin: string;
    email: string;
    portfolioUrl: string;
  };
  needsReview: boolean;
};

export type SiteConfigOneLiners = {
  items: string[];
};

export type SiteConfigModeSwitch = {
  professionalLabel: string;
  personalLabel: string;
};

export type SiteConfigResume = {
  fileUrl: string;
  fileName: string;
  updatedAt: string;
  isPublic: boolean;
};

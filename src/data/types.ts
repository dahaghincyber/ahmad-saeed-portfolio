export type Lang = "en" | "ar" | "fa";

export type Localized = {
  en: string;
  ar: string;
  fa?: string;
};

export type Category = "reality" | "drama" | "documentary";

export type Project = {
  slug: string;
  order: number;
  featuredOnHome?: boolean;
  hidden?: boolean;
  custom?: boolean;
  updatedAt?: string | null;
  category: Category;
  collection: "formats" | "international";
  title: Localized;
  subtitle: Localized;
  tagline: Localized;
  logline: Localized;
  description: Localized[];
  year: string;
  role: Localized;
  episodes: Localized;
  duration: Localized;
  format: Localized;
  broadcast: Localized;
  trailerUrl?: string;
  mechanics: {
    label: Localized;
    text: Localized;
  }[];
  impact: {
    value: Localized;
    label: Localized;
  }[];
  festivals: Localized[];
  stills: Localized[];
};

export type FilmographyEntry = {
  id?: string;
  year: string;
  title: Localized;
  category: Category;
  role: Localized;
  format: Localized;
  episodes: Localized;
  notes: Localized;
  projectSlug?: string;
};

export type MediaSet = {
  cover: string;
  stills: string[];
};

export type FestivalRecognition = {
  name: string;
  place: Localized;
  year: string;
};

export type MetricItem = {
  value: Localized;
  label: Localized;
};

export type SiteSettingsContent = {
  email: string;
  url: string;
  name: Localized;
  role: Localized;
  years: string;
  enablePersian: boolean;
  trailerNote: Localized;
};

export type PortraitPhoto = {
  src: string;
  width?: number;
  height?: number;
  alt?: Localized;
};

export type SeoSettingsContent = {
  googleVerification: string;
  bingVerification: string;
  indexPersian?: boolean;
  ogTitle: string;
  ogDescription: string;
  ogImage: string | null;
  ogImageAlt: string;
  ogImageWidth?: number;
  ogImageHeight?: number;
  ogImageType?: "image/jpeg" | "image/png";
  ogImageUpdatedAt?: string | null;
};

export type AboutContent = {
  eyebrow: Localized;
  title: Localized;
  portrait?: PortraitPhoto | null;
  bio: Localized[];
  philosophy: Localized;
  metrics: MetricItem[];
  festivalsTitle: Localized;
  festivals: FestivalRecognition[];
  contactTitle: Localized;
  contactBody: Localized;
  inquiryLabel: Localized;
  inquiryTypes: Localized[];
  emailLabel: Localized;
  response: Localized;
};

export type ContentBundle = {
  site: SiteSettingsContent;
  about: AboutContent;
  seo: SeoSettingsContent;
  projects: Project[];
  filmography: FilmographyEntry[];
};

export type ContentOverrides = {
  site?: Partial<SiteSettingsContent>;
  about?: Partial<AboutContent>;
  seo?: Partial<SeoSettingsContent>;
  projects?: Record<string, Partial<Project>>;
  hiddenProjects?: string[];
  filmography?: FilmographyEntry[];
  updatedAt?: string | null;
};

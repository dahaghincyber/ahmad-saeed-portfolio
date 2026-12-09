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
  year: string;
  title: Localized;
  category: Category;
  role: Localized;
  format: Localized;
  episodes: Localized;
  notes: Localized;
};

export type MediaSet = {
  cover: string;
  stills: string[];
};

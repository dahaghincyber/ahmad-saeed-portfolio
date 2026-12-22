import type { Category, Localized } from "./types";

export const categoryLabels: Record<Category, Localized> = {
  reality: { en: "Reality", ar: "واقع", fa: "واقع‌نما" },
  drama: { en: "Drama", ar: "دراما", fa: "سریال" },
  documentary: { en: "Documentary", ar: "وثائقي", fa: "مستند" },
};

export const categoryLongLabels: Record<Category, Localized> = {
  reality: { en: "Reality Format", ar: "فورمات واقعي", fa: "برنامه واقع‌نما" },
  drama: { en: "Scripted Drama", ar: "دراما مكتوبة", fa: "سریال داستانی" },
  documentary: { en: "Documentary", ar: "فيلم وثائقي", fa: "مستند" },
};

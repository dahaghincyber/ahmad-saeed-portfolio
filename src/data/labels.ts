import type { Category, Localized } from "./types";

export const categoryLabels: Record<Category, Localized> = {
  reality: { en: "Reality", ar: "واقع" },
  drama: { en: "Drama", ar: "دراما" },
  documentary: { en: "Documentary", ar: "وثائقي" },
};

export const categoryLongLabels: Record<Category, Localized> = {
  reality: { en: "Reality Format", ar: "فورمات واقعي" },
  drama: { en: "Scripted Drama", ar: "دراما مكتوبة" },
  documentary: { en: "Documentary", ar: "فيلم وثائقي" },
};

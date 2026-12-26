import type { Metadata } from "next";
import HomeFilmstrip from "@/components/HomeFilmstrip";
import { hreflangAlternates, localizePath } from "@/lib/locale";
import { resolveAllCovers } from "@/lib/media";

export const metadata: Metadata = {
  alternates: {
    canonical: localizePath("en", "/"),
    languages: hreflangAlternates("/"),
  },
};

export default function HomePage() {
  return <HomeFilmstrip covers={resolveAllCovers()} />;
}

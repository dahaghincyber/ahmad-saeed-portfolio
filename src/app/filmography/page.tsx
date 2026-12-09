import type { Metadata } from "next";
import FilmographyPage from "@/components/FilmographyPage";

export const metadata: Metadata = {
  title: "Filmography",
  description:
    "A curated record of reality formats, scripted drama and documentaries produced by Ahmad Saeed between 2014 and 2025.",
};

export default function FilmographyRoute() {
  return <FilmographyPage />;
}

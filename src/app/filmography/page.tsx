import type { Metadata } from "next";
import FilmographyPage from "@/components/FilmographyPage";

const description =
  "A curated record of reality formats, scripted drama and documentaries produced by Ahmad Saeed between 2014 and 2025.";

export const metadata: Metadata = {
  title: "Filmography",
  description,
  alternates: {
    canonical: "/filmography/",
  },
  openGraph: {
    type: "website",
    url: "/filmography/",
    title: "Filmography — Ahmad Saeed",
    description,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Ahmad Saeed — Filmography",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Filmography — Ahmad Saeed",
    description,
    images: ["/og.png"],
  },
};

export default function FilmographyRoute() {
  return <FilmographyPage />;
}

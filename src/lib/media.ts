import fs from "node:fs";
import path from "node:path";
import { projects } from "@/data/projects";
import type { MediaSet } from "@/data/types";

const publicDir = path.join(process.cwd(), "public");
const coverCandidates = [
  "cover.jpg",
  "cover.jpeg",
  "cover.png",
  "cover.webp",
  "cover.avif",
  "cover.svg",
];
const stillExtensions = ["jpg", "jpeg", "png", "webp", "avif", "svg"];

function exists(publicUrl: string) {
  const relative = publicUrl.replace(/^\/+/, "");
  return fs.existsSync(path.join(publicDir, relative));
}

function firstExisting(dirUrl: string, candidates: string[], fallback: string) {
  for (const candidate of candidates) {
    const url = `${dirUrl}/${candidate}`;
    if (exists(url)) return url;
  }
  return fallback;
}

export function resolveCover(slug: string) {
  const dirUrl = `/images/projects/${slug}`;
  return firstExisting(dirUrl, coverCandidates, `${dirUrl}/cover.svg`);
}

export function resolveGallery(slug: string, count = 5) {
  const dirUrl = `/images/projects/${slug}`;
  const stills: string[] = [];

  for (let index = 1; index <= count; index += 1) {
    const base = `still-${String(index).padStart(2, "0")}`;
    const candidates = stillExtensions.map((extension) => `${base}.${extension}`);
    stills.push(firstExisting(dirUrl, candidates, `${dirUrl}/${base}.svg`));
  }

  return stills;
}

export function resolveProjectMedia(slug: string): MediaSet {
  return {
    cover: resolveCover(slug),
    stills: resolveGallery(slug),
  };
}

export function resolveAllCovers() {
  return projects.map((project) => resolveCover(project.slug));
}

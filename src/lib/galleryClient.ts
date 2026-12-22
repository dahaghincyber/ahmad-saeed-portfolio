"use client";

import { useEffect, useState } from "react";
import type { Localized, MediaSet } from "@/data/types";

export type LiveGalleryEntry = {
  cover: string;
  stills: string[];
  captions?: Localized[];
  updatedAt?: string | null;
};

export type LiveGalleryMap = Record<string, LiveGalleryEntry>;

let cachedMap: LiveGalleryMap | null = null;
let inflight: Promise<LiveGalleryMap | null> | null = null;

async function fetchGalleryMap(): Promise<LiveGalleryMap | null> {
  if (cachedMap) return cachedMap;
  if (inflight) return inflight;
  inflight = fetch("/api/gallery", { cache: "no-store" })
    .then(async (res) => {
      if (!res.ok) return null;
      const json = (await res.json()) as { galleries?: LiveGalleryMap };
      if (json && json.galleries && typeof json.galleries === "object") {
        cachedMap = json.galleries;
        return cachedMap;
      }
      return null;
    })
    .catch(() => null)
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

export function invalidateGalleryCache() {
  cachedMap = null;
}

export function useLiveGalleryMap(): LiveGalleryMap | null {
  const [map, setMap] = useState<LiveGalleryMap | null>(cachedMap);

  useEffect(() => {
    let active = true;
    void fetchGalleryMap().then((data) => {
      if (active && data) setMap(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return map;
}

export function useLiveProjectMedia(
  slug: string,
  fallbackMedia: MediaSet,
  fallbackCaptions: Localized[],
): { media: MediaSet; captions: Localized[] } {
  const map = useLiveGalleryMap();
  const entry = map?.[slug];

  if (!entry || !entry.cover || !Array.isArray(entry.stills) || entry.stills.length === 0) {
    return { media: fallbackMedia, captions: fallbackCaptions };
  }

  return {
    media: {
      cover: entry.cover,
      stills: entry.stills,
    },
    captions:
      Array.isArray(entry.captions) && entry.captions.length === entry.stills.length
        ? entry.captions
        : entry.stills.map((_, i) => fallbackCaptions[i] || { en: "", ar: "", fa: "" }),
  };
}

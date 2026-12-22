import fs from "node:fs";
import path from "node:path";
import { isValidSlug } from "./gallery.mjs";
import { DATA_DIR, writeJsonAtomic } from "./store.mjs";

export const CONTENT_FILE = path.join(DATA_DIR, "content.json");
const GALLERY_FILE = path.join(DATA_DIR, "gallery.json");

const ALLOWED_CATEGORIES = new Set(["reality", "drama", "documentary"]);
const ALLOWED_COLLECTIONS = new Set(["formats", "international"]);
const ALLOWED_SECTIONS = new Set(["site", "about", "projects", "filmography", "all"]);

function cleanStr(value, maxLen = 4000) {
  return String(value ?? "").trim().slice(0, maxLen);
}

function cleanUrl(value, maxLen = 600) {
  const s = cleanStr(value, maxLen);
  if (!s) return "";
  if (s.startsWith("/") || /^https?:\/\//i.test(s)) return s;
  return "";
}

function cleanLocalized(value, maxLen = 4000) {
  if (!value || typeof value !== "object") return undefined;
  const out = {};
  if (typeof value.en === "string") out.en = value.en.slice(0, maxLen);
  if (typeof value.ar === "string") out.ar = value.ar.slice(0, maxLen);
  if (typeof value.fa === "string") out.fa = value.fa.slice(0, maxLen);
  return Object.keys(out).length ? out : undefined;
}

function cleanLocalizedFull(value, maxLen = 2000) {
  return {
    en: String(value?.en ?? "").slice(0, maxLen),
    ar: String(value?.ar ?? "").slice(0, maxLen),
    fa: String(value?.fa ?? "").slice(0, maxLen),
  };
}

export function readContentOverrides() {
  try {
    const raw = fs.readFileSync(CONTENT_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function sanitizeSitePatch(raw) {
  if (!raw || typeof raw !== "object") return undefined;
  const out = {};
  if (typeof raw.email === "string") out.email = cleanStr(raw.email, 180);
  if (typeof raw.url === "string") out.url = cleanUrl(raw.url, 300) || "https://ahmadsaeid.ir";
  if (typeof raw.years === "string") out.years = cleanStr(raw.years, 60);
  if (typeof raw.enablePersian === "boolean") out.enablePersian = raw.enablePersian;
  const name = cleanLocalized(raw.name, 120);
  if (name) out.name = name;
  const role = cleanLocalized(raw.role, 200);
  if (role) out.role = role;
  const trailerNote = cleanLocalized(raw.trailerNote, 1200);
  if (trailerNote) out.trailerNote = trailerNote;
  return out;
}

function sanitizeAboutPatch(raw) {
  if (!raw || typeof raw !== "object") return undefined;
  const out = {};
  for (const key of [
    "eyebrow",
    "title",
    "philosophy",
    "festivalsTitle",
    "contactTitle",
    "contactBody",
    "inquiryLabel",
    "emailLabel",
    "response",
  ]) {
    const loc = cleanLocalized(raw[key], 1000);
    if (loc) out[key] = loc;
  }
  if (Array.isArray(raw.bio)) {
    out.bio = raw.bio
      .slice(0, 12)
      .map((item) => cleanLocalizedFull(item, 2500))
      .filter((item) => item.en || item.ar || item.fa);
  }
  if (Array.isArray(raw.metrics)) {
    out.metrics = raw.metrics.slice(0, 8).map((item) => ({
      value: cleanLocalizedFull(item?.value, 60),
      label: cleanLocalizedFull(item?.label, 120),
    }));
  }
  if (Array.isArray(raw.festivals)) {
    out.festivals = raw.festivals.slice(0, 30).map((item) => ({
      name: cleanStr(item?.name, 160),
      place: cleanLocalizedFull(item?.place, 160),
      year: cleanStr(item?.year, 24),
    }));
  }
  if (Array.isArray(raw.inquiryTypes)) {
    out.inquiryTypes = raw.inquiryTypes
      .slice(0, 12)
      .map((item) => cleanLocalizedFull(item, 140))
      .filter((item) => item.en || item.ar || item.fa);
  }
  return out;
}

function sanitizeProjectPatch(raw) {
  if (!raw || typeof raw !== "object") return undefined;
  const out = {};
  if (typeof raw.year === "string") out.year = cleanStr(raw.year, 30);
  if (typeof raw.category === "string" && ALLOWED_CATEGORIES.has(raw.category)) {
    out.category = raw.category;
  }
  if (typeof raw.collection === "string" && ALLOWED_COLLECTIONS.has(raw.collection)) {
    out.collection = raw.collection;
  }
  if (typeof raw.trailerUrl === "string") {
    out.trailerUrl = cleanUrl(raw.trailerUrl, 600);
  }
  for (const key of [
    "title",
    "subtitle",
    "tagline",
    "logline",
    "role",
    "episodes",
    "duration",
    "format",
    "broadcast",
  ]) {
    const loc = cleanLocalized(raw[key], 1500);
    if (loc) out[key] = loc;
  }
  if (Array.isArray(raw.description)) {
    out.description = raw.description
      .slice(0, 10)
      .map((item) => cleanLocalizedFull(item, 2500))
      .filter((item) => item.en || item.ar || item.fa);
  }
  if (Array.isArray(raw.mechanics)) {
    out.mechanics = raw.mechanics.slice(0, 12).map((item) => ({
      label: cleanLocalizedFull(item?.label, 140),
      text: cleanLocalizedFull(item?.text, 1000),
    }));
  }
  if (Array.isArray(raw.impact)) {
    out.impact = raw.impact.slice(0, 8).map((item) => ({
      value: cleanLocalizedFull(item?.value, 100),
      label: cleanLocalizedFull(item?.label, 140),
    }));
  }
  if (Array.isArray(raw.festivals)) {
    out.festivals = raw.festivals
      .slice(0, 20)
      .map((item) => cleanLocalizedFull(item, 300))
      .filter((item) => item.en || item.ar || item.fa);
  }
  if (Array.isArray(raw.stills)) {
    out.stills = raw.stills.slice(0, 30).map((item) => cleanLocalizedFull(item, 240));
  }
  return out;
}

function sanitizeFilmographyList(raw) {
  if (!Array.isArray(raw)) return undefined;
  return raw.slice(0, 120).map((item, idx) => {
    const cat = ALLOWED_CATEGORIES.has(item?.category) ? item.category : "documentary";
    const entry = {
      id: cleanStr(item?.id, 80) || `entry-${idx + 1}-${Date.now()}`,
      year: cleanStr(item?.year, 24),
      category: cat,
      title: cleanLocalizedFull(item?.title, 200),
      role: cleanLocalizedFull(item?.role, 200),
      format: cleanLocalizedFull(item?.format, 200),
      episodes: cleanLocalizedFull(item?.episodes, 80),
      notes: cleanLocalizedFull(item?.notes, 400),
    };
    const slug = cleanStr(item?.projectSlug, 80);
    if (slug && isValidSlug(slug)) {
      entry.projectSlug = slug;
    }
    return entry;
  });
}

export function saveContentOverrides(payload) {
  if (!payload || typeof payload !== "object") {
    throw new Error("ساختار داده ارسالی معتبر نیست.");
  }
  const current = readContentOverrides();
  const next = {
    ...current,
  };

  if (payload.site !== undefined) {
    const cleanSite = sanitizeSitePatch(payload.site);
    if (cleanSite) {
      next.site = {
        ...(current.site || {}),
        ...cleanSite,
      };
    }
  }

  if (payload.about !== undefined) {
    const cleanAbout = sanitizeAboutPatch(payload.about);
    if (cleanAbout) {
      next.about = {
        ...(current.about || {}),
        ...cleanAbout,
      };
    }
  }

  if (payload.projects !== undefined && typeof payload.projects === "object") {
    const mergedProjects = { ...(current.projects || {}) };
    for (const [slug, patch] of Object.entries(payload.projects)) {
      if (!isValidSlug(slug)) continue;
      const cleanPatch = sanitizeProjectPatch(patch);
      if (cleanPatch) {
        mergedProjects[slug] = {
          ...(mergedProjects[slug] || {}),
          ...cleanPatch,
        };
      }
    }
    next.projects = mergedProjects;
  }

  if (payload.filmography !== undefined) {
    const cleanList = sanitizeFilmographyList(payload.filmography);
    if (cleanList) {
      next.filmography = cleanList;
    }
  }

  next.updatedAt = new Date().toISOString();
  writeJsonAtomic(CONTENT_FILE, next);
  return next;
}

export function resetContentSection({ section = "all", slug = "" } = {}) {
  if (!ALLOWED_SECTIONS.has(section)) {
    throw new Error("بخش انتخاب‌شده برای بازنشانی معتبر نیست.");
  }
  if (section === "all") {
    const empty = { updatedAt: new Date().toISOString() };
    writeJsonAtomic(CONTENT_FILE, empty);
    return empty;
  }
  const current = readContentOverrides();
  const next = { ...current };
  if (section === "projects" && slug) {
    if (!isValidSlug(slug)) {
      throw new Error("شناسه پروژه معتبر نیست.");
    }
    if (next.projects && typeof next.projects === "object") {
      const copy = { ...next.projects };
      delete copy[slug];
      next.projects = copy;
    }
  } else {
    delete next[section];
  }
  next.updatedAt = new Date().toISOString();
  writeJsonAtomic(CONTENT_FILE, next);
  return next;
}

function readGalleryRaw() {
  try {
    const parsed = JSON.parse(fs.readFileSync(GALLERY_FILE, "utf8"));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function exportFullBackup() {
  return {
    version: "6.0.0",
    exportedAt: new Date().toISOString(),
    content: readContentOverrides(),
    gallery: readGalleryRaw(),
  };
}

export function restoreFullBackup(snapshot) {
  if (!snapshot || typeof snapshot !== "object") {
    throw new Error("فایل پشتیبان معتبر نیست.");
  }
  let restoredContent = readContentOverrides();
  if (snapshot.content && typeof snapshot.content === "object") {
    const clean = {};
    if (snapshot.content.site) clean.site = sanitizeSitePatch(snapshot.content.site);
    if (snapshot.content.about) clean.about = sanitizeAboutPatch(snapshot.content.about);
    if (snapshot.content.projects && typeof snapshot.content.projects === "object") {
      clean.projects = {};
      for (const [slug, patch] of Object.entries(snapshot.content.projects)) {
        if (!isValidSlug(slug)) continue;
        const sanitized = sanitizeProjectPatch(patch);
        if (sanitized) clean.projects[slug] = sanitized;
      }
    }
    if (Array.isArray(snapshot.content.filmography)) {
      clean.filmography = sanitizeFilmographyList(snapshot.content.filmography);
    }
    clean.updatedAt = new Date().toISOString();
    writeJsonAtomic(CONTENT_FILE, clean);
    restoredContent = clean;
  }

  let restoredGallery = readGalleryRaw();
  if (snapshot.gallery && typeof snapshot.gallery === "object" && !Array.isArray(snapshot.gallery)) {
    const cleanGallery = {};
    for (const [slug, item] of Object.entries(snapshot.gallery)) {
      if (!isValidSlug(slug) || !item || typeof item !== "object") continue;
      const stills = Array.isArray(item.stills)
        ? item.stills
            .slice(0, 30)
            .filter((s) => s && typeof s.src === "string")
            .map((s) => ({
              src: String(s.src).slice(0, 400),
              caption:
                typeof s.caption === "string"
                  ? { en: s.caption.slice(0, 180), ar: "", fa: s.caption.slice(0, 180) }
                  : {
                      en: String(s.caption?.en ?? "").slice(0, 180),
                      ar: String(s.caption?.ar ?? "").slice(0, 180),
                      ...(s.caption?.fa ? { fa: String(s.caption.fa).slice(0, 180) } : {}),
                    },
            }))
        : [];
      cleanGallery[slug] = {
        cover: String(item.cover ?? "").slice(0, 400),
        stills,
        updatedAt: item.updatedAt || new Date().toISOString(),
      };
    }
    writeJsonAtomic(GALLERY_FILE, cleanGallery);
    restoredGallery = cleanGallery;
  }

  return {
    ok: true,
    restoredAt: new Date().toISOString(),
    content: restoredContent,
    galleryCount: Object.keys(restoredGallery).length,
  };
}

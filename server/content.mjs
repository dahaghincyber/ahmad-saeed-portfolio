import fs from "node:fs";
import path from "node:path";
import { getAllProjectsMeta, isBuiltinSlug, isValidSlug, isValidSlugSyntax } from "./gallery.mjs";
import { DATA_DIR, writeJsonAtomic } from "./store.mjs";

export const CONTENT_FILE = path.join(DATA_DIR, "content.json");
const GALLERY_FILE = path.join(DATA_DIR, "gallery.json");

const ALLOWED_CATEGORIES = new Set(["reality", "drama", "documentary"]);
const ALLOWED_COLLECTIONS = new Set(["formats", "international"]);
const ALLOWED_SECTIONS = new Set(["site", "about", "seo", "projects", "filmography", "all"]);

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

function extractVerificationToken(raw) {
  const s = cleanStr(raw, 400);
  if (!s) return "";
  const contentMatch = s.match(/content\s*=\s*["']([^"']+)["']/i);
  const token = contentMatch ? contentMatch[1] : s;
  return token.replace(/[^A-Za-z0-9._\-+=]/g, "").slice(0, 160);
}

function sanitizeSeoPatch(raw) {
  if (!raw || typeof raw !== "object") return undefined;
  const out = {};
  if (typeof raw.googleVerification === "string") {
    out.googleVerification = extractVerificationToken(raw.googleVerification);
  }
  if (typeof raw.bingVerification === "string") {
    out.bingVerification = extractVerificationToken(raw.bingVerification);
  }
  if (typeof raw.ogTitle === "string") out.ogTitle = cleanStr(raw.ogTitle, 180);
  if (typeof raw.ogDescription === "string") out.ogDescription = cleanStr(raw.ogDescription, 320);
  if (typeof raw.ogImageAlt === "string") out.ogImageAlt = cleanStr(raw.ogImageAlt, 200);
  if (raw.ogImage === null) {
    out.ogImage = null;
    out.ogImageWidth = undefined;
    out.ogImageHeight = undefined;
    out.ogImageType = undefined;
    out.ogImageUpdatedAt = null;
  } else if (typeof raw.ogImage === "string") {
    const clean = cleanUrl(raw.ogImage, 400);
    if (clean && !/\.svg(\?|$)/i.test(clean)) {
      out.ogImage = clean;
    } else if (!clean) {
      out.ogImage = null;
    }
  }
  if (typeof raw.ogImageWidth === "number" && Number.isFinite(raw.ogImageWidth) && raw.ogImageWidth > 0) {
    out.ogImageWidth = Math.round(raw.ogImageWidth);
  }
  if (typeof raw.ogImageHeight === "number" && Number.isFinite(raw.ogImageHeight) && raw.ogImageHeight > 0) {
    out.ogImageHeight = Math.round(raw.ogImageHeight);
  }
  if (raw.ogImageType === "image/jpeg" || raw.ogImageType === "image/png") {
    out.ogImageType = raw.ogImageType;
  }
  if (typeof raw.ogImageUpdatedAt === "string") {
    out.ogImageUpdatedAt = cleanStr(raw.ogImageUpdatedAt, 64);
  }
  if (typeof raw.indexPersian === "boolean") {
    out.indexPersian = raw.indexPersian;
  }
  return out;
}

function sanitizePortrait(raw) {
  if (raw === null) return null;
  if (!raw || typeof raw !== "object") return undefined;
  const src = cleanUrl(raw.src, 400);
  if (!src) return null;
  if (/\.svg(\?|$)/i.test(src)) return undefined;
  const out = { src };
  if (typeof raw.width === "number" && Number.isFinite(raw.width) && raw.width > 0) {
    out.width = Math.round(raw.width);
  }
  if (typeof raw.height === "number" && Number.isFinite(raw.height) && raw.height > 0) {
    out.height = Math.round(raw.height);
  }
  const alt = cleanLocalized(raw.alt, 200);
  if (alt) out.alt = alt;
  return out;
}

function sanitizeAboutPatch(raw) {
  if (!raw || typeof raw !== "object") return undefined;
  const out = {};
  if (raw.portrait !== undefined) {
    const cleanP = sanitizePortrait(raw.portrait);
    if (cleanP !== undefined) out.portrait = cleanP;
  }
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
  if (typeof raw.featuredOnHome === "boolean") {
    out.featuredOnHome = raw.featuredOnHome;
  }
  if (typeof raw.hidden === "boolean") {
    out.hidden = raw.hidden;
  }
  if (typeof raw.order === "number" && Number.isFinite(raw.order)) {
    out.order = Math.max(1, Math.min(999, Math.round(raw.order)));
  }
  if (typeof raw.custom === "boolean") {
    out.custom = raw.custom;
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
      .map((item) => cleanLocalizedFull(item, 2500));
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

  if (payload.seo !== undefined) {
    const cleanSeo = sanitizeSeoPatch(payload.seo);
    if (cleanSeo) {
      next.seo = {
        ...(current.seo || {}),
        ...cleanSeo,
      };
    }
  }

  if (payload.projects !== undefined && typeof payload.projects === "object") {
    const mergedProjects = { ...(current.projects || {}) };
    const nowIso = new Date().toISOString();
    for (const [slug, patch] of Object.entries(payload.projects)) {
      if (!isValidSlugSyntax(slug)) continue;
      if (!isBuiltinSlug(slug) && !mergedProjects[slug] && !patch?.custom) continue;
      const cleanPatch = sanitizeProjectPatch(patch);
      if (cleanPatch) {
        mergedProjects[slug] = {
          ...(mergedProjects[slug] || {}),
          ...cleanPatch,
          ...(isBuiltinSlug(slug) ? {} : { custom: true }),
          updatedAt: nowIso,
        };
      }
    }
    // Enforce safe guard: at least 1 visible featured project on Home
    const allMeta = getAllProjectsMeta();
    const effectiveSlugs = new Set(allMeta.map((m) => m.slug));
    for (const slug of Object.keys(mergedProjects)) effectiveSlugs.add(slug);
    let featuredCount = 0;
    for (const slug of effectiveSlugs) {
      const patch = mergedProjects[slug];
      const hidden = typeof patch?.hidden === "boolean" ? patch.hidden : false;
      const featured = typeof patch?.featuredOnHome === "boolean" ? patch.featuredOnHome : true;
      if (featured && !hidden) featuredCount += 1;
    }
    if (featuredCount < 1) {
      throw new Error("حداقل یک پروژه باید در صفحه اصلی نمایش داده شود.");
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

export function slugifyProjectSlug(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function createCustomProject(payload) {
  if (!payload || typeof payload !== "object") {
    throw new Error("اطلاعات پروژه معتبر نیست.");
  }
  const rawSlug = payload.slug || payload.title?.en || "";
  const slug = slugifyProjectSlug(rawSlug);
  if (!isValidSlugSyntax(slug)) {
    throw new Error("نامک (Slug) پروژه باید فقط شامل حروف کوچک انگلیسی، عدد و خط تیره باشد.");
  }
  const current = readContentOverrides();
  if (isBuiltinSlug(slug) || current.projects?.[slug]) {
    throw new Error("پروجه‌ای با این شناسه (Slug) از قبل وجود دارد.");
  }
  const allMeta = getAllProjectsMeta();
  const maxOrder = allMeta.reduce((max, m) => Math.max(max, m.order || 0), 0);
  const titleEn = cleanStr(payload.title?.en, 160) || slug;
  const titleAr = cleanStr(payload.title?.ar, 160) || titleEn;
  const titleFa = cleanStr(payload.title?.fa, 160) || titleEn;
  const clean = sanitizeProjectPatch({
    ...payload,
    title: { en: titleEn, ar: titleAr, fa: titleFa },
    subtitle: payload.subtitle || { en: titleEn, ar: titleAr, fa: titleFa },
    tagline: payload.tagline || { en: "", ar: "", fa: "" },
    logline: payload.logline || { en: "", ar: "", fa: "" },
    role: payload.role || { en: "Executive Producer", ar: "منتج تنفيذي", fa: "تهیه‌کننده" },
    episodes: payload.episodes || { en: "TBD", ar: "قريباً", fa: "در حال تولید" },
    duration: payload.duration || { en: "50 min", ar: "50 دقيقة", fa: "۵۰ دقیقه" },
    format: payload.format || { en: "Format", ar: "فورمات", fa: "فرمت" },
    broadcast: payload.broadcast || { en: "In development", ar: "قيد التطوير", fa: "در مرحله توسعه" },
    category: ALLOWED_CATEGORIES.has(payload.category) ? payload.category : "reality",
    collection: ALLOWED_COLLECTIONS.has(payload.collection) ? payload.collection : "formats",
    year: cleanStr(payload.year, 30) || String(new Date().getFullYear()),
    featuredOnHome: typeof payload.featuredOnHome === "boolean" ? payload.featuredOnHome : true,
    hidden: typeof payload.hidden === "boolean" ? payload.hidden : false,
    order: maxOrder + 1,
    custom: true,
    mechanics: Array.isArray(payload.mechanics) ? payload.mechanics : [],
    impact: Array.isArray(payload.impact) ? payload.impact : [],
    festivals: Array.isArray(payload.festivals) ? payload.festivals : [],
    stills: Array.isArray(payload.stills) ? payload.stills : [],
    description: Array.isArray(payload.description) ? payload.description : [],
  });

  const nowIso = new Date().toISOString();
  const next = {
    ...current,
    projects: {
      ...(current.projects || {}),
      [slug]: {
        ...clean,
        custom: true,
        updatedAt: nowIso,
      },
    },
    updatedAt: nowIso,
  };
  writeJsonAtomic(CONTENT_FILE, next);
  return { slug, project: next.projects[slug], content: next };
}

export function deleteCustomProject(slug) {
  const s = String(slug || "").trim();
  if (!isValidSlugSyntax(s) || isBuiltinSlug(s)) {
    throw new Error("فقط پروژه‌های اضافه‌شده توسط مدیر قابل حذف هستند.");
  }
  const current = readContentOverrides();
  if (!current.projects?.[s]) {
    throw new Error("پروژه یافت نشد.");
  }
  const nextProjects = { ...current.projects };
  delete nextProjects[s];

  // Enforce safe guard: at least 1 visible featured project must remain
  const allMeta = getAllProjectsMeta().filter((m) => m.slug !== s);
  const featuredCount = allMeta.filter((m) => {
    const patch = nextProjects[m.slug];
    const hidden = typeof patch?.hidden === "boolean" ? patch.hidden : false;
    const featured = typeof patch?.featuredOnHome === "boolean" ? patch.featuredOnHome : true;
    return featured && !hidden;
  }).length;
  if (featuredCount < 1) {
    throw new Error("حداقل یک پروژه باید در صفحه اصلی باقی بماند.");
  }

  const next = {
    ...current,
    projects: nextProjects,
    updatedAt: new Date().toISOString(),
  };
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

export function getPublicContentOverrides() {
  const raw = readContentOverrides();
  const hiddenSlugs = [];
  for (const [slug, patch] of Object.entries(raw.projects || {})) {
    if (patch && typeof patch === "object" && patch.hidden === true) {
      hiddenSlugs.push(slug);
    }
  }
  if (!hiddenSlugs.length) return raw;
  const hiddenSet = new Set(hiddenSlugs);
  const publicProjects = {};
  for (const [slug, patch] of Object.entries(raw.projects || {})) {
    if (!hiddenSet.has(slug)) publicProjects[slug] = patch;
  }
  const next = {
    ...raw,
    projects: publicProjects,
    hiddenProjects: hiddenSlugs,
  };
  if (Array.isArray(raw.filmography)) {
    next.filmography = raw.filmography.filter(
      (entry) => !entry?.projectSlug || !hiddenSet.has(entry.projectSlug),
    );
  }
  return next;
}

export function exportFullBackup() {
  return {
    version: "7.0.0",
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
    if (snapshot.content.seo) clean.seo = sanitizeSeoPatch(snapshot.content.seo);
    if (snapshot.content.projects && typeof snapshot.content.projects === "object") {
      clean.projects = {};
      for (const [slug, patch] of Object.entries(snapshot.content.projects)) {
        if (!isValidSlugSyntax(slug)) continue;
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
                  ? {
                      en: s.caption.slice(0, 180),
                      ar: s.caption.slice(0, 180),
                      fa: s.caption.slice(0, 180),
                    }
                  : {
                      en: String(s.caption?.en ?? "").slice(0, 180),
                      ar: String(s.caption?.ar ?? "").slice(0, 180),
                      fa: String(s.caption?.fa ?? "").slice(0, 180),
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

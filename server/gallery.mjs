import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DATA_DIR, UPLOADS_DIR, writeJsonAtomic } from "./store.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GALLERY_FILE = path.join(DATA_DIR, "gallery.json");
const META_FILE = path.join(__dirname, "data", "projects-meta.json");
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".svg"]);
const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
const SLUG_RE = /^[a-z0-9-]+$/;
const RESERVED_SLUGS = new Set(["_template", "site", "admin", "api", "new"]);
const PLACEHOLDER_COVER = "/images/placeholder-cover.svg";
const CONTENT_FILE = path.join(DATA_DIR, "content.json");

const MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/svg+xml": ".svg",
};

const EXT_PRIORITY = [".jpg", ".jpeg", ".png", ".webp", ".avif", ".svg"];

let projectsMeta = [];
try {
  projectsMeta = JSON.parse(fs.readFileSync(META_FILE, "utf8"));
} catch {
  projectsMeta = [];
}

const projectsMetaMap = new Map(projectsMeta.map((p) => [p.slug, p]));

function readContentProjectsRaw() {
  try {
    const parsed = JSON.parse(fs.readFileSync(CONTENT_FILE, "utf8"));
    return parsed?.projects && typeof parsed.projects === "object" && !Array.isArray(parsed.projects)
      ? parsed.projects
      : {};
  } catch {
    return {};
  }
}

export function isValidSlugSyntax(slug) {
  const s = String(slug || "");
  return s.length >= 2 && s.length <= 64 && SLUG_RE.test(s) && !s.startsWith("-") && !s.endsWith("-") && !RESERVED_SLUGS.has(s);
}

export function isBuiltinSlug(slug) {
  return projectsMetaMap.has(String(slug || ""));
}

export function isValidSlug(slug) {
  const s = String(slug || "");
  if (!isValidSlugSyntax(s)) return false;
  if (projectsMetaMap.has(s)) return true;
  const overrides = readContentProjectsRaw();
  return Boolean(overrides[s] && typeof overrides[s] === "object");
}

function pickLocalized(baseValue, overrideValue, fallback = "") {
  if (overrideValue !== undefined && overrideValue !== null) return overrideValue;
  if (baseValue !== undefined && baseValue !== null) return baseValue;
  return fallback;
}

export function getAllProjectsMeta() {
  const overrides = readContentProjectsRaw();
  const list = projectsMeta.map((meta) => {
    const patch = overrides[meta.slug];
    return {
      ...meta,
      order: typeof patch?.order === "number" && Number.isFinite(patch.order) ? patch.order : meta.order,
      featuredOnHome: typeof patch?.featuredOnHome === "boolean" ? patch.featuredOnHome : true,
      hidden: typeof patch?.hidden === "boolean" ? patch.hidden : false,
      title: {
        en: pickLocalized(meta.title?.en, patch?.title?.en, ""),
        ar: pickLocalized(meta.title?.ar, patch?.title?.ar, ""),
        fa: pickLocalized(meta.title?.fa, patch?.title?.fa, ""),
      },
      logline: {
        en: pickLocalized(meta.logline?.en, patch?.logline?.en, ""),
        ar: pickLocalized(meta.logline?.ar, patch?.logline?.ar, ""),
        fa: pickLocalized(meta.logline?.fa, patch?.logline?.fa, ""),
      },
      updatedAt: patch?.updatedAt || null,
      custom: false,
    };
  });

  let nextOrder = list.reduce((max, item) => Math.max(max, item.order || 0), 0) + 1;
  for (const [slug, patch] of Object.entries(overrides)) {
    if (!isValidSlugSyntax(slug) || projectsMetaMap.has(slug)) continue;
    if (!patch || typeof patch !== "object") continue;
    list.push({
      slug,
      order: typeof patch.order === "number" && Number.isFinite(patch.order) ? patch.order : nextOrder++,
      featuredOnHome: typeof patch.featuredOnHome === "boolean" ? patch.featuredOnHome : true,
      hidden: typeof patch.hidden === "boolean" ? patch.hidden : false,
      title: {
        en: pickLocalized(slug, patch.title?.en, slug),
        ar: pickLocalized(slug, patch.title?.ar, slug),
        fa: pickLocalized(slug, patch.title?.fa, ""),
      },
      logline: {
        en: pickLocalized("", patch.logline?.en, ""),
        ar: pickLocalized("", patch.logline?.ar, ""),
        fa: pickLocalized("", patch.logline?.fa, ""),
      },
      stills: Array.isArray(patch.stills) ? patch.stills : [],
      updatedAt: patch.updatedAt || null,
      custom: true,
    });
  }

  return list.sort((a, b) => a.order - b.order);
}

function getStaticRoot() {
  const outRoot = path.resolve(process.env.STATIC_DIR || path.join(process.cwd(), "out"));
  if (fs.existsSync(path.join(outRoot, "images", "projects"))) return outRoot;
  const pubRoot = path.resolve(path.join(process.cwd(), "public"));
  return pubRoot;
}

function readGalleryConfig() {
  try {
    const parsed = JSON.parse(fs.readFileSync(GALLERY_FILE, "utf8"));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function listBuiltinAssets(slug) {
  const dir = path.join(getStaticRoot(), "images", "projects", slug);
  if (!fs.existsSync(dir)) return [];
  let files = [];
  try {
    files = fs.readdirSync(dir);
  } catch {
    return [];
  }
  const byBase = new Map();
  for (const name of files) {
    const ext = path.extname(name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) continue;
    const base = path.basename(name, ext);
    const current = byBase.get(base);
    if (!current || EXT_PRIORITY.indexOf(ext) < EXT_PRIORITY.indexOf(current.ext)) {
      byBase.set(base, { name, ext, base });
    }
  }
  return [...byBase.values()]
    .sort((a, b) => {
      if (a.base === "cover") return -1;
      if (b.base === "cover") return 1;
      return a.base.localeCompare(b.base);
    })
    .map((item) => ({
      src: `/images/projects/${slug}/${item.name}`,
      filename: item.name,
      origin: "builtin",
      isCoverDefault: item.base === "cover",
    }));
}

function listUploadedAssets(slug) {
  const dir = path.join(UPLOADS_DIR, slug);
  if (!fs.existsSync(dir)) return [];
  try {
    return fs
      .readdirSync(dir)
      .filter((name) => ALLOWED_EXTENSIONS.has(path.extname(name).toLowerCase()))
      .sort()
      .map((name) => ({
        src: `/uploads/${slug}/${name}`,
        filename: name,
        origin: "upload",
        isCoverDefault: false,
      }));
  } catch {
    return [];
  }
}

export function getAllAvailableAssets(slug) {
  const builtins = listBuiltinAssets(slug);
  const uploads = listUploadedAssets(slug);
  const combined = [...builtins, ...uploads];
  if (combined.length === 0) {
    return [
      {
        src: PLACEHOLDER_COVER,
        filename: "placeholder-cover.svg",
        origin: "builtin",
        isCoverDefault: true,
      },
    ];
  }
  return combined;
}

function defaultCaptionsFor() {
  return [];
}

function resolveSlugGallery(slug, configMap, metaOverride = null) {
  const meta = metaOverride || projectsMetaMap.get(slug) || { slug, order: 99, title: { en: slug, ar: slug }, stills: [], featuredOnHome: true, custom: true };
  const assets = getAllAvailableAssets(slug);
  const validSrcs = new Set(assets.map((a) => a.src));
  const saved = configMap[slug] && typeof configMap[slug] === "object" ? configMap[slug] : null;
  const defaultCaptions = defaultCaptionsFor(slug);

  const defaultCover =
    assets.find((a) => a.isCoverDefault)?.src ||
    assets[0]?.src ||
    PLACEHOLDER_COVER;

  const defaultStills = assets
    .filter((a) => !a.isCoverDefault && a.origin === "builtin")
    .map((a, idx) => ({
      src: a.src,
      caption: defaultCaptions[idx] || { en: "", ar: "", fa: "" },
    }));

  const fallbackStills =
    defaultStills.length > 0
      ? defaultStills
      : assets
          .filter((a) => a.src !== defaultCover)
          .slice(0, 6)
          .map((a) => ({ src: a.src, caption: { en: "", ar: "", fa: "" } }));

  const effectiveDefaults =
    fallbackStills.length > 0
      ? fallbackStills
      : [{ src: defaultCover, caption: { en: "", ar: "", fa: "" } }];

  if (!saved) {
    return {
      slug,
      order: meta.order,
      featuredOnHome: meta.featuredOnHome !== false,
      hidden: meta.hidden === true,
      custom: Boolean(meta.custom),
      title: meta.title,
      cover: defaultCover,
      stills: effectiveDefaults,
      assets,
      updatedAt: null,
    };
  }

  const cover = saved.cover && validSrcs.has(saved.cover) ? saved.cover : defaultCover;
  const stills = Array.isArray(saved.stills)
    ? saved.stills
        .filter((item) => item && typeof item.src === "string" && validSrcs.has(item.src))
        .map((item, idx) => {
          if (typeof item.caption === "string") {
            const text = item.caption.slice(0, 180);
            return {
              src: item.src,
              caption: { en: text, ar: text, fa: text },
            };
          }
          return {
            src: item.src,
            caption: {
              en: String(item.caption?.en ?? defaultCaptions[idx]?.en ?? "").slice(0, 180),
              ar: String(item.caption?.ar ?? defaultCaptions[idx]?.ar ?? "").slice(0, 180),
              fa: String(item.caption?.fa ?? defaultCaptions[idx]?.fa ?? "").slice(0, 180),
            },
          };
        })
    : effectiveDefaults;

  return {
    slug,
    order: meta.order,
    featuredOnHome: meta.featuredOnHome !== false,
    hidden: meta.hidden === true,
    custom: Boolean(meta.custom),
    title: meta.title,
    cover,
    stills: stills.length ? stills : effectiveDefaults,
    assets,
    updatedAt: saved.updatedAt || null,
  };
}

export function getPublicGalleryMap() {
  const configMap = readGalleryConfig();
  const result = {};
  for (const meta of getAllProjectsMeta()) {
    if (meta.hidden === true) continue;
    const resolved = resolveSlugGallery(meta.slug, configMap, meta);
    result[meta.slug] = {
      cover: resolved.cover,
      stills: resolved.stills.map((s) => s.src),
      captions: resolved.stills.map((s) => s.caption),
      updatedAt: resolved.updatedAt,
    };
  }
  return result;
}

export function getPublicGalleryForSlug(slug) {
  if (!isValidSlug(slug)) return null;
  const configMap = readGalleryConfig();
  const meta = getAllProjectsMeta().find((m) => m.slug === slug) || null;
  if (meta?.hidden === true) return null;
  const resolved = resolveSlugGallery(slug, configMap, meta);
  return {
    cover: resolved.cover,
    stills: resolved.stills.map((s) => s.src),
    captions: resolved.stills.map((s) => s.caption),
    updatedAt: resolved.updatedAt,
  };
}

export function isProjectHidden(slug) {
  const meta = getAllProjectsMeta().find((m) => m.slug === slug);
  return Boolean(meta && meta.hidden === true);
}

export function getAdminGalleryList() {
  const configMap = readGalleryConfig();
  return getAllProjectsMeta().map((meta) => resolveSlugGallery(meta.slug, configMap, meta));
}

export function saveProjectGallery(slug, payload) {
  if (!isValidSlug(slug)) {
    throw new Error("پروژه یافت نشد.");
  }
  const assets = getAllAvailableAssets(slug);
  const validSrcs = new Set(assets.map((a) => a.src));
  const cover = String(payload?.cover || "").trim();
  if (!cover || !validSrcs.has(cover)) {
    throw new Error("تصویر کاور انتخاب‌شده معتبر نیست.");
  }
  if (!Array.isArray(payload?.stills)) {
    throw new Error("فهرست تصاویر گالری معتبر نیست.");
  }
  const cleanedStills = [];
  for (const item of payload.stills.slice(0, 30)) {
    const src = typeof item === "string" ? item : String(item?.src || "").trim();
    if (!src || !validSrcs.has(src)) continue;
    const caption = {
      en: String(item?.caption?.en ?? "").slice(0, 180),
      ar: String(item?.caption?.ar ?? "").slice(0, 180),
      fa: String(item?.caption?.fa ?? "").slice(0, 180),
    };
    cleanedStills.push({ src, caption });
  }
  if (cleanedStills.length === 0) {
    throw new Error("حداقل یک تصویر باید در گالری پروژه فعال باشد.");
  }
  const configMap = readGalleryConfig();
  configMap[slug] = {
    cover,
    stills: cleanedStills,
    updatedAt: new Date().toISOString(),
  };
  writeJsonAtomic(GALLERY_FILE, configMap);
  return resolveSlugGallery(slug, configMap);
}

function sanitizeBaseName(name) {
  return String(name || "photo")
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36) || "photo";
}

function isSafeSvg(buffer) {
  const text = buffer.toString("utf8");
  if (!/<svg[\s>]/i.test(text)) return false;
  // Block executable scripts/handlers inside uploaded SVGs
  if (/<script[\s>]/i.test(text) || /on[a-z]+\s*=/i.test(text) || /javascript:/i.test(text)) {
    return false;
  }
  return true;
}

export function saveUploadedImage(slug, { filename, dataUrl }) {
  if (!isValidSlug(slug)) {
    throw new Error("پروژه یافت نشد.");
  }
  const match = String(dataUrl || "").match(/^data:([^;]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) {
    throw new Error("فرمت تصویر ارسالی نامعتبر است.");
  }
  const mime = match[1].toLowerCase();
  const base64 = match[2].replace(/\s+/g, "");
  const extFromMime = MIME_TO_EXT[mime];
  const extFromName = path.extname(String(filename || "")).toLowerCase();
  const ext = extFromMime || (ALLOWED_EXTENSIONS.has(extFromName) ? extFromName : "");
  if (!ext || !ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error("فقط فرمت‌های JPG، PNG، WebP، AVIF و SVG مجاز هستند.");
  }
  const buffer = Buffer.from(base64, "base64");
  if (!buffer.length || buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error("حجم تصویر باید کمتر از ۱۲ مگابایت باشد.");
  }
  if (ext === ".svg" && !isSafeSvg(buffer)) {
    throw new Error("فایل SVG نامعتبر یا ناامن است.");
  }
  const slugDir = path.join(UPLOADS_DIR, slug);
  fs.mkdirSync(slugDir, { recursive: true });
  const stamp = crypto.randomBytes(4).toString("hex");
  const finalName = `${sanitizeBaseName(filename)}-${stamp}${ext}`;
  const fullPath = path.join(slugDir, finalName);
  fs.writeFileSync(fullPath, buffer);
  return {
    src: `/uploads/${slug}/${finalName}`,
    filename: finalName,
    origin: "upload",
    isCoverDefault: false,
  };
}

export function deleteUploadedImage(slug, src) {
  if (!isValidSlug(slug)) {
    throw new Error("پروژه یافت نشد.");
  }
  const prefix = `/uploads/${slug}/`;
  const cleanSrc = String(src || "").trim();
  if (!cleanSrc.startsWith(prefix)) {
    throw new Error("فقط تصاویر آپلودشده قابل حذف هستند.");
  }
  const filename = path.basename(cleanSrc);
  if (filename !== cleanSrc.slice(prefix.length) || filename.includes("..")) {
    throw new Error("نام فایل نامعتبر است.");
  }
  const target = path.join(UPLOADS_DIR, slug, filename);
  if (fs.existsSync(target)) {
    fs.unlinkSync(target);
  }
  // Remove references from gallery config if present
  const configMap = readGalleryConfig();
  if (configMap[slug]) {
    const remaining = (configMap[slug].stills || []).filter((item) => item.src !== cleanSrc);
    configMap[slug].stills = remaining;
    if (configMap[slug].cover === cleanSrc) {
      configMap[slug].cover = remaining[0]?.src || "";
    }
    configMap[slug].updatedAt = new Date().toISOString();
    writeJsonAtomic(GALLERY_FILE, configMap);
  }
  return resolveSlugGallery(slug, readGalleryConfig());
}

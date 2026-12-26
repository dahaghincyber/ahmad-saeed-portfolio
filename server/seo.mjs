import { readContentOverrides } from "./content.mjs";
import { getAllProjectsMeta, getPublicGalleryForSlug } from "./gallery.mjs";
import { getLocalImageInfo } from "./media-utils.mjs";

const DEFAULT_ORIGIN = "https://ahmadsaeid.ir";
const DEFAULT_SITE_NAME = "Ahmad Saeed";
const DEFAULT_OG_DESC =
  "The bilingual portfolio of Ahmad Saeed, executive producer and format creator working across reality formats, scripted drama and international documentaries.";
const DEFAULT_OG_IMAGE = "/og.png";

const LOCALES = ["en", "ar", "fa"];

const LOCALE_META = {
  en: { dir: "ltr", ogLocale: "en_US" },
  ar: { dir: "rtl", ogLocale: "ar_AR" },
  fa: { dir: "rtl", ogLocale: "fa_IR" },
};

const DEFAULT_HOME_COPY = {
  en: {
    name: "Ahmad Saeed",
    role: "Executive Producer & Format Creator",
    description: DEFAULT_OG_DESC,
  },
  ar: {
    name: "أحمد سعيد",
    role: "منتج تنفيذي ومبتكر فورمات",
    description:
      "موقع أحمد سعيد، منتج تنفيذي ومبتكر فورمات يعمل عبر فورمات الواقع والدراما المكتوبة والأفلام الوثائقية الدولية.",
  },
  fa: {
    name: "احمد شفیعی",
    role: "تهیه‌کننده و طراح فرمت",
    description:
      "پرتفولیوی احمد شفیعی، تهیه‌کننده و طراح فرمت در حوزه برنامه‌های واقع‌نما، سریال و مستندهای بین‌المللی.",
  },
};

const FILMOGRAPHY_COPY = {
  en: {
    title: "Filmography",
    description:
      "A curated record of reality formats, scripted drama and international documentaries produced by Ahmad Saeed.",
  },
  ar: {
    title: "قائمة الأعمال",
    description:
      "سجل مختار لفورمات الواقع والدراما المكتوبة والأفلام الوثائقية الدولية من إنتاج أحمد سعيد.",
  },
  fa: {
    title: "فیلموگرافی",
    description:
      "گزیده‌ای از برنامه‌های واقع‌نما، سریال‌ها و مستندهای بین‌المللی تولیدشده توسط احمد شفیعی.",
  },
};

function isLocaleCode(lang) {
  return lang === "en" || lang === "ar" || lang === "fa";
}

function escapeAttr(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtmlText(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
}

function normalizeOrigin(rawUrl) {
  const clean = String(rawUrl || "").trim();
  if (!clean) return DEFAULT_ORIGIN;
  try {
    const u = new URL(clean);
    // Keep https:// for canonical/OG/sitemap URLs
    const protocol = u.hostname === "localhost" || u.hostname === "127.0.0.1" ? u.protocol : "https:";
    return `${protocol}//${u.host}`.replace(/\/+$/, "");
  } catch {
    return DEFAULT_ORIGIN;
  }
}

function isRasterShareExt(src) {
  return /\.(jpe?g|png)(\?|$)/i.test(String(src || ""));
}

function versionStamp(updatedAt, fallbackMtimeMs) {
  if (updatedAt) {
    const ms = Date.parse(updatedAt);
    if (Number.isFinite(ms)) return String(Math.floor(ms / 1000));
    return encodeURIComponent(String(updatedAt).slice(0, 24));
  }
  if (fallbackMtimeMs && Number.isFinite(fallbackMtimeMs)) {
    return String(Math.floor(fallbackMtimeMs / 1000));
  }
  return "1";
}

function toAbsoluteUrl(origin, src, v) {
  const clean = String(src || DEFAULT_OG_IMAGE).trim();
  let url;
  if (/^https?:\/\//i.test(clean)) {
    url = clean;
  } else {
    const rel = clean.startsWith("/") ? clean : `/${clean}`;
    url = `${origin}${rel}`;
  }
  if (v && !/[?&]v=/.test(url)) {
    url += (url.includes("?") ? "&" : "?") + `v=${v}`;
  }
  return url;
}

function imageMimeFromPath(src, fallback = "image/png") {
  const clean = String(src || "").split("?")[0].toLowerCase();
  if (clean.endsWith(".jpg") || clean.endsWith(".jpeg")) return "image/jpeg";
  if (clean.endsWith(".png")) return "image/png";
  return fallback;
}

function resolveSiteOgImage(origin, seo) {
  if (seo.ogImage && isRasterShareExt(seo.ogImage)) {
    const info = getLocalImageInfo(seo.ogImage);
    const v = versionStamp(seo.ogImageUpdatedAt, info?.mtimeMs);
    const url = toAbsoluteUrl(origin, seo.ogImage, v);
    return {
      url,
      type: seo.ogImageType || info?.mime || imageMimeFromPath(seo.ogImage, "image/jpeg"),
      width: seo.ogImageWidth || info?.width || 1200,
      height: seo.ogImageHeight || info?.height || 630,
    };
  }
  const info = getLocalImageInfo(DEFAULT_OG_IMAGE);
  const v = versionStamp(seo.ogImageUpdatedAt, info?.mtimeMs);
  return {
    url: toAbsoluteUrl(origin, DEFAULT_OG_IMAGE, v),
    type: info?.mime || "image/png",
    width: info?.width || 1200,
    height: info?.height || 630,
  };
}

function buildJsonLd({
  origin,
  lang,
  siteName,
  role,
  description,
  pageUrl,
  isProject,
  projectTitle,
  indexPersian,
}) {
  const languages = ["en", "ar", ...(indexPersian ? ["fa"] : [])];
  const graph = [
    {
      "@type": "WebSite",
      "@id": `${origin}/#website`,
      url: `${origin}/en/`,
      name: siteName,
      description,
      inLanguage: languages,
      publisher: { "@id": `${origin}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${origin}/#person`,
      name: "Ahmad Saeed",
      alternateName: lang === "fa" ? "احمد شفیعی" : "أحمد سعيد",
      jobTitle: role,
      url: `${origin}/en/`,
      description,
    },
  ];
  if (isProject && projectTitle) {
    graph.push({
      "@type": "CreativeWork",
      "@id": `${pageUrl}#work`,
      name: projectTitle,
      url: pageUrl,
      description,
      inLanguage: lang,
      creator: { "@id": `${origin}/#person` },
    });
  }
  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

/** Parse a request path into locale + canonical (locale-free) route. */
export function parseLocalizedPath(urlPath = "/") {
  let raw = String(urlPath || "/").split("?", 1)[0].split("#", 1)[0] || "/";
  if (!raw.startsWith("/")) raw = `/${raw}`;
  const m = raw.match(/^\/(en|ar|fa)(\/.*)?$/);
  let lang = "en";
  let canonical = raw;
  if (m && isLocaleCode(m[1])) {
    lang = m[1];
    canonical = m[2] || "/";
  }
  if (!canonical.startsWith("/")) canonical = `/${canonical}`;
  if (canonical.length > 1 && !canonical.endsWith("/") && !/\.[a-z0-9]+$/i.test(canonical)) {
    canonical = `${canonical}/`;
  }
  return { lang, canonical };
}

function canonicalRouteFor(urlPath) {
  const { lang, canonical } = parseLocalizedPath(urlPath);
  if (canonical === "/") return { lang, canonical: "/", route: "home" };
  if (canonical === "/filmography/" || canonical === "/filmography") {
    return { lang, canonical: "/filmography/", route: "filmography" };
  }
  const m = canonical.match(/^\/projects\/([a-z0-9-]+)\/$/);
  if (m) return { lang, canonical: `/projects/${m[1]}/`, route: "project", slug: m[1] };
  return { lang, canonical, route: "other" };
}

export function localizedPathFor(lang, canonical) {
  const safeLang = isLocaleCode(lang) ? lang : "en";
  const safeCanonical = String(canonical || "/").startsWith("/") ? canonical : `/${canonical}`;
  if (safeCanonical === "/") return `/${safeLang}/`;
  return `/${safeLang}${safeCanonical.endsWith("/") ? safeCanonical : `${safeCanonical}/`}`;
}

function localizedValue(field, lang, fallback = "") {
  if (!field || typeof field !== "object") return fallback;
  const picked = field[lang];
  if (picked !== undefined && picked !== null && String(picked).trim() !== "") return String(picked);
  if (lang === "fa") return fallback;
  if (picked !== undefined && picked !== null) return String(picked);
  return fallback;
}

function siteNameFor(overrides, lang) {
  return localizedValue(overrides.site?.name, lang, DEFAULT_HOME_COPY[lang].name);
}

function siteRoleFor(overrides, lang) {
  return localizedValue(overrides.site?.role, lang, DEFAULT_HOME_COPY[lang].role);
}

function stripManagedHeadTags(html) {
  return html
    .replace(/<meta\s+[^>]*name\s*=\s*["']google-site-verification["'][^>]*>\s*/gi, "")
    .replace(/<meta\s+[^>]*name\s*=\s*["']msvalidate\.01["'][^>]*>\s*/gi, "")
    .replace(/<meta\s+[^>]*name\s*=\s*["']robots["'][^>]*>\s*/gi, "")
    .replace(/<meta\s+[^>]*property\s*=\s*["']og:[^"']+["'][^>]*>\s*/gi, "")
    .replace(/<meta\s+[^>]*name\s*=\s*["']twitter:[^"']+["'][^>]*>\s*/gi, "")
    .replace(/<link\s+[^>]*rel\s*=\s*["']canonical["'][^>]*>\s*/gi, "")
    .replace(/<link\s+[^>]*rel\s*=\s*["']alternate["'][^>]*hreflang\s*=\s*["'][^"']+["'][^>]*>\s*/gi, "")
    .replace(/<link\s+[^>]*hreflang\s*=\s*["'][^"']+["'][^>]*rel\s*=\s*["']alternate["'][^>]*>\s*/gi, "")
    .replace(/<script\s+[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi, "");
}

function updateHtmlLangDir(html, lang, dir) {
  if (!/<html\b[^>]*>/i.test(html)) return html;
  return html.replace(/<html\b[^>]*>/i, (tag) => {
    let rest = tag
      .replace(/^<html\b/i, "")
      .replace(/>$/, "")
      .replace(/\slang\s*=\s*["'][^"']*["']/i, "")
      .replace(/\sdir\s*=\s*["'][^"']*["']/i, "");
    return `<html${rest} lang="${lang}" dir="${dir}">`;
  });
}

export function injectSeoHead(html, { urlPath = "/" } = {}) {
  const overrides = readContentOverrides();
  const siteOverrides = overrides.site || {};
  const seo = overrides.seo || {};
  const origin = normalizeOrigin(siteOverrides.url);
  const indexPersian = seo.indexPersian !== false;

  const { lang, canonical, route, slug } = canonicalRouteFor(urlPath);
  const localeMeta = LOCALE_META[lang] || LOCALE_META.en;
  const selfCanonicalPath = localizedPathFor(lang, canonical);
  const canonicalUrl = `${origin}${selfCanonicalPath}`;

  const siteName = siteNameFor(overrides, lang);
  const role = siteRoleFor(overrides, lang);

  let ogType = "website";
  let title;
  let description;
  let imageInfo = resolveSiteOgImage(origin, seo);
  let imageAlt;
  let isProject = false;
  let projectTitle = "";

  if (route === "filmography") {
    title = `${FILMOGRAPHY_COPY[lang].title} — ${siteName}`;
    description = FILMOGRAPHY_COPY[lang].description;
    imageAlt = title;
  } else if (route === "project" && slug) {
    const meta = getAllProjectsMeta().find((m) => m.slug === slug);
    if (meta) {
      isProject = true;
      ogType = "article";
      projectTitle =
        localizedValue(meta.title, lang, "") ||
        localizedValue(meta.title, "en", "") ||
        slug;
      title = `${projectTitle} — ${siteName}`;
      description =
        localizedValue(meta.logline, lang, "") ||
        localizedValue(meta.logline, "en", "") ||
        (lang === "en" ? seo.ogDescription || DEFAULT_OG_DESC : DEFAULT_HOME_COPY[lang].description);
      imageAlt = title;

      const gallery = getPublicGalleryForSlug(slug);
      if (gallery?.cover && isRasterShareExt(gallery.cover)) {
        const local = getLocalImageInfo(gallery.cover);
        const v = versionStamp(gallery.updatedAt || meta.updatedAt, local?.mtimeMs);
        imageInfo = {
          url: toAbsoluteUrl(origin, gallery.cover, v),
          type: local?.mime || imageMimeFromPath(gallery.cover, "image/jpeg"),
          width: local?.width || 1200,
          height: local?.height || 630,
        };
      }
    }
  } else {
    const homeTitle = `${siteName} — ${role}`;
    if (lang === "en") {
      title = seo.ogTitle || homeTitle;
      description = seo.ogDescription || DEFAULT_OG_DESC;
    } else {
      title = homeTitle;
      description = DEFAULT_HOME_COPY[lang].description;
    }
    imageAlt = title;
  }

  const safeTitle = escapeAttr(title);
  const safeDesc = escapeAttr(description);
  const safeAlt = escapeAttr(imageAlt || title);
  const safeSiteName = escapeAttr(siteName);
  const safeUrl = escapeAttr(canonicalUrl);
  const safeImgUrl = escapeAttr(imageInfo.url);

  const alternateLangs = LOCALES.filter((code) => code !== "fa" || indexPersian);
  const defaultLang = "en";

  const metaTags = [`<link rel="canonical" href="${safeUrl}"/>`];
  for (const code of alternateLangs) {
    metaTags.push(
      `<link rel="alternate" hreflang="${code}" href="${escapeAttr(`${origin}${localizedPathFor(code, canonical)}`)}"/>`,
    );
  }
  if (alternateLangs.includes(defaultLang)) {
    metaTags.push(
      `<link rel="alternate" hreflang="x-default" href="${escapeAttr(`${origin}${localizedPathFor(defaultLang, canonical)}`)}"/>`,
    );
  }

  if (lang === "fa" && !indexPersian) {
    metaTags.push(`<meta name="robots" content="noindex, follow"/>`);
  }
  if (seo.googleVerification) {
    metaTags.push(`<meta name="google-site-verification" content="${escapeAttr(seo.googleVerification)}"/>`);
  }
  if (seo.bingVerification) {
    metaTags.push(`<meta name="msvalidate.01" content="${escapeAttr(seo.bingVerification)}"/>`);
  }

  const alternateLocales = alternateLangs
    .filter((code) => code !== lang)
    .map((code) => LOCALE_META[code].ogLocale);

  metaTags.push(
    `<meta property="og:type" content="${ogType}"/>`,
    `<meta property="og:site_name" content="${safeSiteName}"/>`,
    `<meta property="og:url" content="${safeUrl}"/>`,
    `<meta property="og:title" content="${safeTitle}"/>`,
    `<meta property="og:description" content="${safeDesc}"/>`,
    `<meta property="og:image" content="${safeImgUrl}"/>`,
    `<meta property="og:image:secure_url" content="${safeImgUrl}"/>`,
    `<meta property="og:image:type" content="${escapeAttr(imageInfo.type)}"/>`,
    `<meta property="og:image:width" content="${Number(imageInfo.width) || 1200}"/>`,
    `<meta property="og:image:height" content="${Number(imageInfo.height) || 630}"/>`,
    `<meta property="og:image:alt" content="${safeAlt}"/>`,
    `<meta property="og:locale" content="${localeMeta.ogLocale}"/>`,
    ...alternateLocales.map(
      (loc) => `<meta property="og:locale:alternate" content="${loc}"/>`,
    ),
    `<meta name="twitter:card" content="summary_large_image"/>`,
    `<meta name="twitter:title" content="${safeTitle}"/>`,
    `<meta name="twitter:description" content="${safeDesc}"/>`,
    `<meta name="twitter:image" content="${safeImgUrl}"/>`,
    `<meta name="twitter:image:alt" content="${safeAlt}"/>`,
  );

  const jsonLd = buildJsonLd({
    origin,
    lang,
    siteName,
    role,
    description,
    pageUrl: canonicalUrl,
    isProject,
    projectTitle,
    indexPersian,
  });
  metaTags.push(`<script type="application/ld+json">${safeJsonLd(jsonLd)}</script>`);

  let updated = stripManagedHeadTags(html);
  updated = updateHtmlLangDir(updated, lang, localeMeta.dir);

  // Update <title> cleanly
  if (/<title>[\s\S]*?<\/title>/i.test(updated)) {
    updated = updated.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlText(title)}</title>`);
  }
  // Update <meta name="description"> cleanly
  if (/<meta\s+[^>]*name\s*=\s*["']description["'][^>]*>/i.test(updated)) {
    updated = updated.replace(
      /<meta\s+[^>]*name\s*=\s*["']description["'][^>]*>/i,
      `<meta name="description" content="${safeDesc}"/>`,
    );
  } else {
    metaTags.unshift(`<meta name="description" content="${safeDesc}"/>`);
  }

  const injection = metaTags.join("");
  if (/<\/head>/i.test(updated)) {
    return updated.replace(/<\/head>/i, `${injection}</head>`);
  }
  return updated;
}

function toIsoDate(value, fallbackDate) {
  if (value) {
    const ms = Date.parse(value);
    if (Number.isFinite(ms)) return new Date(ms).toISOString().slice(0, 10);
  }
  return fallbackDate;
}

export function generateSitemapXml() {
  const overrides = readContentOverrides();
  const origin = normalizeOrigin(overrides.site?.url);
  const today = new Date().toISOString().slice(0, 10);
  const siteLastMod = toIsoDate(overrides.updatedAt, today);
  const indexPersian = overrides.seo?.indexPersian !== false;
  const persianEnabled = overrides.site?.enablePersian !== false;
  const includeFa = indexPersian && persianEnabled;
  const languages = LOCALES.filter((code) => code !== "fa" || includeFa);

  const routes = [
    { canonical: "/", lastmod: siteLastMod, changefreq: "weekly", priority: "1.0" },
    { canonical: "/filmography/", lastmod: siteLastMod, changefreq: "monthly", priority: "0.8" },
  ];

  for (const proj of getAllProjectsMeta()) {
    if (!proj?.slug || proj.slug === "_template") continue;
    if (proj.hidden === true) continue;
    routes.push({
      canonical: `/projects/${proj.slug}/`,
      lastmod: toIsoDate(proj.updatedAt || overrides.updatedAt, siteLastMod),
      changefreq: "monthly",
      priority: proj.featuredOnHome !== false ? "0.8" : "0.6",
    });
  }

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ];

  for (const route of routes) {
    const alternates = languages
      .map((code) => {
        const href = `${origin}${localizedPathFor(code, route.canonical)}`;
        return `    <xhtml:link rel="alternate" hreflang="${code}" href="${escapeAttr(href)}"/>`;
      })
      .join("\n");
    const xDefaultHref = `${origin}${localizedPathFor("en", route.canonical)}`;
    for (const code of languages) {
      const loc = `${origin}${localizedPathFor(code, route.canonical)}`;
      lines.push(`  <url>`);
      lines.push(`    <loc>${escapeHtmlText(loc)}</loc>`);
      lines.push(alternates);
      lines.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeAttr(xDefaultHref)}"/>`);
      lines.push(`    <lastmod>${route.lastmod}</lastmod>`);
      lines.push(`    <changefreq>${route.changefreq}</changefreq>`);
      lines.push(`    <priority>${route.priority}</priority>`);
      lines.push(`  </url>`);
    }
  }

  lines.push("</urlset>", "");
  return lines.join("\n");
}

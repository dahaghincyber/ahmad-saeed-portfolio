import type { Lang } from "@/data/types";

export const LOCALES: Lang[] = ["en", "ar", "fa"];
export const DEFAULT_LOCALE: Lang = "en";

export const LOCALE_META: Record<Lang, { dir: "ltr" | "rtl"; htmlLang: string; ogLocale: string }> = {
  en: { dir: "ltr", htmlLang: "en", ogLocale: "en_US" },
  ar: { dir: "rtl", htmlLang: "ar", ogLocale: "ar_AR" },
  fa: { dir: "rtl", htmlLang: "fa", ogLocale: "fa_IR" },
};

export function isLocale(value: string | null | undefined): value is Lang {
  return value === "en" || value === "ar" || value === "fa";
}

/** Extract the locale prefix from a pathname, or null when the URL is unprefixed. */
export function localeFromPath(pathname: string | null | undefined): Lang | null {
  if (!pathname) return null;
  const m = String(pathname).match(/^\/(en|ar|fa)(?=\/|$)/);
  return m ? (m[1] as Lang) : null;
}

/** Strip any locale prefix, returning the canonical (English-style) route path. */
export function stripLocale(pathname: string | null | undefined): string {
  const raw = String(pathname || "/");
  const m = raw.match(/^\/(en|ar|fa)(\/.*)?$/);
  let rest = m ? m[2] || "/" : raw;
  if (!rest.startsWith("/")) rest = `/${rest}`;
  return rest;
}

/** Turn a canonical route ("/", "/filmography/", "/projects/<slug>/") into its localized URL. */
export function localizePath(lang: Lang, canonicalPath: string): string {
  let path = String(canonicalPath || "/");
  if (!path.startsWith("/")) path = `/${path}`;
  // Strip an accidental existing locale prefix so we never double-prefix.
  path = stripLocale(path);
  if (path === "/") return `/${lang}/`;
  if (path.endsWith("/")) return `/${lang}${path}`;
  return `/${lang}${path}/`;
}

/** Routes that are shared across every language (home, filmography, project detail). */
export function isLocalizableRoute(canonicalPath: string): boolean {
  const normalized = canonicalPath.endsWith("/") || canonicalPath === "/"
    ? canonicalPath
    : `${canonicalPath}/`;
  if (normalized === "/" || normalized === "/filmography/") return true;
  return /^\/projects\/[a-z0-9-]+\/$/.test(normalized);
}

/** Normalize a canonical path so it always has a trailing slash (except "/"). */
export function normalizeCanonicalPath(pathname: string | null | undefined): string {
  const canonical = stripLocale(pathname);
  if (canonical === "/") return "/";
  return canonical.endsWith("/") ? canonical : `${canonical}/`;
}

/** Project detail slug from a canonical or localized path. */
export function projectSlugFromPath(pathname: string | null | undefined): string | null {
  const canonical = stripLocale(pathname);
  const m = canonical.match(/^\/projects\/([a-z0-9-]+)\/?$/);
  return m ? m[1] : null;
}

/** hreflang alternates map for Next Metadata (canonical locale-free route). */
export function hreflangAlternates(canonicalPath: string): Record<string, string> {
  const canonical = normalizeCanonicalPath(canonicalPath);
  return {
    en: localizePath("en", canonical),
    ar: localizePath("ar", canonical),
    fa: localizePath("fa", canonical),
    "x-default": localizePath("en", canonical),
  };
}

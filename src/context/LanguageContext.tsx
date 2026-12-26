"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Lang, Localized } from "@/data/types";
import { useContent } from "@/context/ContentContext";
import { useIsomorphicLayoutEffect } from "@/lib/useIsomorphicLayoutEffect";
import {
  DEFAULT_LOCALE,
  isLocalizableRoute,
  isLocale,
  localeFromPath,
  localizePath,
  stripLocale,
} from "@/lib/locale";

export const LANG_STORAGE_KEY = "as-lang";

/**
 * Resolve a localized field. Whenever a value is explicitly present (including an
 * empty string saved from /admin/) we return it verbatim. Only genuinely missing
 * locales fall back to English. The legacy `faCopy` dictionary is never consulted
 * here so a cleared Persian field can never be resurrected with default text.
 */
function resolveValue(value: Localized, lang: Lang): string {
  if (!value) return "";
  const picked = value[lang];
  if (picked !== undefined && picked !== null) return picked;
  return value.en ?? "";
}

type LanguageContextValue = {
  lang: Lang;
  dir: "ltr" | "rtl";
  isRtl: boolean;
  persianEnabled: boolean;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (value: Localized) => string;
  tl: (values: Localized[]) => string[];
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const { content } = useContent();
  const persianEnabled = content.site.enablePersian;
  const pathname = usePathname();
  const router = useRouter();

  const pathLocale = localeFromPath(pathname);
  const [lang, setLangState] = useState<Lang>(pathLocale ?? DEFAULT_LOCALE);
  const langRef = useRef<Lang>(pathLocale ?? DEFAULT_LOCALE);

  // Sync language to the URL prefix whenever navigation happens.
  useIsomorphicLayoutEffect(() => {
    if (pathLocale && pathLocale !== langRef.current) {
      langRef.current = pathLocale;
      setLangState(pathLocale);
      return;
    }
    // Unprefixed legacy path: keep last known language, defaulting to English.
    if (!pathLocale && langRef.current === undefined) {
      langRef.current = DEFAULT_LOCALE;
      setLangState(DEFAULT_LOCALE);
    }
  }, [pathLocale]);

  // If admin disables Persian while viewing /fa, fall back to English.
  useEffect(() => {
    if (!persianEnabled && langRef.current === "fa") {
      langRef.current = "en";
      setLangState("en");
    }
  }, [persianEnabled]);

  useEffect(() => {
    const rtl = lang === "ar" || lang === "fa";
    document.documentElement.lang = lang;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage failures.
    }
  }, [lang]);

  const navigateToLang = useCallback(
    (next: Lang) => {
      const canonical = stripLocale(pathname || "/");
      if (isLocalizableRoute(canonical)) {
        const target = localizePath(next, canonical);
        if (target !== pathname) {
          router.push(target);
        }
      }
      // Non-localizable routes (e.g. /admin) only update the client language.
      langRef.current = next;
      setLangState(next);
    },
    [pathname, router],
  );

  const setLang = useCallback(
    (next: Lang) => {
      if (!isLocale(next)) return;
      if (next === "fa" && !persianEnabled) {
        navigateToLang("en");
        return;
      }
      navigateToLang(next);
    },
    [persianEnabled, navigateToLang],
  );

  const toggleLang = useCallback(() => {
    const current = langRef.current;
    const next: Lang = current === "en" ? "ar" : current === "ar" && persianEnabled ? "fa" : "en";
    setLang(next);
  }, [persianEnabled, setLang]);

  const t = useCallback((value: Localized) => resolveValue(value, lang), [lang]);

  const tl = useCallback(
    (values: Localized[]) => values.map((value) => resolveValue(value, lang)),
    [lang],
  );

  const rtl = lang === "ar" || lang === "fa";
  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      dir: rtl ? "rtl" : "ltr",
      isRtl: rtl,
      persianEnabled,
      setLang,
      toggleLang,
      t,
      tl,
    }),
    [lang, rtl, persianEnabled, setLang, toggleLang, t, tl],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return context;
}

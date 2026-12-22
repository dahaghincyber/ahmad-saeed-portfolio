"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Lang, Localized } from "@/data/types";
import { faCopy } from "@/data/fa";
import { useContent } from "@/context/ContentContext";
import { useIsomorphicLayoutEffect } from "@/lib/useIsomorphicLayoutEffect";

export const LANG_STORAGE_KEY = "as-lang";

function translatePersian(value: Localized) {
  return value.fa || faCopy[value.en] || value.en;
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
  const [lang, setLangState] = useState<Lang>("en");
  const [hydrated, setHydrated] = useState(false);

  useIsomorphicLayoutEffect(() => {
    try {
      const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === "ar" || stored === "en") {
        setLangState(stored);
      } else if (stored === "fa" && persianEnabled) {
        setLangState("fa");
      }
    } catch {
      // localStorage can be unavailable in private mode; keep English.
    }
    setHydrated(true);
  }, []);

  // If admin toggles Persian off live, gracefully fall back to English.
  useEffect(() => {
    if (!hydrated) return;
    if (!persianEnabled && lang === "fa") {
      setLangState("en");
    }
  }, [persianEnabled, lang, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const rtl = lang === "ar" || lang === "fa";
    document.documentElement.lang = lang;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage failures.
    }
  }, [lang, hydrated]);

  const setLang = useCallback(
    (next: Lang) => {
      if (next === "fa" && !persianEnabled) {
        setLangState("en");
        return;
      }
      setLangState(next);
    },
    [persianEnabled],
  );

  const toggleLang = useCallback(
    () =>
      setLangState((current) => {
        if (current === "en") return "ar";
        if (current === "ar" && persianEnabled) return "fa";
        return "en";
      }),
    [persianEnabled],
  );

  const t = useCallback(
    (value: Localized) => {
      if (!value) return "";
      if (lang === "fa") return translatePersian(value);
      return value[lang] || value.en || "";
    },
    [lang],
  );

  const tl = useCallback(
    (values: Localized[]) =>
      values.map((value) => (lang === "fa" ? translatePersian(value) : value[lang] || value.en || "")),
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

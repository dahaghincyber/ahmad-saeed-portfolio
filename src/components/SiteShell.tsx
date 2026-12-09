"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { site, ui } from "@/data/site";
import { cn } from "@/lib/cn";
import AboutOverlay from "./AboutOverlay";
import ContactOverlay from "./ContactOverlay";
import Preloader from "./Preloader";
import { ArrowLeft, ArrowUpRight } from "./icons";

type SiteShellProps = {
  covers: string[];
  children: React.ReactNode;
};

type OverlayName = "about" | "contact" | null;

export default function SiteShell({ covers, children }: SiteShellProps) {
  const { lang, t, toggleLang } = useLanguage();
  const pathname = usePathname();
  const [overlay, setOverlay] = useState<OverlayName>(null);

  const isDetail = Boolean(pathname && pathname.startsWith("/projects/"));
  const isFilmography = Boolean(pathname && pathname.startsWith("/filmography"));
  const closeOverlay = useCallback(() => setOverlay(null), []);

  return (
    <>
      <Preloader covers={covers} />

      <a href="#main" className="skip-link">
        {lang === "en" ? "Skip to content" : "انتقل إلى المحتوى"}
      </a>

      <header className="fixed inset-x-0 top-0 z-50 h-14 border-b border-hairline bg-canvas/85 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-[1800px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-4">
            <Link
              href="/"
              className="brand shrink-0 transition-colors hover:text-accent"
              aria-label={t(site.name)}
            >
              {t(site.name)}
            </Link>
            {isDetail && (
              <Link
                href="/"
                className="nav-link hidden items-center gap-2 border-s border-hairline ps-4 text-muted transition hover:text-ink md:inline-flex"
              >
                <ArrowLeft
                  className={cn("h-3.5 w-3.5", lang === "ar" && "directional")}
                />
                {t(ui.detail.back)}
              </Link>
            )}
          </div>

          <div className="flex items-center gap-3 sm:gap-6">
            <Link
              href="/filmography/"
              className={cn(
                "nav-link transition-colors",
                isFilmography ? "text-ink" : "text-muted hover:text-ink",
              )}
              aria-current={isFilmography ? "page" : undefined}
            >
              {t(ui.nav.filmography)}
            </Link>
            <button
              type="button"
              onClick={() => setOverlay("about")}
              className="nav-link text-muted transition-colors hover:text-ink"
            >
              {t(ui.nav.about)}
            </button>
            <span className="hidden h-3 w-px bg-hairline sm:block" />
            <button
              type="button"
              onClick={toggleLang}
              aria-label={t(ui.a11y.switchLang)}
              className="inline-flex items-center gap-1.5 text-[11px]"
            >
              <span
                className={cn(
                  "font-mono tracking-[0.08em] transition-colors",
                  lang === "en" ? "text-ink" : "text-muted",
                )}
              >
                EN
              </span>
              <span className="text-hairline">/</span>
              <span
                className={cn(
                  "font-arabic text-[13px] leading-none transition-colors",
                  lang === "ar" ? "text-ink" : "text-muted",
                )}
              >
                عربي
              </span>
            </button>
          </div>
        </div>
      </header>

      <main id="main" className="min-h-screen pt-14">
        {children}
      </main>

      <footer className="border-t border-hairline bg-canvas">
        <div className="mx-auto max-w-[1800px] px-4 pb-24 pt-10 sm:px-6 lg:px-10 lg:pt-12">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="brand">{t(site.name)}</p>
              <p className="mt-3 text-sm text-secondary">{t(site.role)}</p>
              <p className="mt-1 text-xs text-muted">{t(ui.footer.madeFor)}</p>
            </div>
            <div className="flex flex-col gap-3 md:items-end">
              <a
                href={`mailto:${site.email}`}
                className="group inline-flex items-center gap-2 text-sm text-ink transition hover:text-accent"
              >
                {site.email}
                <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <Link
                  href="/filmography/"
                  className="tag text-muted transition hover:text-ink"
                >
                  {t(ui.nav.filmography)}
                </Link>
                <button
                  type="button"
                  onClick={() => setOverlay("about")}
                  className="tag text-muted transition hover:text-ink"
                >
                  {t(ui.nav.about)}
                </button>
                <button
                  type="button"
                  onClick={() => setOverlay("contact")}
                  className="tag text-muted transition hover:text-ink"
                >
                  {t(ui.nav.contact)}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-5">
            <span className="eyebrow text-muted">
              © 2026 {t(site.name)}
            </span>
            <span className="eyebrow text-muted">{t(ui.footer.rights)}</span>
          </div>
        </div>
      </footer>

      <button
        type="button"
        onClick={() => setOverlay("contact")}
        className="tag fixed bottom-4 end-4 z-40 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 font-medium text-canvas shadow-lg transition-colors hover:bg-accent sm:bottom-6 sm:end-6"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        {t(ui.nav.contact)}
      </button>

      <AboutOverlay open={overlay === "about"} onClose={closeOverlay} />
      <ContactOverlay open={overlay === "contact"} onClose={closeOverlay} />
    </>
  );
}

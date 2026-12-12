"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { useViewMode } from "@/context/ViewModeContext";
import { ENABLE_PERSIAN_PREVIEW, site, ui } from "@/data/site";
import { cn } from "@/lib/cn";
import { navigateWithTransition } from "@/lib/viewTransition";
import AboutOverlay from "./AboutOverlay";
import ContactOverlay from "./ContactOverlay";
import Preloader from "./Preloader";

type SiteShellProps = {
  covers: string[];
  children: React.ReactNode;
};

type OverlayName = "about" | "contact" | null;

export default function SiteShell({ covers, children }: SiteShellProps) {
  const { lang, isRtl, t, setLang } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [overlay, setOverlay] = useState<OverlayName>(null);
  const [progress, setProgress] = useState(0);

  const isHome = pathname === "/";
  const isFilmography = Boolean(pathname && pathname.startsWith("/filmography"));
  const closeOverlay = useCallback(() => setOverlay(null), []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const value =
        scrollable > 0
          ? Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100)))
          : 0;
      setProgress(value);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;
      if (anchor.dataset.viewTransition === "manual") return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;

      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      navigateWithTransition(router, `${url.pathname}${url.search}${url.hash}`);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <>
      <Preloader covers={covers} />

      <a href="#main" className="skip-link">
        {lang === "en"
          ? "Skip to content"
          : lang === "ar"
            ? "انتقل إلى المحتوى"
            : "رفتن به محتوا"}
      </a>

      <header className="fixed inset-x-0 top-0 z-50">
        <div className="mx-auto flex max-w-[1800px] flex-col gap-2 px-3 pb-4 pt-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-3 lg:px-10">
          <div className="flex items-center justify-between gap-3 lg:contents">
            <div className="flex min-w-0 items-center gap-5 sm:gap-9">
              <Link
                href="/"
                className="brand shrink-0 transition-opacity duration-[250ms] hover:opacity-50"
                aria-label={t(site.name)}
              >
                {t(site.name)}
              </Link>

              {isHome && (
                <div className="hidden lg:flex">
                  <ViewToggle />
                </div>
              )}
            </div>

            <nav className="flex shrink-0 items-center gap-3 sm:gap-6">
              <Link
                href="/filmography/"
                className={cn(
                  "nav-link transition-colors duration-[250ms]",
                  isFilmography ? "text-ink" : "text-muted hover:text-ink",
                )}
                aria-current={isFilmography ? "page" : undefined}
              >
                {t(ui.nav.filmography)}
              </Link>
              <button
                type="button"
                onClick={() => setOverlay("about")}
                className={cn(
                  "nav-link transition-colors duration-[250ms]",
                  overlay === "about" ? "text-ink" : "text-muted hover:text-ink",
                )}
              >
                {t(ui.nav.about)}
              </button>
              <LanguageSwitcher className="hidden lg:flex" />
              <ThemeToggle className="hidden lg:inline-flex" />
            </nav>
          </div>

          <div className="flex items-center justify-between gap-2 lg:hidden">
            {isHome ? <ViewToggle /> : <span aria-hidden="true" />}
            <div className="ms-auto flex items-center gap-2">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main id="main">{children}</main>

      <span
        aria-hidden="true"
        className="pointer-events-none fixed bottom-5 start-5 z-40 font-mono text-[10px] tracking-[0.08em] text-white mix-blend-difference sm:bottom-6 sm:start-6"
      >
        {progress}%
      </span>

      <button
        type="button"
        onClick={() => setOverlay("contact")}
        className={cn(
          "fixed bottom-5 end-5 z-40 text-white mix-blend-difference transition-opacity hover:opacity-60 sm:bottom-6 sm:end-6",
          isRtl
            ? "font-arabic text-[13px] font-medium"
            : "text-[10px] uppercase tracking-[0.12em]",
        )}
      >
        {t(ui.nav.contact)}
      </button>

      <AboutOverlay open={overlay === "about"} onClose={closeOverlay} />
      <ContactOverlay open={overlay === "contact"} onClose={closeOverlay} />
    </>
  );
}

function ThemeToggle({ className }: { className?: string }) {
  const { lang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const label = t(isDark ? ui.theme.dark : ui.theme.light);
  const ariaLabel = `${t(ui.theme.label)} — ${label}`;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={ariaLabel}
      aria-pressed={isDark}
      title={ariaLabel}
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1.5 text-ink transition-opacity duration-[250ms] hover:opacity-60",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="theme-square block h-[7px] w-[7px] shrink-0 border border-ink"
      />
      <span
        aria-hidden="true"
        className={cn(
          "theme-label nav-link inline-flex h-full items-center justify-start whitespace-nowrap leading-none",
          lang === "en" ? "w-[38px]" : "w-[42px]",
        )}
      >
        <span className="theme-label-light">{t(ui.theme.light)}</span>
        <span className="theme-label-dark">{t(ui.theme.dark)}</span>
      </span>
    </button>
  );
}

function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, t, setLang } = useLanguage();

  return (
    <div
      className={cn("flex items-center gap-1 sm:gap-1.5", className)}
      role="group"
      aria-label={t(ui.a11y.language)}
    >
      <button
        type="button"
        lang="en"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        className={cn(
          "inline-flex w-[22px] items-center justify-center font-mono text-[10px] leading-none tracking-[0.08em] transition-colors duration-[250ms]",
          lang === "en" ? "text-ink" : "text-muted hover:text-secondary",
        )}
      >
        EN
      </button>
      <span
        className="inline-flex w-[6px] justify-center font-mono text-[9px] text-muted"
        aria-hidden="true"
      >
        /
      </span>
      <button
        type="button"
        lang="ar"
        onClick={() => setLang("ar")}
        aria-pressed={lang === "ar"}
        className={cn(
          "inline-flex w-[34px] items-center justify-center font-arabic text-[13px] leading-none transition-colors duration-[250ms]",
          lang === "ar" ? "text-ink" : "text-muted hover:text-secondary",
        )}
      >
        عربي
      </button>
      {ENABLE_PERSIAN_PREVIEW && (
        <>
          <span
            className="inline-flex w-[6px] justify-center font-mono text-[9px] text-muted"
            aria-hidden="true"
          >
            /
          </span>
          <button
            type="button"
            lang="fa"
            onClick={() => setLang("fa")}
            aria-pressed={lang === "fa"}
            className={cn(
              "inline-flex w-[44px] items-center justify-center font-arabic text-[13px] leading-none transition-colors duration-[250ms]",
              lang === "fa" ? "text-ink" : "text-muted hover:text-secondary",
            )}
          >
            فارسی
          </button>
        </>
      )}
    </div>
  );
}

function ViewToggle() {
  const { t } = useLanguage();
  const { view, setView } = useViewMode();

  return (
    <div className="flex items-center gap-2" role="group" aria-label={t(ui.home.view)}>
      <button
        type="button"
        onClick={() => setView("list")}
        aria-pressed={view === "list"}
        className={cn(
          "nav-link text-ink transition-opacity duration-[250ms]",
          view === "list" ? "opacity-100" : "opacity-30 hover:opacity-60",
        )}
      >
        {t(ui.home.list)}
      </button>
      <span className="text-[9px] text-muted" aria-hidden="true">
        /
      </span>
      <button
        type="button"
        onClick={() => setView("slider")}
        aria-pressed={view === "slider"}
        className={cn(
          "nav-link text-ink transition-opacity duration-[250ms]",
          view === "slider" ? "opacity-100" : "opacity-30 hover:opacity-60",
        )}
      >
        {t(ui.home.slider)}
      </button>
    </div>
  );
}

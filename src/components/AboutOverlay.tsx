"use client";

import { useEffect, useState } from "react";
import { useContent } from "@/context/ContentContext";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/cn";
import Overlay from "./Overlay";
import { ArrowUpRight } from "./icons";

type AboutOverlayProps = {
  open: boolean;
  onClose: () => void;
};

type PortraitOrientation = "portrait" | "square" | "landscape";

function classifyOrientation(width?: number, height?: number): PortraitOrientation {
  if (!width || !height || width <= 0 || height <= 0) return "portrait";
  const ratio = width / height;
  if (ratio > 1.15) return "landscape";
  if (ratio >= 0.88) return "square";
  return "portrait";
}

export default function AboutOverlay({ open, onClose }: AboutOverlayProps) {
  const { content } = useContent();
  const { t, isRtl } = useLanguage();
  const { about, site } = content;
  const portrait = about.portrait?.src ? about.portrait : null;

  const [dims, setDims] = useState<{ w: number; h: number } | null>(() =>
    portrait?.width && portrait?.height ? { w: portrait.width, h: portrait.height } : null,
  );
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
    if (portrait?.width && portrait?.height) {
      setDims({ w: portrait.width, h: portrait.height });
    } else {
      setDims(null);
    }
  }, [portrait?.src, portrait?.width, portrait?.height]);

  const showPortrait = Boolean(portrait?.src && !imgError);
  const orientation = classifyOrientation(dims?.w, dims?.h);
  const portraitAlt =
    (portrait?.alt && (t(portrait.alt) || "").trim()) || t(site.name);

  const handleImgLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      setDims((prev) =>
        prev && prev.w === img.naturalWidth && prev.h === img.naturalHeight
          ? prev
          : { w: img.naturalWidth, h: img.naturalHeight },
      );
    }
  };

  return (
    <Overlay open={open} onClose={onClose} label={t(about.title)}>
      <div className="mx-auto w-full max-w-6xl px-5 pb-24 sm:px-8">
        <p className="eyebrow text-muted">{t(about.eyebrow)}</p>
        <h2 className="mt-4 text-[clamp(22px,2.4vw,32px)] font-medium leading-tight tracking-[-0.02em] text-ink">
          {t(about.title)}
        </h2>
        <p
          className={
            isRtl
              ? "mt-2 text-[13px] text-muted"
              : "mt-2 text-[11px] uppercase tracking-[0.08em] text-muted"
          }
        >
          {t(site.role)}
        </p>

        {/* Landscape Portrait State: cinematic horizontal frame above the 2-column bio/metrics grid */}
        {showPortrait && portrait && orientation === "landscape" && (
          <figure data-about-portrait="landscape" className="mt-10">
            <div className="w-full max-w-[640px] overflow-hidden bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={portrait.src}
                alt={portraitAlt}
                onLoad={handleImgLoad}
                onError={() => setImgError(true)}
                className="block h-auto max-h-[40vh] w-full object-cover object-top"
              />
            </div>
          </figure>
        )}

        {/* Main About Grid: adapts cleanly for no-photo, portrait, square, and landscape states */}
        <div
          className={cn(
            "mt-12 grid gap-12",
            showPortrait && (orientation === "portrait" || orientation === "square")
              ? "lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-14"
              : "lg:grid-cols-[1.15fr_0.85fr] lg:gap-20",
          )}
        >
          {/* Portrait / Square photo beside bio on desktop, centered above bio on mobile */}
          {showPortrait && portrait && orientation === "portrait" && (
            <figure
              data-about-portrait="portrait"
              className="flex justify-center lg:block lg:justify-start"
            >
              <div className="w-full max-w-[300px] overflow-hidden bg-surface lg:w-auto lg:max-w-[340px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={portrait.src}
                  alt={portraitAlt}
                  onLoad={handleImgLoad}
                  onError={() => setImgError(true)}
                  className="block h-auto max-h-[56vh] w-full object-cover object-top lg:w-auto"
                />
              </div>
            </figure>
          )}

          {showPortrait && portrait && orientation === "square" && (
            <figure
              data-about-portrait="square"
              className="flex justify-center lg:block lg:justify-start"
            >
              <div className="aspect-square w-full max-w-[280px] overflow-hidden bg-surface sm:max-w-[310px] lg:w-[290px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={portrait.src}
                  alt={portraitAlt}
                  onLoad={handleImgLoad}
                  onError={() => setImgError(true)}
                  className="block h-full w-full object-cover object-top"
                />
              </div>
            </figure>
          )}

          {/* Right/main editorial text column */}
          {showPortrait && (orientation === "portrait" || orientation === "square") ? (
            <div className="grid gap-12 xl:grid-cols-[1.1fr_0.9fr] xl:gap-14">
              <div>
                <div
                  className={
                    isRtl
                      ? "max-w-[60ch] space-y-5 text-[14px] leading-[1.95] text-secondary"
                      : "max-w-[60ch] space-y-5 text-[13px] leading-[1.8] text-secondary"
                  }
                >
                  {about.bio.map((paragraph, index) => (
                    <p key={index}>{t(paragraph)}</p>
                  ))}
                </div>
                <p
                  className={
                    isRtl
                      ? "mt-10 max-w-[32ch] text-[clamp(16px,1.8vw,22px)] font-medium leading-[1.55] text-ink"
                      : "mt-10 max-w-[30ch] text-[clamp(16px,1.8vw,22px)] font-medium leading-[1.35] text-ink"
                  }
                >
                  {t(about.philosophy)}
                </p>
              </div>

              <div>
                <div className="grid grid-cols-2 gap-x-8 gap-y-8">
                  {about.metrics.map((metric, index) => (
                    <div key={index}>
                      <p className="text-[clamp(24px,2.6vw,34px)] font-medium leading-none tracking-[-0.02em] text-ink">
                        {t(metric.value)}
                      </p>
                      <p
                        className={
                          isRtl
                            ? "mt-2.5 text-[11.5px] leading-relaxed text-muted"
                            : "mt-2.5 text-[10px] uppercase tracking-[0.08em] text-muted"
                        }
                      >
                        {t(metric.label)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-14">
                  <p className="eyebrow text-muted">{t(about.festivalsTitle)}</p>
                  <ul className="mt-5 space-y-4">
                    {about.festivals.map((festival, idx) => (
                      <li
                        key={`${festival.name}-${idx}`}
                        className="grid grid-cols-[1fr_auto] items-baseline gap-4"
                      >
                        <div>
                          <p className="text-[12px] font-medium leading-snug text-ink">
                            {festival.name}
                          </p>
                          <p
                            className={
                              isRtl
                                ? "mt-1 text-[11.5px] text-muted"
                                : "mt-1 text-[10px] text-muted"
                            }
                          >
                            {t(festival.place)}
                          </p>
                        </div>
                        <span className="font-mono text-[9px] tracking-[0.08em] text-muted">
                          {festival.year}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div>
                <div
                  className={
                    isRtl
                      ? "max-w-[62ch] space-y-5 text-[14px] leading-[1.95] text-secondary"
                      : "max-w-[62ch] space-y-5 text-[13px] leading-[1.8] text-secondary"
                  }
                >
                  {about.bio.map((paragraph, index) => (
                    <p key={index}>{t(paragraph)}</p>
                  ))}
                </div>
                <p
                  className={
                    isRtl
                      ? "mt-10 max-w-[32ch] text-[clamp(16px,1.8vw,22px)] font-medium leading-[1.55] text-ink"
                      : "mt-10 max-w-[30ch] text-[clamp(16px,1.8vw,22px)] font-medium leading-[1.35] text-ink"
                  }
                >
                  {t(about.philosophy)}
                </p>
              </div>

              <div>
                <div className="grid grid-cols-2 gap-x-8 gap-y-8">
                  {about.metrics.map((metric, index) => (
                    <div key={index}>
                      <p className="text-[clamp(24px,2.6vw,34px)] font-medium leading-none tracking-[-0.02em] text-ink">
                        {t(metric.value)}
                      </p>
                      <p
                        className={
                          isRtl
                            ? "mt-2.5 text-[11.5px] leading-relaxed text-muted"
                            : "mt-2.5 text-[10px] uppercase tracking-[0.08em] text-muted"
                        }
                      >
                        {t(metric.label)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-14">
                  <p className="eyebrow text-muted">{t(about.festivalsTitle)}</p>
                  <ul className="mt-5 space-y-4">
                    {about.festivals.map((festival, idx) => (
                      <li
                        key={`${festival.name}-${idx}`}
                        className="grid grid-cols-[1fr_auto] items-baseline gap-4"
                      >
                        <div>
                          <p className="text-[12px] font-medium leading-snug text-ink">
                            {festival.name}
                          </p>
                          <p
                            className={
                              isRtl
                                ? "mt-1 text-[11.5px] text-muted"
                                : "mt-1 text-[10px] text-muted"
                            }
                          >
                            {t(festival.place)}
                          </p>
                        </div>
                        <span className="font-mono text-[9px] tracking-[0.08em] text-muted">
                          {festival.year}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Merged Contact Section */}
        <section className="mt-16 border-t border-hairline pt-12">
          <p className="eyebrow text-muted">{t(about.contactTitle)}</p>
          <p
            className={
              isRtl
                ? "mt-3 max-w-xl text-[13.5px] leading-[1.85] text-secondary"
                : "mt-3 max-w-xl text-[13px] leading-[1.75] text-secondary"
            }
          >
            {t(about.contactBody)}
          </p>

          <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-20">
            <div>
              <p className="eyebrow text-muted">{t(about.inquiryLabel)}</p>
              <ul className="mt-4 space-y-2.5">
                {about.inquiryTypes.map((type, index) => (
                  <li
                    key={index}
                    className={
                      isRtl
                        ? "text-[13px] font-medium text-ink"
                        : "text-[11px] uppercase tracking-[0.08em] text-ink"
                    }
                  >
                    {t(type)}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="eyebrow text-muted">{t(about.emailLabel)}</p>
              <a
                href={`mailto:${site.email}`}
                className="group mt-3 inline-flex max-w-full items-center gap-2 break-all border-b border-ink/30 pb-1 text-[clamp(15px,1.9vw,22px)] font-medium leading-tight tracking-[-0.01em] text-ink transition-colors hover:border-ink"
              >
                {site.email}
                <ArrowUpRight className="h-4 w-4 shrink-0 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              <p
                className={
                  isRtl ? "mt-5 text-[12px] text-muted" : "mt-5 text-[11px] text-muted"
                }
              >
                {t(about.response)}
              </p>
            </div>
          </div>
        </section>
      </div>
    </Overlay>
  );
}

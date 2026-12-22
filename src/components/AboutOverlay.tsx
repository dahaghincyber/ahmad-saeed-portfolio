"use client";

import { useContent } from "@/context/ContentContext";
import { useLanguage } from "@/context/LanguageContext";
import Overlay from "./Overlay";
import { ArrowUpRight } from "./icons";

type AboutOverlayProps = {
  open: boolean;
  onClose: () => void;
};

export default function AboutOverlay({ open, onClose }: AboutOverlayProps) {
  const { content } = useContent();
  const { t, isRtl } = useLanguage();
  const { about, site } = content;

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

        <div className="mt-12 grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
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

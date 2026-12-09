"use client";

import { useLanguage } from "@/context/LanguageContext";
import { site, ui } from "@/data/site";
import Overlay from "./Overlay";
import { ArrowUpRight } from "./icons";

type AboutOverlayProps = {
  open: boolean;
  onClose: () => void;
};

export default function AboutOverlay({ open, onClose }: AboutOverlayProps) {
  const { t, isRtl } = useLanguage();

  return (
    <Overlay open={open} onClose={onClose} label={t(ui.about.title)}>
      <div className="mx-auto w-full max-w-6xl px-5 pb-24 sm:px-8">
        <p className="eyebrow">{t(ui.about.eyebrow)}</p>
        <h2 className="mt-4 text-[clamp(22px,2.4vw,32px)] font-medium leading-tight tracking-[-0.02em] text-ink">
          {t(ui.about.title)}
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
                  ? "max-w-[62ch] space-y-5 text-[14px] leading-[1.9] text-secondary"
                  : "max-w-[62ch] space-y-5 text-[13px] leading-[1.8] text-secondary"
              }
            >
              {ui.about.bio.map((paragraph, index) => (
                <p key={index}>{t(paragraph)}</p>
              ))}
            </div>
            <p
              className={
                isRtl
                  ? "mt-10 max-w-[30ch] text-[clamp(16px,1.8vw,22px)] font-medium leading-[1.5] text-ink"
                  : "mt-10 max-w-[30ch] text-[clamp(16px,1.8vw,22px)] font-medium leading-[1.35] text-ink"
              }
            >
              {t(ui.about.philosophy)}
            </p>
          </div>

          <div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-8">
              {ui.about.metrics.map((metric, index) => (
                <div key={index}>
                  <p className="text-[clamp(24px,2.6vw,34px)] font-medium leading-none tracking-[-0.02em] text-ink">
                    {t(metric.value)}
                  </p>
                  <p
                    className={
                      isRtl
                        ? "mt-2.5 text-[11px] leading-relaxed text-muted"
                        : "mt-2.5 text-[10px] uppercase tracking-[0.08em] text-muted"
                    }
                  >
                    {t(metric.label)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-14">
              <p className="eyebrow">{t(ui.about.festivalsTitle)}</p>
              <ul className="mt-5 space-y-4">
                {ui.about.festivals.map((festival) => (
                  <li
                    key={festival.name}
                    className="grid grid-cols-[1fr_auto] items-baseline gap-4"
                  >
                    <div>
                      <p className="text-[12px] font-medium leading-snug text-ink">
                        {festival.name}
                      </p>
                      <p className={isRtl ? "mt-1 text-[11px] text-muted" : "mt-1 text-[10px] text-muted"}>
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

        <div className="mt-16 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">{t(ui.about.contactTitle)}</p>
            <p className="mt-2 max-w-md text-[12px] leading-relaxed text-secondary">
              {t(ui.about.contactBody)}
            </p>
          </div>
          <a
            href={`mailto:${site.email}`}
            className="group inline-flex items-center gap-2 border-b border-ink/30 pb-1 text-[clamp(15px,1.6vw,19px)] font-medium text-ink transition-colors hover:border-ink"
          >
            {site.email}
            <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>
    </Overlay>
  );
}

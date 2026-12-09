"use client";

import { useLanguage } from "@/context/LanguageContext";
import { site, ui } from "@/data/site";
import Overlay from "./Overlay";
import { ArrowUpRight, LaurelMark } from "./icons";

type AboutOverlayProps = {
  open: boolean;
  onClose: () => void;
};

export default function AboutOverlay({ open, onClose }: AboutOverlayProps) {
  const { t } = useLanguage();

  return (
    <Overlay open={open} onClose={onClose} label={t(ui.about.title)}>
      <div className="mx-auto w-full max-w-6xl px-5 pb-24 sm:px-8">
        <p className="eyebrow">{t(ui.about.eyebrow)}</p>
        <h2 className="title-xl mt-4">{t(ui.about.title)}</h2>
        <p className="eyebrow mt-4 text-secondary">{t(site.role)}</p>

        <div className="mt-14 grid gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
          <div>
            <div className="max-w-[62ch] space-y-6 text-[15px] leading-[1.8] text-secondary md:text-base">
              {ui.about.bio.map((paragraph, index) => (
                <p key={index}>{t(paragraph)}</p>
              ))}
            </div>
            <p className="mt-10 max-w-[30ch] border-s border-accent/60 ps-5 text-[clamp(18px,2.2vw,26px)] leading-[1.35] text-ink">
              {t(ui.about.philosophy)}
            </p>
          </div>

          <div>
            <div className="grid grid-cols-2 border border-hairline bg-canvas/50">
              {ui.about.metrics.map((metric, index) => (
                <div
                  key={index}
                  className={[
                    "p-5 sm:p-7",
                    index % 2 === 0 ? "border-e border-hairline" : "",
                    index < 2 ? "border-b border-hairline" : "",
                  ].join(" ")}
                >
                  <p className="font-sans text-[clamp(26px,3vw,38px)] font-medium leading-none tracking-[-0.02em] text-ink">
                    {t(metric.value)}
                  </p>
                  <p className="eyebrow mt-3 text-secondary">{t(metric.label)}</p>
                </div>
              ))}
            </div>

            <div className="mt-12">
              <p className="eyebrow">{t(ui.about.festivalsTitle)}</p>
              <ul className="mt-4 border-y border-hairline">
                {ui.about.festivals.map((festival) => (
                  <li
                    key={festival.name}
                    className="flex items-center gap-4 border-b border-hairline py-4 last:border-b-0"
                  >
                    <LaurelMark className="h-7 w-7 shrink-0 text-muted" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">{festival.name}</p>
                      <p className="mt-0.5 text-xs text-muted">{t(festival.place)}</p>
                    </div>
                    <span className="font-mono text-[10px] tracking-label text-muted">
                      {festival.year}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-7 border-t border-hairline pt-9 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">{t(ui.about.contactTitle)}</p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-secondary">
              {t(ui.about.contactBody)}
            </p>
          </div>
          <a
            href={`mailto:${site.email}`}
            className="group inline-flex items-center gap-2 border-b border-ink/30 pb-1.5 text-lg text-ink transition hover:border-accent hover:text-accent sm:text-xl"
          >
            {site.email}
            <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>
    </Overlay>
  );
}

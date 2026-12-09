"use client";

import { useLanguage } from "@/context/LanguageContext";
import { site, ui } from "@/data/site";
import Overlay from "./Overlay";

type ContactOverlayProps = {
  open: boolean;
  onClose: () => void;
};

export default function ContactOverlay({ open, onClose }: ContactOverlayProps) {
  const { t, isRtl } = useLanguage();

  return (
    <Overlay open={open} onClose={onClose} label={t(ui.contact.title)}>
      <div className="mx-auto w-full max-w-6xl px-5 pb-24 sm:px-8">
        <p className="eyebrow">{t(ui.contact.eyebrow)}</p>
        <h2 className="mt-4 text-[clamp(22px,2.4vw,32px)] font-medium leading-tight tracking-[-0.02em] text-ink">
          {t(ui.contact.title)}
        </h2>
        <p
          className={
            isRtl
              ? "mt-4 max-w-xl text-[14px] leading-[1.8] text-secondary"
              : "mt-4 max-w-xl text-[13px] leading-[1.75] text-secondary"
          }
        >
          {t(ui.contact.body)}
        </p>

        <div className="mt-14 grid gap-12 md:grid-cols-2 md:gap-20">
          <div>
            <p className="eyebrow text-muted">{t(ui.contact.inquiryLabel)}</p>
            <ul className="mt-5 space-y-3">
              {ui.contact.inquiryTypes.map((type, index) => (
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
            <p className="eyebrow text-muted">{t(ui.contact.emailLabel)}</p>
            <a
              href={`mailto:${site.email}`}
              className="mt-4 inline-block max-w-full break-all border-b border-ink/30 pb-1 text-[clamp(16px,2vw,24px)] font-medium leading-tight tracking-[-0.01em] text-ink transition-colors hover:border-ink"
            >
              {site.email}
            </a>
            <p className={isRtl ? "mt-6 text-[12px] text-muted" : "mt-6 text-[11px] text-muted"}>
              {t(ui.contact.response)}
            </p>
          </div>
        </div>
      </div>
    </Overlay>
  );
}

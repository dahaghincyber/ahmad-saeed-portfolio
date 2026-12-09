"use client";

import { useLanguage } from "@/context/LanguageContext";
import { site, ui } from "@/data/site";
import Overlay from "./Overlay";
import { ArrowUpRight } from "./icons";

type ContactOverlayProps = {
  open: boolean;
  onClose: () => void;
};

export default function ContactOverlay({ open, onClose }: ContactOverlayProps) {
  const { t } = useLanguage();

  return (
    <Overlay open={open} onClose={onClose} label={t(ui.contact.title)} tone="centered">
      <div className="mx-auto w-full max-w-3xl px-5 pb-24 sm:px-8">
        <p className="eyebrow">{t(ui.contact.eyebrow)}</p>
        <h2 className="title-xl mt-4">{t(ui.contact.title)}</h2>
        <p className="mt-6 max-w-xl text-[15px] leading-[1.75] text-secondary md:text-base">
          {t(ui.contact.body)}
        </p>

        <a
          href={`mailto:${site.email}`}
          className="group mt-10 inline-flex max-w-full items-baseline gap-3 border-b border-ink/25 pb-2 text-[clamp(20px,5vw,40px)] font-medium leading-none tracking-[-0.02em] text-ink transition hover:border-accent hover:text-accent"
        >
          <span className="break-all">{site.email}</span>
          <ArrowUpRight className="h-5 w-5 shrink-0 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>

        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-hairline pt-6">
          <p className="eyebrow text-muted">{t(ui.contact.response)}</p>
          <p className="text-xs text-muted">{t(site.role)}</p>
        </div>
      </div>
    </Overlay>
  );
}

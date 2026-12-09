"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { ui } from "@/data/site";

export default function NotFoundContent() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow text-muted">{t(ui.notFound.eyebrow)}</p>
      <h1 className="mt-5 text-[clamp(36px,7vw,80px)] font-medium leading-none tracking-[-0.03em] text-ink">
        {t(ui.notFound.title)}
      </h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-secondary">
        {t(ui.notFound.body)}
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[10px] font-medium uppercase tracking-label text-canvas transition hover:bg-accent"
      >
        {t(ui.notFound.cta)}
      </Link>
    </div>
  );
}

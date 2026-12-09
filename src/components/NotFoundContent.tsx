"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { ui } from "@/data/site";
import { cn } from "@/lib/cn";

export default function NotFoundContent() {
  const { t, isRtl } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 pt-16 text-center">
      <p className="eyebrow text-muted">{t(ui.notFound.eyebrow)}</p>
      <h1 className="mt-5 text-[clamp(30px,4.6vw,52px)] font-medium leading-none tracking-[-0.03em] text-ink">
        {t(ui.notFound.title)}
      </h1>
      <p className="mt-5 max-w-md text-[13px] leading-[1.75] text-secondary">
        {t(ui.notFound.body)}
      </p>
      <Link
        href="/"
        className={cn(
          "mt-8 border-b border-ink/30 pb-1 text-ink transition-colors hover:border-ink",
          isRtl ? "text-[13px]" : "text-[10px] uppercase tracking-[0.12em]",
        )}
      >
        {t(ui.notFound.cta)}
      </Link>
    </div>
  );
}

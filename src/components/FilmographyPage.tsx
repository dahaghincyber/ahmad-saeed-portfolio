"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useContent } from "@/context/ContentContext";
import { useLanguage } from "@/context/LanguageContext";
import { ui } from "@/data/site";
import type { Category } from "@/data/types";
import { cn } from "@/lib/cn";
import { ArrowUpRight } from "./icons";

type Filter = "all" | Category;

const filters: Filter[] = ["all", "reality", "drama", "documentary"];

const projectSlugs: Record<string, string> = {
  "No-Return Flight": "no-return-flight",
  "Bad Safar": "bad-safar",
  "Let's Build": "lets-build",
  Ziyafet: "ziyafet",
  "Karsaz & Karouya": "karsaz",
  Karsaz: "karsaz",
  Karouya: "karsaz",
  Alderee: "alderee",
  Maher: "maher",
  "Mr. Judge": "mr-judge",
  "Our Home": "our-home",
  "Our Home (Seasons 9–14)": "our-home",
  "Bride of the Flood": "bride-of-the-flood",
};

export default function FilmographyPage() {
  const { content } = useContent();
  const filmography = content.filmography;
  const { t, isRtl } = useLanguage();
  const [filter, setFilter] = useState<Filter>("all");

  const rows = useMemo(
    () =>
      filter === "all"
        ? filmography
        : filmography.filter((entry) => entry.category === filter),
    [filter, filmography],
  );

  const filterLabel = (value: Filter) =>
    value === "all" ? ui.filmography.filters.all : ui.filmography.filters[value];

  return (
    <div className="bg-[var(--bg)] px-4 pb-24 text-[var(--ink)] sm:px-6 lg:px-10">
      <header className="mx-auto max-w-[1500px] pb-10 pt-28 lg:pb-14 lg:pt-32">
        <p className="eyebrow text-secondary">{t(ui.filmography.eyebrow)}</p>
        <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="title-xl">{t(ui.filmography.title)}</h1>
          <p
            className={cn(
              "max-w-sm leading-[1.75] text-secondary",
              isRtl ? "text-[14px]" : "text-[13px]",
            )}
          >
            {t(ui.filmography.intro)}
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-[1500px] py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5" role="group" aria-label={t(ui.filmography.title)}>
            {filters.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                aria-pressed={filter === value}
                className={cn(
                  "tag px-0 py-1 transition-colors duration-300",
                  filter === value
                    ? "text-ink"
                    : "text-muted hover:text-secondary",
                )}
              >
                {t(filterLabel(value))}
              </button>
            ))}
          </div>
          <p className="eyebrow text-muted">
            {String(rows.length).padStart(2, "0")} {t(ui.filmography.count)}
          </p>
        </div>

        <div className="mt-8 hidden border-t border-hairline md:block">
          <table className="w-full table-fixed border-collapse text-start">
            <colgroup>
              <col style={{ width: "8%" }} />
              <col style={{ width: "27%" }} />
              <col style={{ width: "18%" }} />
              <col style={{ width: "17%" }} />
              <col style={{ width: "10%" }} />
              <col style={{ width: "20%" }} />
            </colgroup>
            <thead>
              <tr className="border-b border-hairline">
                <th className="eyebrow py-3 pe-4 text-start font-normal text-muted">
                  {t(ui.filmography.columns.year)}
                </th>
                <th className="eyebrow py-3 pe-6 text-start font-normal text-muted">
                  {t(ui.filmography.columns.title)}
                </th>
                <th className="eyebrow py-3 pe-4 text-start font-normal text-muted">
                  {t(ui.filmography.columns.role)}
                </th>
                <th className="eyebrow py-3 pe-4 text-start font-normal text-muted">
                  {t(ui.filmography.columns.format)}
                </th>
                <th className="eyebrow py-3 pe-4 text-start font-normal text-muted">
                  {t(ui.filmography.columns.episodes)}
                </th>
                <th className="eyebrow py-3 text-start font-normal text-muted">
                  {t(ui.filmography.columns.notes)}
                </th>
              </tr>
            </thead>
            <tbody key={filter} className="animate-fade-up">
              {rows.map((entry, idx) => {
                const slug = entry.projectSlug || projectSlugs[entry.title.en];
                return (
                <tr
                  key={entry.id || `${entry.year}-${entry.title.en}-${idx}`}
                  className="group border-b border-hairline transition-colors hover:bg-surface/70"
                >
                  <td className="py-4 pe-4 align-baseline">
                    <span className="font-mono text-[11px] tracking-[0.08em] text-muted">
                      {entry.year}
                    </span>
                  </td>
                  <td className="py-4 pe-6 align-baseline">
                    {slug ? (
                      <Link
                        href={`/projects/${slug}/`}
                        className="group/title inline-flex items-baseline gap-1.5 text-[15px] font-medium leading-snug text-ink transition-opacity hover:opacity-60"
                      >
                        {t(entry.title)}
                        <ArrowUpRight className="h-3 w-3 shrink-0 text-muted transition group-hover/title:opacity-60" />
                      </Link>
                    ) : (
                      <span className="text-[15px] font-medium leading-snug text-ink">
                        {t(entry.title)}
                      </span>
                    )}
                  </td>
                  <td
                    className={cn(
                      "py-4 pe-4 align-baseline text-secondary",
                      isRtl ? "text-[13px] leading-relaxed" : "text-xs",
                    )}
                  >
                    {t(entry.role)}
                  </td>
                  <td
                    className={cn(
                      "py-4 pe-4 align-baseline text-secondary",
                      isRtl ? "text-[13px] leading-relaxed" : "text-xs",
                    )}
                  >
                    {t(entry.format)}
                  </td>
                  <td className="py-4 pe-4 align-baseline">
                    <span className={cn("font-mono text-secondary", isRtl ? "text-[12px]" : "text-[11px]")}>
                      {t(entry.episodes)}
                    </span>
                  </td>
                  <td
                    className={cn(
                      "py-4 align-baseline leading-relaxed text-muted",
                      isRtl ? "text-[13px]" : "text-xs",
                    )}
                  >
                    {t(entry.notes)}
                  </td>
                </tr>
                );
              })}
              {!rows.length && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-muted">
                    {t(ui.filmography.empty)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <ul key={filter} className="mt-6 divide-y divide-hairline md:hidden">
          {rows.map((entry, idx) => {
            const slug = entry.projectSlug || projectSlugs[entry.title.en];
            return (
            <li key={entry.id || `${entry.year}-${entry.title.en}-${idx}`} className="py-5">
              <div>
                <p className="font-mono text-[10px] tracking-[0.12em] text-muted">
                  {entry.year}
                  <span className="mx-2">/</span>
                  {t(entry.format)}
                </p>
                <h2 className="mt-2 text-[17px] font-medium leading-snug text-ink">
                  {slug ? (
                    <Link
                      href={`/projects/${slug}/`}
                      className="group/title inline-flex items-baseline gap-1.5 transition-opacity hover:opacity-60"
                    >
                      {t(entry.title)}
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted transition group-hover/title:opacity-60" />
                    </Link>
                  ) : (
                    t(entry.title)
                  )}
                </h2>
                <p className={cn("mt-1 text-secondary", isRtl ? "text-[13px]" : "text-xs")}>
                  {t(entry.role)}
                  <span className="mx-2">·</span>
                  {t(entry.episodes)}
                </p>
              </div>
              <p className={cn("mt-3 leading-relaxed text-muted", isRtl ? "text-[13px]" : "text-xs")}>
                {t(entry.notes)}
              </p>
            </li>
            );
          })}
          {!rows.length && (
            <li className="py-12 text-center text-sm text-muted">
              {t(ui.filmography.empty)}
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { filmography } from "@/data/filmography";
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
  Alderee: "alderee",
  Maher: "maher",
  "Mr. Judge": "mr-judge",
  "Our Home": "our-home",
  "Bride of the Flood": "bride-of-the-flood",
};

export default function FilmographyPage() {
  const { t } = useLanguage();
  const [filter, setFilter] = useState<Filter>("all");

  const rows = useMemo(
    () =>
      filter === "all"
        ? filmography
        : filmography.filter((entry) => entry.category === filter),
    [filter],
  );

  const filterLabel = (value: Filter) =>
    value === "all" ? ui.filmography.filters.all : ui.filmography.filters[value];

  return (
    <div className="px-4 sm:px-6 lg:px-10">
      <header className="mx-auto max-w-[1500px] border-b border-hairline pb-10 pt-10 lg:pb-14 lg:pt-16">
        <p className="eyebrow text-secondary">{t(ui.filmography.eyebrow)}</p>
        <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="title-xl">{t(ui.filmography.title)}</h1>
          <p className="max-w-sm text-sm leading-relaxed text-secondary">
            {t(ui.filmography.intro)}
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-[1500px] py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t(ui.filmography.title)}>
            {filters.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                aria-pressed={filter === value}
                className={cn(
                  "tag rounded-full border px-3.5 py-1.5 transition-colors duration-300",
                  filter === value
                    ? "border-ink bg-ink text-canvas"
                    : "border-hairline text-muted hover:border-ink/30 hover:text-ink",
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

        <div className="mt-8 hidden overflow-x-auto border-t border-hairline md:block">
          <table className="w-full min-w-[860px] border-collapse text-start">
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
              {rows.map((entry) => (
                <tr
                  key={`${entry.year}-${entry.title.en}`}
                  className="group border-b border-hairline transition-colors hover:bg-surface/70"
                >
                  <td className="py-4 pe-4 align-baseline">
                    <span className="font-mono text-[11px] tracking-[0.08em] text-muted">
                      {entry.year}
                    </span>
                  </td>
                  <td className="py-4 pe-6 align-baseline">
                    {projectSlugs[entry.title.en] ? (
                      <Link
                        href={`/projects/${projectSlugs[entry.title.en]}/`}
                        className="group/title inline-flex items-baseline gap-1.5 text-[15px] font-medium leading-snug text-ink transition hover:text-accent"
                      >
                        {t(entry.title)}
                        <ArrowUpRight className="h-3 w-3 shrink-0 text-muted transition group-hover/title:text-accent" />
                      </Link>
                    ) : (
                      <span className="text-[15px] font-medium leading-snug text-ink">
                        {t(entry.title)}
                      </span>
                    )}
                  </td>
                  <td className="py-4 pe-4 align-baseline text-xs text-secondary">
                    {t(entry.role)}
                  </td>
                  <td className="py-4 pe-4 align-baseline text-xs text-secondary">
                    {t(entry.format)}
                  </td>
                  <td className="py-4 pe-4 align-baseline">
                    <span className="font-mono text-[11px] text-secondary">
                      {t(entry.episodes)}
                    </span>
                  </td>
                  <td className="py-4 align-baseline text-xs leading-relaxed text-muted">
                    {t(entry.notes)}
                  </td>
                </tr>
              ))}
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

        <ul key={filter} className="mt-6 divide-y divide-hairline border-y border-hairline md:hidden">
          {rows.map((entry) => (
            <li key={`${entry.year}-${entry.title.en}`} className="py-5">
              <div>
                <p className="font-mono text-[10px] tracking-[0.12em] text-muted">
                  {entry.year}
                  <span className="mx-2">/</span>
                  {t(entry.format)}
                </p>
                <h2 className="mt-2 text-[17px] font-medium leading-snug text-ink">
                  {projectSlugs[entry.title.en] ? (
                    <Link
                      href={`/projects/${projectSlugs[entry.title.en]}/`}
                      className="group/title inline-flex items-baseline gap-1.5 transition hover:text-accent"
                    >
                      {t(entry.title)}
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted transition group-hover/title:text-accent" />
                    </Link>
                  ) : (
                    t(entry.title)
                  )}
                </h2>
                <p className="mt-1 text-xs text-secondary">
                  {t(entry.role)}
                  <span className="mx-2">·</span>
                  {t(entry.episodes)}
                </p>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted">{t(entry.notes)}</p>
            </li>
          ))}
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

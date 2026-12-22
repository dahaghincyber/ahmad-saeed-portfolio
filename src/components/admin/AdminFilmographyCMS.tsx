"use client";

import { useEffect, useState } from "react";
import { useContent } from "@/context/ContentContext";
import { faCopy } from "@/data/fa";
import type { Category, ContentOverrides, FilmographyEntry, Localized } from "@/data/types";
import { cn } from "@/lib/cn";

type EditLang = "fa" | "en" | "ar";

const LANG_TABS: Array<{ id: EditLang; label: string; dir: "rtl" | "ltr" }> = [
  { id: "fa", label: "فارسی", dir: "rtl" },
  { id: "en", label: "English", dir: "ltr" },
  { id: "ar", label: "العربية", dir: "rtl" },
];

const INPUT_CLS =
  "w-full border border-[var(--hairline)] bg-transparent px-2.5 py-1.5 text-[12px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink)] focus:outline-none";

function getLoc(loc: Localized | undefined, lang: EditLang) {
  if (!loc) return "";
  if (lang === "fa") return loc.fa ?? faCopy[loc.en] ?? "";
  return loc[lang] ?? "";
}

function setLoc(loc: Localized | undefined, lang: EditLang, value: string): Localized {
  const next: Localized = {
    en: loc?.en ?? "",
    ar: loc?.ar ?? "",
    fa: loc?.fa ?? faCopy[loc?.en ?? ""] ?? "",
  };
  next[lang] = value;
  return next;
}

export default function AdminFilmographyCMS({
  onUnauthorized,
}: {
  onUnauthorized: () => void;
}) {
  const { content, applyOverrides } = useContent();
  const [editLang, setEditLang] = useState<EditLang>("fa");
  const [entries, setEntries] = useState<FilmographyEntry[]>([]);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    setEntries(JSON.parse(JSON.stringify(content.filmography)) as FilmographyEntry[]);
    setDirty(false);
  }, [content.filmography]);

  const updateEntry = (idx: number, patch: Partial<FilmographyEntry>) => {
    setEntries((prev) => prev.map((e, i) => (i === idx ? { ...e, ...patch } : e)));
    setDirty(true);
    setMessage(null);
  };

  const addEntry = () => {
    setEntries((prev) => [
      {
        id: `entry-${Date.now()}`,
        year: String(new Date().getFullYear()),
        category: "documentary",
        title: { en: "New Work", ar: "عمل جديد", fa: "اثر جدید" },
        role: { en: "Producer", ar: "منتج", fa: "تهیه‌کننده" },
        format: { en: "Documentary", ar: "وثائقي", fa: "مستند" },
        episodes: { en: "1×45′", ar: "1×45′", fa: "۱×۴۵ دقیقه" },
        notes: { en: "", ar: "", fa: "" },
      },
      ...prev,
    ]);
    setDirty(true);
    setMessage(null);
  };

  const moveEntry = (from: number, to: number) => {
    if (to < 0 || to >= entries.length) return;
    setEntries((prev) => {
      const next = prev.slice();
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    setDirty(true);
  };

  const removeEntry = (idx: number) => {
    if (!window.confirm("این اثر از جدول فیلموگرافی حذف شود؟")) return;
    setEntries((prev) => prev.filter((_, i) => i !== idx));
    setDirty(true);
  };

  const handleConvertToProject = async (idx: number) => {
    const entry = entries[idx];
    if (!entry || entry.projectSlug) return;
    const baseSlug = String(entry.title.en || entry.id || "project")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || `work-${Date.now()}`;
    if (!window.confirm(`برای «${getLoc(entry.title, "fa") || entry.title.en}» یک صفحه پروژه اختصاصی (/projects/${baseSlug}/) ایجاد شود؟`)) {
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const createRes = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: baseSlug,
          year: entry.year || String(new Date().getFullYear()),
          category: entry.category,
          featuredOnHome: true,
          title: entry.title,
          role: entry.role,
          format: entry.format,
          episodes: entry.episodes,
          logline: entry.notes,
        }),
      });
      if (createRes.status === 401) {
        onUnauthorized();
        return;
      }
      const createJson = (await createRes.json()) as {
        slug?: string;
        content?: ContentOverrides;
        message?: string;
      };
      if (!createRes.ok || !createJson.slug) {
        throw new Error(createJson.message || "خطا در تبدیل اثر به پروژه.");
      }
      const updatedEntries = entries.map((item, i) =>
        i === idx ? { ...item, projectSlug: createJson.slug } : item,
      );
      const saveRes = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filmography: updatedEntries }),
      });
      if (saveRes.ok) {
        const saveJson = (await saveRes.json()) as { content?: ContentOverrides };
        if (saveJson.content) applyOverrides(saveJson.content);
      } else if (createJson.content) {
        applyOverrides(createJson.content);
      }
      setEntries(updatedEntries);
      setDirty(false);
      setMessage({
        kind: "ok",
        text: `صفحه پروژه /projects/${createJson.slug}/ ساخته شد و به این ردیف لینک گردید.`,
      });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا." });
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filmography: entries }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { ok?: boolean; content?: ContentOverrides; message?: string };
      if (!res.ok || !json.content) throw new Error(json.message || "خطا در ذخیره فیلموگرافی.");
      applyOverrides(json.content);
      setDirty(false);
      setMessage({ kind: "ok", text: "فیلموگرافی ذخیره شد و بلافاصله روی سایت اعمال می‌شود." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در ذخیره." });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm("فهرست فیلموگرافی به نسخه پیش‌فرض بازگردانده شود؟")) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "filmography" }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { content?: ContentOverrides; message?: string };
      if (!res.ok || !json.content) throw new Error(json.message || "خطا در بازنشانی.");
      applyOverrides(json.content);
      setDirty(false);
      setMessage({ kind: "ok", text: "فیلموگرافی به پیش‌فرض بازگردانده شد." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا." });
    } finally {
      setSaving(false);
    }
  };

  const dir = editLang === "en" ? "ltr" : "rtl";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--hairline)] bg-[var(--surface)]/50 p-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-[14px] font-medium">
            مدیریت فیلموگرافی ({new Intl.NumberFormat("fa-IR").format(entries.length)} اثر)
          </h2>
          <div className="flex items-center gap-1">
            {LANG_TABS.map((lt) => (
              <button
                key={lt.id}
                type="button"
                onClick={() => setEditLang(lt.id)}
                className={cn(
                  "border px-2.5 py-1 text-[11px]",
                  editLang === lt.id
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                    : "border-[var(--hairline)] text-[var(--ink-secondary)] hover:border-[var(--ink)]",
                )}
              >
                {lt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={addEntry}
            className="border border-[var(--ink)] px-3 py-1.5 text-[12px] hover:bg-[var(--ink)] hover:text-[var(--bg)]"
          >
            + افزودن اثر جدید
          </button>
          <a
            href="/filmography/"
            target="_blank"
            rel="noopener noreferrer"
            className="border border-[var(--hairline)] px-3 py-1.5 text-[12px] text-[var(--ink-secondary)] hover:border-[var(--ink)]"
          >
            مشاهده صفحه ↗
          </a>
          <button
            type="button"
            onClick={() => void handleReset()}
            className="border border-[var(--hairline)] px-3 py-1.5 text-[12px] text-[var(--ink-secondary)] hover:border-red-500 hover:text-red-500"
          >
            پیش‌فرض
          </button>
          <button
            type="button"
            disabled={!dirty || saving}
            onClick={() => void handleSave()}
            className={cn(
              "border px-4 py-1.5 text-[12px] font-medium",
              dirty
                ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)] hover:opacity-85"
                : "cursor-not-allowed border-[var(--hairline)] text-[var(--ink-muted)]",
            )}
          >
            {saving ? "در حال ذخیره…" : dirty ? "ذخیره تغییرات *" : "ذخیره‌شده"}
          </button>
        </div>
      </div>

      {message && (
        <div
          className={cn(
            "border p-3 text-[12.5px]",
            message.kind === "ok"
              ? "border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400",
          )}
        >
          {message.text}
        </div>
      )}

      <div className="space-y-3">
        {entries.map((entry, idx) => (
          <div key={entry.id || idx} className="border border-[var(--hairline)] p-3.5">
            <div className="grid gap-2.5 md:grid-cols-[80px_130px_1.2fr_1fr_1fr_100px]">
              <input
                dir="ltr"
                type="text"
                placeholder="سال"
                value={entry.year}
                onChange={(e) => updateEntry(idx, { year: e.target.value })}
                className={INPUT_CLS}
              />
              <select
                value={entry.category}
                onChange={(e) => updateEntry(idx, { category: e.target.value as Category })}
                className={INPUT_CLS}
              >
                <option value="reality">واقع‌نما</option>
                <option value="drama">سریال</option>
                <option value="documentary">مستند</option>
              </select>
              <input
                dir={dir}
                type="text"
                placeholder="عنوان اثر"
                value={getLoc(entry.title, editLang)}
                onChange={(e) =>
                  updateEntry(idx, { title: setLoc(entry.title, editLang, e.target.value) })
                }
                className={INPUT_CLS}
              />
              <input
                dir={dir}
                type="text"
                placeholder="سمت"
                value={getLoc(entry.role, editLang)}
                onChange={(e) =>
                  updateEntry(idx, { role: setLoc(entry.role, editLang, e.target.value) })
                }
                className={INPUT_CLS}
              />
              <input
                dir={dir}
                type="text"
                placeholder="قالب / فرمت"
                value={getLoc(entry.format, editLang)}
                onChange={(e) =>
                  updateEntry(idx, { format: setLoc(entry.format, editLang, e.target.value) })
                }
                className={INPUT_CLS}
              />
              <input
                dir={dir}
                type="text"
                placeholder="قسمت/مدت"
                value={getLoc(entry.episodes, editLang)}
                onChange={(e) =>
                  updateEntry(idx, { episodes: setLoc(entry.episodes, editLang, e.target.value) })
                }
                className={INPUT_CLS}
              />
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <div className="min-w-[200px] flex-1">
                <input
                  dir={dir}
                  type="text"
                  placeholder="توضیحات کوتاه / جشنواره"
                  value={getLoc(entry.notes, editLang)}
                  onChange={(e) =>
                    updateEntry(idx, { notes: setLoc(entry.notes, editLang, e.target.value) })
                  }
                  className={INPUT_CLS}
                />
              </div>
              <select
                value={entry.projectSlug || ""}
                onChange={(e) =>
                  updateEntry(idx, { projectSlug: e.target.value || undefined })
                }
                className="w-44 border border-[var(--hairline)] bg-transparent px-2 py-1.5 text-[11.5px] focus:border-[var(--ink)] focus:outline-none"
              >
                <option value="">بدون لینک پروژه</option>
                {content.projects.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    لینک: {getLoc(p.title, "fa") || p.title.en}
                  </option>
                ))}
              </select>
              {!entry.projectSlug && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleConvertToProject(idx)}
                  className="border border-[var(--ink)]/50 px-2 py-1 text-[10.5px] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)] disabled:opacity-40"
                >
                  تبدیل به صفحه پروژه
                </button>
              )}
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveEntry(idx, idx - 1)}
                className="border border-[var(--hairline)] px-2 py-1 text-[11px] hover:border-[var(--ink)] disabled:opacity-30"
              >
                ↑
              </button>
              <button
                type="button"
                disabled={idx === entries.length - 1}
                onClick={() => moveEntry(idx, idx + 1)}
                className="border border-[var(--hairline)] px-2 py-1 text-[11px] hover:border-[var(--ink)] disabled:opacity-30"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => removeEntry(idx)}
                className="border border-[var(--hairline)] px-2.5 py-1 text-[11px] text-red-500 hover:border-red-500"
              >
                حذف
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

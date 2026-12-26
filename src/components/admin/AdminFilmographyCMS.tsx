"use client";

import { useEffect, useState } from "react";
import { useContent } from "@/context/ContentContext";
import type { Category, ContentOverrides, FilmographyEntry, Localized } from "@/data/types";
import { cn } from "@/lib/cn";
import {
  ADMIN_LANG_TABS,
  AdminField,
  AdminLangTabs,
  AdminMessage,
  AdminSaveBar,
  type EditLang,
} from "./AdminUI";

const CATEGORY_LABELS: Record<Category, string> = {
  reality: "واقع‌نما",
  drama: "سریال",
  documentary: "مستند",
};

function getLoc(loc: Localized | undefined, lang: EditLang) {
  if (!loc) return "";
  return loc[lang] ?? "";
}

function setLoc(loc: Localized | undefined, lang: EditLang, value: string): Localized {
  const next: Localized = {
    en: loc?.en ?? "",
    ar: loc?.ar ?? "",
    fa: loc?.fa ?? "",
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
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    setEntries(JSON.parse(JSON.stringify(content.filmography)) as FilmographyEntry[]);
    setDirty(false);
  }, [content.filmography]);

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenIndex(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex]);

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
    setOpenIndex(0);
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
    if (openIndex === from) setOpenIndex(to);
    else if (openIndex !== null) {
      if (from < openIndex && to >= openIndex) setOpenIndex(openIndex - 1);
      else if (from > openIndex && to <= openIndex) setOpenIndex(openIndex + 1);
    }
    setDirty(true);
  };

  const removeEntry = (idx: number) => {
    if (!window.confirm("این اثر از جدول فیلموگرافی حذف شود؟")) return;
    setEntries((prev) => prev.filter((_, i) => i !== idx));
    if (openIndex === idx) setOpenIndex(null);
    else if (openIndex !== null && openIndex > idx) setOpenIndex(openIndex - 1);
    setDirty(true);
    setMessage(null);
  };

  const handleConvertToProject = async (idx: number) => {
    const entry = entries[idx];
    if (!entry || entry.projectSlug) return;
    const baseSlug =
      String(entry.title.en || entry.id || "project")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40) || `work-${Date.now()}`;
    if (
      !window.confirm(
        `برای «${getLoc(entry.title, "fa") || entry.title.en}» یک صفحه پروژه اختصاصی (/projects/${baseSlug}/) ایجاد شود؟`,
      )
    ) {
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
      window.dispatchEvent(new Event("admin-storage-updated"));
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
      window.dispatchEvent(new Event("admin-storage-updated"));
      setMessage({ kind: "ok", text: "فیلموگرافی ذخیره شد و بلافاصله روی سایت اعمال می‌شود." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در ذخیره." });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEntries(JSON.parse(JSON.stringify(content.filmography)) as FilmographyEntry[]);
    setDirty(false);
    setMessage(null);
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
      setOpenIndex(null);
      window.dispatchEvent(new Event("admin-storage-updated"));
      setMessage({ kind: "ok", text: "فیلموگرافی به پیش‌فرض بازگردانده شد." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا." });
    } finally {
      setSaving(false);
    }
  };

  const dir = editLang === "en" ? "ltr" : "rtl";
  const drawerEntry = openIndex !== null ? entries[openIndex] : null;
  const faFmt = new Intl.NumberFormat("fa-IR");

  return (
    <div className="space-y-5">
      <div className="admin-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <h2 className="text-[14px] font-semibold text-[var(--admin-ink)]">
            مدیریت فیلموگرافی
            <span className="ms-2 text-[11.5px] font-normal text-[var(--admin-muted)]">
              {faFmt.format(entries.length)} اثر
            </span>
          </h2>
          <p className="mt-1 text-[11.5px] text-[var(--admin-muted)]">
            روی هر ردیف کلیک کنید تا ویرایشگر کشویی باز شود؛ زبان ویرایش را از بالای کشو تغییر دهید.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={addEntry} className="admin-btn admin-btn-primary">
            + افزودن اثر
          </button>
          <a
            href="/fa/filmography/"
            target="_blank"
            rel="noopener noreferrer"
            className="admin-btn"
          >
            مشاهده صفحه ↗
          </a>
          <button type="button" onClick={() => void handleReset()} className="admin-btn">
            پیش‌فرض
          </button>
        </div>
      </div>

      <AdminMessage message={message} />

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-start text-[12.5px]">
            <thead>
              <tr className="bg-[var(--admin-inset)] text-[11px] text-[var(--admin-muted)]">
                <th className="px-4 py-3 text-start font-medium">سال</th>
                <th className="px-4 py-3 text-start font-medium">عنوان</th>
                <th className="px-4 py-3 text-start font-medium">دسته</th>
                <th className="px-4 py-3 text-start font-medium">قسمت</th>
                <th className="px-4 py-3 text-start font-medium">پروژه متصل</th>
                <th className="px-4 py-3 text-start font-medium">ترتیب و عملیات</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, idx) => {
                const linked = entry.projectSlug
                  ? content.projects.find((p) => p.slug === entry.projectSlug)
                  : undefined;
                return (
                  <tr
                    key={entry.id || idx}
                    onClick={() => {
                      setOpenIndex(idx);
                      setMessage(null);
                    }}
                    className={cn(
                      "cursor-pointer border-t border-[var(--admin-line)] transition-colors hover:bg-[var(--admin-hover)]",
                      openIndex === idx && "bg-[var(--admin-hover)]",
                    )}
                  >
                    <td className="px-4 py-3 font-mono text-[11.5px] text-[var(--admin-ink-2)]" dir="ltr">
                      {entry.year}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[var(--admin-ink)]">
                        {entry.title.fa || entry.title.en || "—"}
                      </div>
                      {entry.title.en && entry.title.fa && entry.title.en !== entry.title.fa && (
                        <div className="mt-0.5 text-[10.5px] text-[var(--admin-muted)]" dir="ltr">
                          {entry.title.en}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="admin-pill">{CATEGORY_LABELS[entry.category]}</span>
                    </td>
                    <td className="px-4 py-3 text-[var(--admin-ink-2)]">
                      {entry.episodes.fa || entry.episodes.en || "—"}
                    </td>
                    <td className="px-4 py-3 text-[var(--admin-ink-2)]">
                      {linked ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          {linked.title.fa || linked.title.en}
                        </span>
                      ) : entry.projectSlug ? (
                        <span className="font-mono text-[11px]">{entry.projectSlug}</span>
                      ) : (
                        <span className="text-[var(--admin-muted)]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveEntry(idx, idx - 1)}
                          title="انتقال به بالا"
                          className="admin-btn h-7 w-7 px-0 py-0"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={idx === entries.length - 1}
                          onClick={() => moveEntry(idx, idx + 1)}
                          title="انتقال به پایین"
                          className="admin-btn h-7 w-7 px-0 py-0"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => setOpenIndex(idx)}
                          className="admin-btn h-7 px-2 py-0 text-[11px]"
                        >
                          ویرایش
                        </button>
                        <button
                          type="button"
                          onClick={() => removeEntry(idx)}
                          className="admin-btn admin-btn-danger h-7 px-2 py-0 text-[11px]"
                        >
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!entries.length && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-[12.5px] text-[var(--admin-muted)]">
                    هنوز اثری ثبت نشده است. با «+ افزودن اثر» شروع کنید.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-Over Editor Drawer */}
      {drawerEntry && openIndex !== null && (
        <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="ویرایش اثر">
          <button
            type="button"
            aria-label="بستن ویرایشگر"
            onClick={() => setOpenIndex(null)}
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
          />
          <aside className="admin-drawer-panel absolute inset-y-0 end-0 flex w-full max-w-[480px] flex-col border-s border-[var(--admin-line)] bg-[var(--admin-card)] shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--admin-line)] px-5 py-4">
              <div className="min-w-0">
                <p className="text-[10.5px] text-[var(--admin-muted)]">ویرایش اثر</p>
                <h3 className="mt-0.5 truncate text-[14px] font-semibold text-[var(--admin-ink)]">
                  {drawerEntry.title.fa || drawerEntry.title.en || "اثر جدید"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpenIndex(null)}
                aria-label="بستن"
                className="admin-btn h-8 w-8 px-0 py-0"
              >
                ×
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              <AdminLangTabs value={editLang} onChange={setEditLang} />
              <AdminField label={`عنوان اثر (${ADMIN_LANG_TABS.find((x) => x.id === editLang)?.label})`}>
                <input
                  dir={dir}
                  type="text"
                  value={getLoc(drawerEntry.title, editLang)}
                  onChange={(e) =>
                    updateEntry(openIndex, { title: setLoc(drawerEntry.title, editLang, e.target.value) })
                  }
                  className="admin-input"
                />
              </AdminField>
              <AdminField label="سمت / نقش">
                <input
                  dir={dir}
                  type="text"
                  value={getLoc(drawerEntry.role, editLang)}
                  onChange={(e) =>
                    updateEntry(openIndex, { role: setLoc(drawerEntry.role, editLang, e.target.value) })
                  }
                  className="admin-input"
                />
              </AdminField>
              <div className="grid grid-cols-2 gap-3">
                <AdminField label="قالب / فرمت">
                  <input
                    dir={dir}
                    type="text"
                    value={getLoc(drawerEntry.format, editLang)}
                    onChange={(e) =>
                      updateEntry(openIndex, {
                        format: setLoc(drawerEntry.format, editLang, e.target.value),
                      })
                    }
                    className="admin-input"
                  />
                </AdminField>
                <AdminField label="تعداد قسمت / مدت">
                  <input
                    dir={dir}
                    type="text"
                    value={getLoc(drawerEntry.episodes, editLang)}
                    onChange={(e) =>
                      updateEntry(openIndex, {
                        episodes: setLoc(drawerEntry.episodes, editLang, e.target.value),
                      })
                    }
                    className="admin-input"
                  />
                </AdminField>
              </div>
              <AdminField label={`توضیحات / جشنواره (${ADMIN_LANG_TABS.find((x) => x.id === editLang)?.label})`}>
                <textarea
                  dir={dir}
                  rows={3}
                  value={getLoc(drawerEntry.notes, editLang)}
                  onChange={(e) =>
                    updateEntry(openIndex, { notes: setLoc(drawerEntry.notes, editLang, e.target.value) })
                  }
                  className="admin-input"
                />
              </AdminField>

              <div className="grid grid-cols-2 gap-3">
                <AdminField label="سال">
                  <input
                    dir="ltr"
                    type="text"
                    value={drawerEntry.year}
                    onChange={(e) => updateEntry(openIndex, { year: e.target.value })}
                    className="admin-input"
                  />
                </AdminField>
                <AdminField label="دسته‌بندی">
                  <select
                    value={drawerEntry.category}
                    onChange={(e) => updateEntry(openIndex, { category: e.target.value as Category })}
                    className="admin-input"
                  >
                    <option value="reality">واقع‌نما</option>
                    <option value="drama">سریال</option>
                    <option value="documentary">مستند</option>
                  </select>
                </AdminField>
              </div>

              <AdminField label="پروژه متصل">
                <select
                  value={drawerEntry.projectSlug || ""}
                  onChange={(e) =>
                    updateEntry(openIndex, { projectSlug: e.target.value || undefined })
                  }
                  className="admin-input"
                >
                  <option value="">بدون لینک پروژه</option>
                  {content.projects.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.title.fa || p.title.en} {p.hidden ? "(مخفی)" : ""}
                    </option>
                  ))}
                </select>
              </AdminField>

              {!drawerEntry.projectSlug && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleConvertToProject(openIndex)}
                  className="admin-btn w-full"
                >
                  تبدیل این اثر به صفحه پروژه اختصاصی
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[var(--admin-line)] px-5 py-3.5">
              <button
                type="button"
                onClick={() => removeEntry(openIndex)}
                className="admin-btn admin-btn-danger"
              >
                حذف اثر
              </button>
              <button type="button" onClick={() => setOpenIndex(null)} className="admin-btn">
                بستن
              </button>
            </div>
          </aside>
        </div>
      )}

      <AdminSaveBar
        visible={dirty}
        saving={saving}
        onSave={() => void handleSave()}
        onCancel={handleCancel}
      />
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { useContent } from "@/context/ContentContext";
import { faCopy } from "@/data/fa";
import type { Category, ContentOverrides, Localized, Project } from "@/data/types";
import { cn } from "@/lib/cn";

type EditLang = "fa" | "en" | "ar";

const LANG_TABS: Array<{ id: EditLang; label: string; dir: "rtl" | "ltr" }> = [
  { id: "fa", label: "فارسی", dir: "rtl" },
  { id: "en", label: "English", dir: "ltr" },
  { id: "ar", label: "العربية", dir: "rtl" },
];

const INPUT_CLS =
  "w-full border border-[var(--hairline)] bg-transparent px-2.5 py-1.5 text-[12.5px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink)] focus:outline-none";

function getLocValue(loc: Localized | undefined, lang: EditLang): string {
  if (!loc) return "";
  if (lang === "fa") return loc.fa ?? faCopy[loc.en] ?? "";
  return loc[lang] ?? "";
}

function setLocValue(loc: Localized | undefined, lang: EditLang, value: string): Localized {
  const base: Localized = {
    en: loc?.en ?? "",
    ar: loc?.ar ?? "",
    fa: loc?.fa ?? faCopy[loc?.en ?? ""] ?? "",
  };
  base[lang] = value;
  return base;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export default function AdminProjectsCMS({
  onUnauthorized,
}: {
  onUnauthorized: () => void;
}) {
  const { content, featuredProjects, applyOverrides } = useContent();
  const [selectedSlug, setSelectedSlug] = useState(content.projects[0]?.slug || "alderee");
  const [editLang, setEditLang] = useState<EditLang>("fa");
  const [draft, setDraft] = useState<Project | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [togglingSlug, setTogglingSlug] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitleEn, setNewTitleEn] = useState("");
  const [newTitleFa, setNewTitleFa] = useState("");
  const [newTitleAr, setNewTitleAr] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newYear, setNewYear] = useState(String(new Date().getFullYear()));
  const [newCategory, setNewCategory] = useState<Category>("reality");
  const [newFeatured, setNewFeatured] = useState(true);
  const [newLoglineEn, setNewLoglineEn] = useState("");
  const [newLoglineFa, setNewLoglineFa] = useState("");
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const liveProject = useMemo(
    () => content.projects.find((p) => p.slug === selectedSlug) || content.projects[0],
    [content.projects, selectedSlug],
  );

  useEffect(() => {
    if (liveProject) {
      setDraft(JSON.parse(JSON.stringify(liveProject)) as Project);
      setDirty(false);
    }
  }, [liveProject]);

  const selectSlug = (slug: string) => {
    if (dirty && !window.confirm("تغییرات ذخیره‌نشده دارید. بدون ذخیره جابه‌جا شوید؟")) return;
    setSelectedSlug(slug);
    setMessage(null);
  };

  const updateField = <K extends keyof Project>(key: K, value: Project[K]) => {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
    setDirty(true);
    setMessage(null);
  };

  const updateLocField = (
    key:
      | "title"
      | "subtitle"
      | "tagline"
      | "logline"
      | "role"
      | "episodes"
      | "duration"
      | "format"
      | "broadcast",
    value: string,
  ) => {
    if (!draft) return;
    updateField(key, setLocValue(draft[key], editLang, value));
  };

  const handleToggleFeatured = async (proj: Project, nextVal: boolean) => {
    if (!nextVal && featuredProjects.length <= 1 && proj.featuredOnHome !== false) {
      setMessage({
        kind: "err",
        text: "حداقل یک پروژه باید در صفحه اصلی نمایش داده شود.",
      });
      return;
    }
    setTogglingSlug(proj.slug);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projects: {
            [proj.slug]: {
              featuredOnHome: nextVal,
            },
          },
        }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { content?: ContentOverrides; message?: string };
      if (!res.ok || !json.content) throw new Error(json.message || "خطا در تغییر وضعیت نمایش.");
      applyOverrides(json.content);
      setMessage({
        kind: "ok",
        text: nextVal
          ? `«${getLocValue(proj.title, "fa") || proj.title.en}» به صفحه اصلی اضافه شد.`
          : `«${getLocValue(proj.title, "fa") || proj.title.en}» از صفحه اصلی پنهان شد (صفحه اختصاصی آن همچنان فعال است).`,
      });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا." });
    } finally {
      setTogglingSlug(null);
    }
  };

  const handleMoveProject = async (idx: number, delta: -1 | 1) => {
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= content.projects.length) return;
    const reordered = content.projects.slice();
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);

    const patch: Record<string, Partial<Project>> = {};
    reordered.forEach((p, i) => {
      patch[p.slug] = { order: i + 1 };
    });

    setTogglingSlug(moved.slug);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projects: patch }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { content?: ContentOverrides; message?: string };
      if (!res.ok || !json.content) throw new Error(json.message || "خطا در تغییر ترتیب.");
      applyOverrides(json.content);
      setMessage({ kind: "ok", text: "ترتیب نمایش پروژه‌ها در صفحه اصلی ذخیره شد." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا." });
    } finally {
      setTogglingSlug(null);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = slugify(newSlug || newTitleEn);
    if (!slug || slug.length < 2) {
      setMessage({
        kind: "err",
        text: "لطفاً عنوان انگلیسی یا یک نامک (Slug) انگلیسی معتبر وارد کنید.",
      });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          year: newYear.trim() || String(new Date().getFullYear()),
          category: newCategory,
          featuredOnHome: newFeatured,
          title: {
            en: newTitleEn.trim() || slug,
            fa: newTitleFa.trim() || newTitleEn.trim() || slug,
            ar: newTitleAr.trim() || newTitleEn.trim() || slug,
          },
          logline: {
            en: newLoglineEn.trim(),
            fa: newLoglineFa.trim(),
            ar: newLoglineEn.trim(),
          },
        }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as {
        slug?: string;
        content?: ContentOverrides;
        message?: string;
      };
      if (!res.ok || !json.content || !json.slug) {
        throw new Error(json.message || "خطا در ایجاد پروژه جدید.");
      }
      applyOverrides(json.content);
      setSelectedSlug(json.slug);
      setShowCreate(false);
      setNewTitleEn("");
      setNewTitleFa("");
      setNewTitleAr("");
      setNewSlug("");
      setNewLoglineEn("");
      setNewLoglineFa("");
      setNewFeatured(true);
      setMessage({
        kind: "ok",
        text: `پروژه جدید (/projects/${json.slug}/) ساخته شد! اکنون می‌توانید متن‌ها و تصاویر گالری آن را کامل کنید.`,
      });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در ایجاد." });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCustom = async (proj: Project) => {
    if (!proj.custom) return;
    if (!window.confirm(`پروژه «${getLocValue(proj.title, "fa") || proj.title.en}» برای همیشه حذف شود؟`)) {
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/projects/${proj.slug}`, { method: "DELETE" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { content?: ContentOverrides; message?: string };
      if (!res.ok || !json.content) throw new Error(json.message || "خطا در حذف پروژه.");
      applyOverrides(json.content);
      setSelectedSlug(content.projects.find((p) => p.slug !== proj.slug)?.slug || "alderee");
      setMessage({ kind: "ok", text: "پروژه سفارشی حذف شد." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا." });
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projects: {
            [draft.slug]: draft,
          },
        }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { ok?: boolean; content?: ContentOverrides; message?: string };
      if (!res.ok || !json.content) throw new Error(json.message || "خطا در ذخیره پروژه.");
      applyOverrides(json.content);
      setDirty(false);
      setMessage({
        kind: "ok",
        text: "اطلاعات پروژه ذخیره شد و بلافاصله روی سایت نمایش داده می‌شود.",
      });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در ذخیره." });
    } finally {
      setSaving(false);
    }
  };

  const handleResetProject = async () => {
    if (!draft || draft.custom) return;
    if (!window.confirm("همه تغییرات این پروژه به متن پیش‌فرض بازگردانده شود؟")) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/content/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "projects", slug: draft.slug }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { ok?: boolean; content?: ContentOverrides; message?: string };
      if (!res.ok || !json.content) throw new Error(json.message || "خطا در بازنشانی.");
      applyOverrides(json.content);
      setDirty(false);
      setMessage({ kind: "ok", text: "این پروژه به تنظیمات پیش‌فرض بازگردانده شد." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در بازنشانی." });
    } finally {
      setSaving(false);
    }
  };

  const dir = editLang === "en" ? "ltr" : "rtl";
  const faFmt = new Intl.NumberFormat("fa-IR");

  return (
    <div className="space-y-5">
      {/* Summary & Add Project Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--hairline)] p-3.5">
        <div>
          <h2 className="text-[14px] font-medium">
            مدیریت پروژه‌ها و چیدمان صفحه اصلی
          </h2>
          <p className="mt-0.5 text-[11.5px] text-[var(--ink-muted)]">
            <strong className="font-medium text-[var(--ink)]">{faFmt.format(featuredProjects.length)}</strong> از{" "}
            {faFmt.format(content.projects.length)} پروژه در صفحه اصلی نمایش داده می‌شوند (می‌توانید کمتر یا بیشتر از ۱۰ پروژه نمایش دهید؛ حداقل ۱ پروژه الزامی است).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="border border-[var(--ink)] px-3.5 py-1.5 text-[12px] font-medium hover:bg-[var(--ink)] hover:text-[var(--bg)]"
        >
          {showCreate ? "بستن فرم" : "+ افزودن پروژه جدید"}
        </button>
      </div>

      {/* Add New Project Drawer */}
      {showCreate && (
        <form
          onSubmit={(e) => void handleCreateProject(e)}
          className="space-y-3.5 border border-[var(--ink)]/50 bg-[var(--surface)]/40 p-4"
        >
          <h3 className="text-[13px] font-medium">ایجاد پروژه جدید (بدون نیاز به دیپلوی مجدد)</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="عنوان انگلیسی (اجباری)">
              <input
                dir="ltr"
                type="text"
                required
                placeholder="e.g. Desert Echoes"
                value={newTitleEn}
                onChange={(e) => {
                  setNewTitleEn(e.target.value);
                  if (!newSlug) setNewSlug(slugify(e.target.value));
                }}
                className={INPUT_CLS}
              />
            </Field>
            <Field label="عنوان فارسی">
              <input
                dir="rtl"
                type="text"
                placeholder="مثلاً: پژواک کویر"
                value={newTitleFa}
                onChange={(e) => setNewTitleFa(e.target.value)}
                className={INPUT_CLS}
              />
            </Field>
            <Field label="عنوان عربی">
              <input
                dir="rtl"
                type="text"
                placeholder="مثال: أصداء الصحراء"
                value={newTitleAr}
                onChange={(e) => setNewTitleAr(e.target.value)}
                className={INPUT_CLS}
              />
            </Field>
            <Field label="نامک نشانی (URL Slug)">
              <input
                dir="ltr"
                type="text"
                required
                placeholder="desert-echoes"
                value={newSlug}
                onChange={(e) => setNewSlug(slugify(e.target.value))}
                className={cn(INPUT_CLS, "font-mono text-[11.5px]")}
              />
            </Field>
            <Field label="سال تولید">
              <input
                dir="ltr"
                type="text"
                value={newYear}
                onChange={(e) => setNewYear(e.target.value)}
                className={INPUT_CLS}
              />
            </Field>
            <Field label="دسته‌بندی">
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as Category)}
                className={INPUT_CLS}
              >
                <option value="reality">واقع‌نما (Reality)</option>
                <option value="drama">سریال (Drama)</option>
                <option value="documentary">مستند (Documentary)</option>
              </select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="خلاصه کوتاه فارسی (Logline)">
              <input
                dir="rtl"
                type="text"
                value={newLoglineFa}
                onChange={(e) => setNewLoglineFa(e.target.value)}
                className={INPUT_CLS}
              />
            </Field>
            <Field label="خلاصه کوتاه انگلیسی (Logline)">
              <input
                dir="ltr"
                type="text"
                value={newLoglineEn}
                onChange={(e) => setNewLoglineEn(e.target.value)}
                className={INPUT_CLS}
              />
            </Field>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-[12px]">
              <input
                type="checkbox"
                checked={newFeatured}
                onChange={(e) => setNewFeatured(e.target.checked)}
                className="h-4 w-4 accent-[var(--ink)]"
              />
              <span>نمایش در صفحه اصلی (Home Filmstrip)</span>
            </label>
            <button
              type="submit"
              disabled={saving}
              className="bg-[var(--ink)] px-5 py-1.5 text-[12px] font-medium text-[var(--bg)] hover:opacity-85 disabled:opacity-50"
            >
              {saving ? "در حال ایجاد…" : "ایجاد پروژه"}
            </button>
          </div>
        </form>
      )}

      {/* Project selector list with Featured checkbox & Reorder controls */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {content.projects.map((p, idx) => {
          const active = p.slug === selectedSlug;
          const isFeatured = p.featuredOnHome !== false;
          const busy = togglingSlug === p.slug;
          return (
            <div
              key={p.slug}
              className={cn(
                "flex flex-col gap-2 border p-2.5 transition-colors",
                active
                  ? "border-[var(--ink)] bg-[var(--surface)]/70"
                  : "border-[var(--hairline)] bg-[var(--bg)] hover:border-[var(--ink)]/50",
              )}
            >
              <button
                type="button"
                onClick={() => selectSlug(p.slug)}
                className="flex w-full items-start justify-between gap-2 text-start"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-mono text-[9.5px] text-[var(--ink-muted)]">
                    <span>{String(idx + 1).padStart(2, "0")}</span>
                    {p.custom && (
                      <span className="border border-[var(--hairline)] px-1 font-sans text-[9px]">
                        جدید
                      </span>
                    )}
                  </div>
                  <div className="truncate text-[12px] font-medium text-[var(--ink)]">
                    {getLocValue(p.title, "fa") || p.title.en}
                  </div>
                </div>
              </button>

              <div className="flex items-center justify-between gap-2 border-t border-[var(--hairline)]/60 pt-2">
                <label className="flex cursor-pointer items-center gap-1.5 text-[10.5px] text-[var(--ink-secondary)]">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    disabled={busy}
                    onChange={(e) => void handleToggleFeatured(p, e.target.checked)}
                    className="h-3.5 w-3.5 accent-[var(--ink)]"
                  />
                  <span>نمایش در صفحه اصلی</span>
                </label>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={idx === 0 || busy}
                    onClick={() => void handleMoveProject(idx, -1)}
                    title="انتقال به قبل"
                    className="border border-[var(--hairline)] px-1.5 py-0.5 text-[10px] hover:border-[var(--ink)] disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={idx === content.projects.length - 1 || busy}
                    onClick={() => void handleMoveProject(idx, 1)}
                    title="انتقال به بعد"
                    className="border border-[var(--hairline)] px-1.5 py-0.5 text-[10px] hover:border-[var(--ink)] disabled:opacity-30"
                  >
                    ↓
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {draft && (
        <>
          {/* Action bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--hairline)] bg-[var(--surface)]/50 p-3.5">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-[14px] font-medium">
                {String(draft.order).padStart(2, "0")} / {getLocValue(draft.title, "fa") || draft.title.en}
              </h2>
              <div className="flex items-center gap-1" role="group" aria-label="زبان ویرایش">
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
              <a
                href={`/projects/${draft.slug}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-[var(--hairline)] px-3 py-1.5 text-[12px] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
              >
                مشاهده پروژه ↗
              </a>
              {draft.custom ? (
                <button
                  type="button"
                  onClick={() => void handleDeleteCustom(draft)}
                  className="border border-[var(--hairline)] px-3 py-1.5 text-[12px] text-red-500 hover:border-red-500"
                >
                  حذف پروژه
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleResetProject()}
                  className="border border-[var(--hairline)] px-3 py-1.5 text-[12px] text-[var(--ink-secondary)] hover:border-red-500 hover:text-red-500"
                >
                  بازگشت به پیش‌فرض
                </button>
              )}
              <button
                type="button"
                disabled={saving || !dirty}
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

          <div className="grid gap-5 lg:grid-cols-2">
            {/* Core metadata */}
            <section className="space-y-4 border border-[var(--hairline)] p-4">
              <h3 className="text-[13px] font-medium">مشخصات اصلی ({LANG_TABS.find((x) => x.id === editLang)?.label})</h3>

              <Field label="عنوان پروژه">
                <input
                  dir={dir}
                  type="text"
                  value={getLocValue(draft.title, editLang)}
                  onChange={(e) => updateLocField("title", e.target.value)}
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="خلاصه کوتاه (Logline)">
                <textarea
                  dir={dir}
                  rows={3}
                  value={getLocValue(draft.logline, editLang)}
                  onChange={(e) => updateLocField("logline", e.target.value)}
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="شعار / تگ‌لاین">
                <input
                  dir={dir}
                  type="text"
                  value={getLocValue(draft.tagline, editLang)}
                  onChange={(e) => updateLocField("tagline", e.target.value)}
                  className={INPUT_CLS}
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="سال تولید (مشترک)">
                  <input
                    dir="ltr"
                    type="text"
                    value={draft.year}
                    onChange={(e) => updateField("year", e.target.value)}
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="ژانر / دسته">
                  <select
                    value={draft.category}
                    onChange={(e) => updateField("category", e.target.value as Category)}
                    className={INPUT_CLS}
                  >
                    <option value="reality">واقع‌نما (Reality)</option>
                    <option value="drama">سریال (Drama)</option>
                    <option value="documentary">مستند (Documentary)</option>
                  </select>
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field label="سمت (Role)">
                  <input
                    dir={dir}
                    type="text"
                    value={getLocValue(draft.role, editLang)}
                    onChange={(e) => updateLocField("role", e.target.value)}
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="فرمت / قالب">
                  <input
                    dir={dir}
                    type="text"
                    value={getLocValue(draft.format, editLang)}
                    onChange={(e) => updateLocField("format", e.target.value)}
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field label="تعداد قسمت">
                  <input
                    dir={dir}
                    type="text"
                    value={getLocValue(draft.episodes, editLang)}
                    onChange={(e) => updateLocField("episodes", e.target.value)}
                    className={INPUT_CLS}
                  />
                </Field>
                <Field label="مدت زمان">
                  <input
                    dir={dir}
                    type="text"
                    value={getLocValue(draft.duration, editLang)}
                    onChange={(e) => updateLocField("duration", e.target.value)}
                    className={INPUT_CLS}
                  />
                </Field>
              </div>

              <Field label="وضعیت پخش">
                <input
                  dir={dir}
                  type="text"
                  value={getLocValue(draft.broadcast, editLang)}
                  onChange={(e) => updateLocField("broadcast", e.target.value)}
                  className={INPUT_CLS}
                />
              </Field>

              <Field label="لینک تریلر / تیزر (اختیاری — MP4 / WebM / YouTube / Vimeo / Aparat)">
                <input
                  dir="ltr"
                  type="url"
                  placeholder="https://... یا /uploads/..."
                  value={draft.trailerUrl || ""}
                  onChange={(e) => updateField("trailerUrl", e.target.value)}
                  className={INPUT_CLS}
                />
                <span className="mt-1 block text-[10.5px] text-[var(--ink-muted)]">
                  اگر خالی باشد، پیام درخواست نسخه بازبینی (NDA) نمایش داده می‌شود.
                </span>
              </Field>
            </section>

            {/* Structure / Impact / Festivals */}
            <div className="space-y-5">
              <section className="space-y-3 border border-[var(--hairline)] p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-medium">ساختار فرمت / رویکرد</h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateField("mechanics", [
                        ...draft.mechanics,
                        { label: { en: "", ar: "", fa: "" }, text: { en: "", ar: "", fa: "" } },
                      ])
                    }
                    className="border border-[var(--hairline)] px-2 py-0.5 text-[11px] hover:border-[var(--ink)]"
                  >
                    + افزودن مورد
                  </button>
                </div>
                {draft.mechanics.map((m, i) => (
                  <div key={i} className="space-y-2 border border-[var(--hairline)]/80 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        dir={dir}
                        type="text"
                        placeholder="عنوان بخش"
                        value={getLocValue(m.label, editLang)}
                        onChange={(e) => {
                          const next = draft.mechanics.slice();
                          next[i] = { ...m, label: setLocValue(m.label, editLang, e.target.value) };
                          updateField("mechanics", next);
                        }}
                        className={INPUT_CLS}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateField(
                            "mechanics",
                            draft.mechanics.filter((_, idx) => idx !== i),
                          )
                        }
                        className="border border-[var(--hairline)] px-2 py-1 text-[10.5px] text-red-500 hover:border-red-500"
                      >
                        حذف
                      </button>
                    </div>
                    <textarea
                      dir={dir}
                      rows={2}
                      placeholder="توضیح بخش"
                      value={getLocValue(m.text, editLang)}
                      onChange={(e) => {
                        const next = draft.mechanics.slice();
                        next[i] = { ...m, text: setLocValue(m.text, editLang, e.target.value) };
                        updateField("mechanics", next);
                      }}
                      className={INPUT_CLS}
                    />
                  </div>
                ))}
              </section>

              <section className="space-y-3 border border-[var(--hairline)] p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-medium">دستاورد و آمار کلیدی</h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateField("impact", [
                        ...draft.impact,
                        { value: { en: "", ar: "", fa: "" }, label: { en: "", ar: "", fa: "" } },
                      ])
                    }
                    className="border border-[var(--hairline)] px-2 py-0.5 text-[11px] hover:border-[var(--ink)]"
                  >
                    + افزودن عدد
                  </button>
                </div>
                {draft.impact.map((item, i) => (
                  <div key={i} className="grid grid-cols-[1fr_1.4fr_auto] gap-2">
                    <input
                      dir={dir}
                      type="text"
                      placeholder="مقدار"
                      value={getLocValue(item.value, editLang)}
                      onChange={(e) => {
                        const next = draft.impact.slice();
                        next[i] = {
                          ...item,
                          value: setLocValue(item.value, editLang, e.target.value),
                        };
                        updateField("impact", next);
                      }}
                      className={INPUT_CLS}
                    />
                    <input
                      dir={dir}
                      type="text"
                      placeholder="عنوان"
                      value={getLocValue(item.label, editLang)}
                      onChange={(e) => {
                        const next = draft.impact.slice();
                        next[i] = {
                          ...item,
                          label: setLocValue(item.label, editLang, e.target.value),
                        };
                        updateField("impact", next);
                      }}
                      className={INPUT_CLS}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          "impact",
                          draft.impact.filter((_, idx) => idx !== i),
                        )
                      }
                      className="border border-[var(--hairline)] px-2 py-1 text-[10.5px] text-red-500 hover:border-red-500"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </section>

              <section className="space-y-3 border border-[var(--hairline)] p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-medium">جشنواره‌ها و افتخارات</h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateField("festivals", [
                        ...draft.festivals,
                        { en: "", ar: "", fa: "" },
                      ])
                    }
                    className="border border-[var(--hairline)] px-2 py-0.5 text-[11px] hover:border-[var(--ink)]"
                  >
                    + افزودن جشنواره
                  </button>
                </div>
                {draft.festivals.length === 0 && (
                  <p className="text-[11.5px] text-[var(--ink-muted)]">
                    جشنواره‌ای برای این پروژه ثبت نشده است.
                  </p>
                )}
                {draft.festivals.map((fest, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      dir={dir}
                      type="text"
                      value={getLocValue(fest, editLang)}
                      onChange={(e) => {
                        const next = draft.festivals.slice();
                        next[i] = setLocValue(fest, editLang, e.target.value);
                        updateField("festivals", next);
                      }}
                      className={INPUT_CLS}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          "festivals",
                          draft.festivals.filter((_, idx) => idx !== i),
                        )
                      }
                      className="border border-[var(--hairline)] px-2 py-1 text-[10.5px] text-red-500 hover:border-red-500"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="block text-[11px] text-[var(--ink-secondary)]">{label}</span>
      {children}
    </label>
  );
}

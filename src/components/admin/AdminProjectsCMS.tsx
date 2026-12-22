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

export default function AdminProjectsCMS({
  onUnauthorized,
}: {
  onUnauthorized: () => void;
}) {
  const { content, applyOverrides } = useContent();
  const [selectedSlug, setSelectedSlug] = useState(content.projects[0]?.slug || "alderee");
  const [editLang, setEditLang] = useState<EditLang>("fa");
  const [draft, setDraft] = useState<Project | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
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
    key: "title" | "subtitle" | "tagline" | "logline" | "role" | "episodes" | "duration" | "format" | "broadcast",
    value: string,
  ) => {
    if (!draft) return;
    updateField(key, setLocValue(draft[key], editLang, value));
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
    if (!draft) return;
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

  return (
    <div className="space-y-5">
      {/* Project selector strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
        {content.projects.map((p) => {
          const active = p.slug === selectedSlug;
          return (
            <button
              key={p.slug}
              type="button"
              onClick={() => selectSlug(p.slug)}
              className={cn(
                "border px-3 py-2 text-start transition-colors",
                active
                  ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                  : "border-[var(--hairline)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ink)]/50",
              )}
            >
              <div
                className={cn(
                  "font-mono text-[9.5px]",
                  active ? "text-[var(--bg)]/70" : "text-[var(--ink-muted)]",
                )}
              >
                {String(p.order).padStart(2, "0")}
              </div>
              <div className="truncate text-[12px] font-medium">
                {getLocValue(p.title, "fa") || p.title.en}
              </div>
            </button>
          );
        })}
      </div>

      {draft && (
        <>
          {/* Action bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--hairline)] bg-[var(--surface)]/50 p-3.5">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-[14px] font-medium">
                {String(draft.order).padStart(2, "0")} / {getLocValue(draft.title, "fa")}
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
              <button
                type="button"
                onClick={() => void handleResetProject()}
                className="border border-[var(--hairline)] px-3 py-1.5 text-[12px] text-[var(--ink-secondary)] hover:border-red-500 hover:text-red-500"
              >
                بازگشت به پیش‌فرض
              </button>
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

const INPUT_CLS =
  "w-full border border-[var(--hairline)] bg-transparent px-2.5 py-1.5 text-[12.5px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink)] focus:outline-none";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="block text-[11px] text-[var(--ink-secondary)]">{label}</span>
      {children}
    </label>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useContent } from "@/context/ContentContext";
import type { AboutContent, ContentOverrides, Localized, SiteSettingsContent } from "@/data/types";
import { cn } from "@/lib/cn";

type EditLang = "fa" | "en" | "ar";

const LANG_TABS: Array<{ id: EditLang; label: string; dir: "rtl" | "ltr" }> = [
  { id: "fa", label: "فارسی", dir: "rtl" },
  { id: "en", label: "English", dir: "ltr" },
  { id: "ar", label: "العربية", dir: "rtl" },
];

const INPUT_CLS =
  "w-full border border-[var(--hairline)] bg-transparent px-2.5 py-1.5 text-[12.5px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink)] focus:outline-none";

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

export default function AdminSiteCMS({
  onUnauthorized,
}: {
  onUnauthorized: () => void;
}) {
  const { content, applyOverrides } = useContent();
  const [editLang, setEditLang] = useState<EditLang>("fa");
  const [siteDraft, setSiteDraft] = useState<SiteSettingsContent | null>(null);
  const [aboutDraft, setAboutDraft] = useState<AboutContent | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSiteDraft(JSON.parse(JSON.stringify(content.site)) as SiteSettingsContent);
    setAboutDraft(JSON.parse(JSON.stringify(content.about)) as AboutContent);
    setDirty(false);
  }, [content.site, content.about]);

  const updateSite = <K extends keyof SiteSettingsContent>(
    key: K,
    value: SiteSettingsContent[K],
  ) => {
    setSiteDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
    setDirty(true);
    setMessage(null);
  };

  const updateAbout = <K extends keyof AboutContent>(key: K, value: AboutContent[K]) => {
    setAboutDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
    setDirty(true);
    setMessage(null);
  };

  const handleSave = async () => {
    if (!siteDraft || !aboutDraft) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site: siteDraft,
          about: aboutDraft,
        }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { content?: ContentOverrides; message?: string };
      if (!res.ok || !json.content) throw new Error(json.message || "خطا در ذخیره تنظیمات.");
      applyOverrides(json.content);
      setDirty(false);
      setMessage({ kind: "ok", text: "تنظیمات سایت و متن درباره/تماس ذخیره و فعال شد." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در ذخیره." });
    } finally {
      setSaving(false);
    }
  };

  const handleExportBackup = async () => {
    try {
      const res = await fetch("/api/admin/backup", { cache: "no-store" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) throw new Error("خطا در دانلود نسخه پشتیبان.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ahmad-saeed-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage({ kind: "ok", text: "فایل پشتیبان JSON دانلود شد." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا." });
    }
  };

  const handleImportBackup = async (file: File | null) => {
    if (!file) return;
    if (!window.confirm("اطلاعات فایل پشتیبان جایگزین محتوای فعلی شود؟")) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await fetch("/api/admin/backup/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { content?: ContentOverrides; message?: string };
      if (!res.ok) throw new Error(json.message || "خطا در بازیابی بکاپ.");
      if (json.content) applyOverrides(json.content);
      setMessage({ kind: "ok", text: "نسخه پشتیبان با موفقیت بازیابی شد." });
    } catch (err) {
      setMessage({
        kind: "err",
        text: err instanceof Error ? err.message : "فایل JSON نامعتبر است.",
      });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleResetAll = async () => {
    if (
      !window.confirm(
        "همه تغییرات متنی (سایت، درباره، پروژه‌ها و فیلموگرافی) به پیش‌فرض کد بازگردانده شود؟",
      )
    ) {
      return;
    }
    try {
      const res = await fetch("/api/admin/content/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "all" }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { content?: ContentOverrides; message?: string };
      if (!res.ok || !json.content) throw new Error(json.message || "خطا در بازنشانی.");
      applyOverrides(json.content);
      setDirty(false);
      setMessage({ kind: "ok", text: "تمام محتوای متنی به حالت پیش‌فرض بازگردانده شد." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا." });
    }
  };

  const dir = editLang === "en" ? "ltr" : "rtl";

  if (!siteDraft || !aboutDraft) return null;

  return (
    <div className="space-y-5">
      {/* Header action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--hairline)] bg-[var(--surface)]/50 p-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-[14px] font-medium">درباره، تماس و تنظیمات سایت</h2>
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
        {/* Site Settings */}
        <section className="space-y-4 border border-[var(--hairline)] p-4">
          <h3 className="text-[13px] font-medium">هویت و تنظیمات عمومی</h3>

          <label className="flex cursor-pointer items-center justify-between gap-3 border border-[var(--hairline)] p-3">
            <div>
              <div className="text-[12.5px] font-medium">نمایش زبان فارسی در سایت عمومی</div>
              <div className="text-[11px] text-[var(--ink-muted)]">
                فعال یا غیرفعال‌سازی فوری گزینه «فارسی» در منوی کره زمین
              </div>
            </div>
            <input
              type="checkbox"
              checked={siteDraft.enablePersian}
              onChange={(e) => updateSite("enablePersian", e.target.checked)}
              className="h-4 w-4 accent-[var(--ink)]"
            />
          </label>

          <div className="space-y-2">
            <span className="block text-[11px] text-[var(--ink-secondary)]">
              نام برند ({LANG_TABS.find((x) => x.id === editLang)?.label})
            </span>
            <input
              dir={dir}
              type="text"
              value={getLoc(siteDraft.name, editLang)}
              onChange={(e) => updateSite("name", setLoc(siteDraft.name, editLang, e.target.value))}
              className={INPUT_CLS}
            />
            {editLang === "fa" && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[10.5px] text-[var(--ink-muted)]">تغییر سریع نام فارسی:</span>
                <button
                  type="button"
                  onClick={() => updateSite("name", setLoc(siteDraft.name, "fa", "احمد شفیعی"))}
                  className="border border-[var(--hairline)] px-2 py-0.5 text-[11px] hover:border-[var(--ink)]"
                >
                  احمد شفیعی
                </button>
                <button
                  type="button"
                  onClick={() => updateSite("name", setLoc(siteDraft.name, "fa", "احمد سعید"))}
                  className="border border-[var(--hairline)] px-2 py-0.5 text-[11px] hover:border-[var(--ink)]"
                >
                  احمد سعید
                </button>
              </div>
            )}
          </div>

          <label className="block space-y-1">
            <span className="block text-[11px] text-[var(--ink-secondary)]">عنوان شغلی</span>
            <input
              dir={dir}
              type="text"
              value={getLoc(siteDraft.role, editLang)}
              onChange={(e) => updateSite("role", setLoc(siteDraft.role, editLang, e.target.value))}
              className={INPUT_CLS}
            />
          </label>

          <label className="block space-y-1">
            <span className="block text-[11px] text-[var(--ink-secondary)]">ایمیل تماس</span>
            <input
              dir="ltr"
              type="email"
              value={siteDraft.email}
              onChange={(e) => updateSite("email", e.target.value)}
              className={INPUT_CLS}
            />
          </label>

          <label className="block space-y-1">
            <span className="block text-[11px] text-[var(--ink-secondary)]">
              متن جایگزین تیزر (هنگامی که لینک ویدیو خالی است)
            </span>
            <textarea
              dir={dir}
              rows={3}
              value={getLoc(siteDraft.trailerNote, editLang)}
              onChange={(e) =>
                updateSite("trailerNote", setLoc(siteDraft.trailerNote, editLang, e.target.value))
              }
              className={INPUT_CLS}
            />
          </label>
        </section>

        {/* Contact & Backup */}
        <div className="space-y-5">
          <section className="space-y-4 border border-[var(--hairline)] p-4">
            <h3 className="text-[13px] font-medium">بخش تماس (ادغام‌شده در پنجره درباره)</h3>

            <label className="block space-y-1">
              <span className="block text-[11px] text-[var(--ink-secondary)]">تیتر تماس</span>
              <input
                dir={dir}
                type="text"
                value={getLoc(aboutDraft.contactTitle, editLang)}
                onChange={(e) =>
                  updateAbout("contactTitle", setLoc(aboutDraft.contactTitle, editLang, e.target.value))
                }
                className={INPUT_CLS}
              />
            </label>

            <label className="block space-y-1">
              <span className="block text-[11px] text-[var(--ink-secondary)]">توضیح تماس</span>
              <textarea
                dir={dir}
                rows={2}
                value={getLoc(aboutDraft.contactBody, editLang)}
                onChange={(e) =>
                  updateAbout("contactBody", setLoc(aboutDraft.contactBody, editLang, e.target.value))
                }
                className={INPUT_CLS}
              />
            </label>

            <div className="space-y-2">
              <span className="block text-[11px] text-[var(--ink-secondary)]">حوزه‌های همکاری</span>
              {aboutDraft.inquiryTypes.map((type, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    dir={dir}
                    type="text"
                    value={getLoc(type, editLang)}
                    onChange={(e) => {
                      const next = aboutDraft.inquiryTypes.slice();
                      next[idx] = setLoc(type, editLang, e.target.value);
                      updateAbout("inquiryTypes", next);
                    }}
                    className={INPUT_CLS}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateAbout(
                        "inquiryTypes",
                        aboutDraft.inquiryTypes.filter((_, i) => i !== idx),
                      )
                    }
                    className="border border-[var(--hairline)] px-2 text-[11px] text-red-500 hover:border-red-500"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  updateAbout("inquiryTypes", [
                    ...aboutDraft.inquiryTypes,
                    { en: "", ar: "", fa: "" },
                  ])
                }
                className="border border-[var(--hairline)] px-2.5 py-1 text-[11px] hover:border-[var(--ink)]"
              >
                + افزودن حوزه همکاری
              </button>
            </div>

            <label className="block space-y-1">
              <span className="block text-[11px] text-[var(--ink-secondary)]">زمان پاسخگویی</span>
              <input
                dir={dir}
                type="text"
                value={getLoc(aboutDraft.response, editLang)}
                onChange={(e) =>
                  updateAbout("response", setLoc(aboutDraft.response, editLang, e.target.value))
                }
                className={INPUT_CLS}
              />
            </label>
          </section>

          <section className="space-y-3 border border-[var(--hairline)] p-4">
            <h3 className="text-[13px] font-medium">پشتیبان‌گیری و بازنشانی</h3>
            <p className="text-[11.5px] leading-relaxed text-[var(--ink-muted)]">
              تمامی تنظیمات متنی (<code className="font-mono text-[10.5px]">content.json</code>) و چیدمان گالری (<code className="font-mono text-[10.5px]">gallery.json</code>) را به صورت یک فایل JSON خروجی بگیرید یا بازیابی کنید.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleExportBackup()}
                className="border border-[var(--ink)] px-3 py-1.5 text-[12px] hover:bg-[var(--ink)] hover:text-[var(--bg)]"
              >
                دانلود بکاپ JSON
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => void handleImportBackup(e.target.files?.[0] ?? null)}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="border border-[var(--hairline)] px-3 py-1.5 text-[12px] hover:border-[var(--ink)]"
              >
                بازیابی از فایل JSON
              </button>
              <button
                type="button"
                onClick={() => void handleResetAll()}
                className="border border-[var(--hairline)] px-3 py-1.5 text-[12px] text-red-500 hover:border-red-500"
              >
                بازنشانی کامل به پیش‌فرض
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* About Bio, Quote, Metrics & Festivals */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="space-y-4 border border-[var(--hairline)] p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[13px] font-medium">بیوگرافی و مانیفست</h3>
            <button
              type="button"
              onClick={() =>
                updateAbout("bio", [...aboutDraft.bio, { en: "", ar: "", fa: "" }])
              }
              className="border border-[var(--hairline)] px-2 py-0.5 text-[11px] hover:border-[var(--ink)]"
            >
              + پاراگراف جدید
            </button>
          </div>
          {aboutDraft.bio.map((p, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] text-[var(--ink-muted)]">پاراگراف {idx + 1}</span>
                {aboutDraft.bio.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateAbout(
                        "bio",
                        aboutDraft.bio.filter((_, i) => i !== idx),
                      )
                    }
                    className="text-[10.5px] text-red-500"
                  >
                    حذف
                  </button>
                )}
              </div>
              <textarea
                dir={dir}
                rows={4}
                value={getLoc(p, editLang)}
                onChange={(e) => {
                  const next = aboutDraft.bio.slice();
                  next[idx] = setLoc(p, editLang, e.target.value);
                  updateAbout("bio", next);
                }}
                className={INPUT_CLS}
              />
            </div>
          ))}
          <label className="block space-y-1">
            <span className="block text-[11px] text-[var(--ink-secondary)]">جمله کلیدی / مانیفست</span>
            <input
              dir={dir}
              type="text"
              value={getLoc(aboutDraft.philosophy, editLang)}
              onChange={(e) =>
                updateAbout("philosophy", setLoc(aboutDraft.philosophy, editLang, e.target.value))
              }
              className={INPUT_CLS}
            />
          </label>
        </section>

        <section className="space-y-5 border border-[var(--hairline)] p-4">
          <div className="space-y-2.5">
            <h3 className="text-[13px] font-medium">آمارهای کلیدی (۴ شاخص)</h3>
            {aboutDraft.metrics.map((m, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_1.5fr] gap-2">
                <input
                  dir={dir}
                  type="text"
                  placeholder="مقدار"
                  value={getLoc(m.value, editLang)}
                  onChange={(e) => {
                    const next = aboutDraft.metrics.slice();
                    next[idx] = { ...m, value: setLoc(m.value, editLang, e.target.value) };
                    updateAbout("metrics", next);
                  }}
                  className={INPUT_CLS}
                />
                <input
                  dir={dir}
                  type="text"
                  placeholder="عنوان"
                  value={getLoc(m.label, editLang)}
                  onChange={(e) => {
                    const next = aboutDraft.metrics.slice();
                    next[idx] = { ...m, label: setLoc(m.label, editLang, e.target.value) };
                    updateAbout("metrics", next);
                  }}
                  className={INPUT_CLS}
                />
              </div>
            ))}
          </div>

          <div className="space-y-2.5 border-t border-[var(--hairline)] pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-medium">جشنواره‌ها و افتخارات</h3>
              <button
                type="button"
                onClick={() =>
                  updateAbout("festivals", [
                    ...aboutDraft.festivals,
                    { name: "", place: { en: "", ar: "", fa: "" }, year: "" },
                  ])
                }
                className="border border-[var(--hairline)] px-2 py-0.5 text-[11px] hover:border-[var(--ink)]"
              >
                + افزودن
              </button>
            </div>
            {aboutDraft.festivals.map((f, idx) => (
              <div key={idx} className="grid grid-cols-[1.2fr_1fr_72px_auto] gap-2">
                <input
                  dir="ltr"
                  type="text"
                  placeholder="نام جشنواره"
                  value={f.name}
                  onChange={(e) => {
                    const next = aboutDraft.festivals.slice();
                    next[idx] = { ...f, name: e.target.value };
                    updateAbout("festivals", next);
                  }}
                  className={INPUT_CLS}
                />
                <input
                  dir={dir}
                  type="text"
                  placeholder="شهر و کشور"
                  value={getLoc(f.place, editLang)}
                  onChange={(e) => {
                    const next = aboutDraft.festivals.slice();
                    next[idx] = { ...f, place: setLoc(f.place, editLang, e.target.value) };
                    updateAbout("festivals", next);
                  }}
                  className={INPUT_CLS}
                />
                <input
                  dir="ltr"
                  type="text"
                  placeholder="سال"
                  value={f.year}
                  onChange={(e) => {
                    const next = aboutDraft.festivals.slice();
                    next[idx] = { ...f, year: e.target.value };
                    updateAbout("festivals", next);
                  }}
                  className={INPUT_CLS}
                />
                <button
                  type="button"
                  onClick={() =>
                    updateAbout(
                      "festivals",
                      aboutDraft.festivals.filter((_, i) => i !== idx),
                    )
                  }
                  className="border border-[var(--hairline)] px-2 text-[11px] text-red-500 hover:border-red-500"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useContent } from "@/context/ContentContext";
import type {
  AboutContent,
  ContentOverrides,
  Localized,
  PortraitPhoto,
  SeoSettingsContent,
  SiteSettingsContent,
} from "@/data/types";
import { cn } from "@/lib/cn";
import {
  ADMIN_LANG_TABS,
  AdminField,
  AdminLangTabs,
  AdminMessage,
  AdminSaveBar,
  type EditLang,
} from "./AdminUI";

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

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("خطا در خواندن فایل."));
    reader.readAsDataURL(file);
  });
}

function readClientImageDims(dataUrl: string): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () =>
      resolve(
        img.naturalWidth > 0 && img.naturalHeight > 0
          ? { width: img.naturalWidth, height: img.naturalHeight }
          : null,
      );
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

function portraitModeLabel(portrait?: PortraitPhoto | null): string {
  if (!portrait?.width || !portrait?.height) return "تشخیص خودکار هنگام بارگذاری";
  const ratio = portrait.width / portrait.height;
  if (ratio > 1.15) return `افقی (${portrait.width}×${portrait.height}) — کادر سینمایی بالای متن`;
  if (ratio >= 0.88) return `مربعی (${portrait.width}×${portrait.height}) — کادر کنار متن`;
  return `عمودی (${portrait.width}×${portrait.height}) — پرتره کنار متن`;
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
  const [seoDraft, setSeoDraft] = useState<SeoSettingsContent | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingOg, setUploadingOg] = useState(false);
  const [uploadingPortrait, setUploadingPortrait] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const ogInputRef = useRef<HTMLInputElement>(null);
  const portraitInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSiteDraft(JSON.parse(JSON.stringify(content.site)) as SiteSettingsContent);
    setAboutDraft(JSON.parse(JSON.stringify(content.about)) as AboutContent);
    setSeoDraft(JSON.parse(JSON.stringify(content.seo)) as SeoSettingsContent);
    setDirty(false);
  }, [content.site, content.about, content.seo]);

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

  const updateSeo = <K extends keyof SeoSettingsContent>(
    key: K,
    value: SeoSettingsContent[K],
  ) => {
    setSeoDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
    setDirty(true);
    setMessage(null);
  };

  const handleSave = async () => {
    if (!siteDraft || !aboutDraft || !seoDraft) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site: siteDraft, about: aboutDraft, seo: seoDraft }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { content?: ContentOverrides; message?: string };
      if (!res.ok || !json.content) throw new Error(json.message || "خطا در ذخیره تنظیمات.");
      applyOverrides(json.content);
      setDirty(false);
      window.dispatchEvent(new Event("admin-storage-updated"));
      setMessage({
        kind: "ok",
        text: "تنظیمات سایت، سئو، بنر شبکه‌های اجتماعی و متن درباره/تماس ذخیره و فعال شد.",
      });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در ذخیره." });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setSiteDraft(JSON.parse(JSON.stringify(content.site)) as SiteSettingsContent);
    setAboutDraft(JSON.parse(JSON.stringify(content.about)) as AboutContent);
    setSeoDraft(JSON.parse(JSON.stringify(content.seo)) as SeoSettingsContent);
    setDirty(false);
    setMessage(null);
  };

  const handleUploadOgBanner = async (file: File | null) => {
    if (!file) return;
    const ext = file.name.toLowerCase();
    if (file.type === "image/svg+xml" || ext.endsWith(".svg")) {
      setMessage({
        kind: "err",
        text: "فرمت SVG برای پیش‌نمایش تلگرام و واتساپ پشتیبانی نمی‌شود. لطفاً JPG یا PNG (۱۲۰۰×۶۳۰) آپلود کنید.",
      });
      if (ogInputRef.current) ogInputRef.current.value = "";
      return;
    }
    if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type) && !/\.(jpe?g|png)$/i.test(ext)) {
      setMessage({ kind: "err", text: "بنر اشتراک‌گذاری فقط باید با فرمت JPG یا PNG باشد." });
      if (ogInputRef.current) ogInputRef.current.value = "";
      return;
    }
    setUploadingOg(true);
    setMessage(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      const res = await fetch("/api/admin/site/og-banner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as {
        content?: ContentOverrides;
        asset?: { src: string; width: number; height: number };
        message?: string;
      };
      if (!res.ok || !json.content || !json.asset) {
        throw new Error(json.message || "آپلود بنر ناموفق بود.");
      }
      applyOverrides(json.content);
      setSeoDraft(JSON.parse(JSON.stringify(json.content.seo || content.seo)) as SeoSettingsContent);
      window.dispatchEvent(new Event("admin-storage-updated"));
      setMessage({
        kind: "ok",
        text: `بنر اشتراک‌گذاری (${json.asset.width}×${json.asset.height}) آپلود و بلافاصله در متاتگ‌های سرور فعال شد.`,
      });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در آپلود بنر." });
    } finally {
      setUploadingOg(false);
      if (ogInputRef.current) ogInputRef.current.value = "";
    }
  };

  const handleDeleteOgBanner = async () => {
    if (!window.confirm("بنر اختصاصی حذف و به تصویر پیش‌فرض سایت بازگردانده شود؟")) return;
    setUploadingOg(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/site/og-banner", { method: "DELETE" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { content?: ContentOverrides; message?: string };
      if (!res.ok || !json.content) throw new Error(json.message || "خطا در حذف بنر.");
      applyOverrides(json.content);
      setSeoDraft(JSON.parse(JSON.stringify(json.content.seo || content.seo)) as SeoSettingsContent);
      window.dispatchEvent(new Event("admin-storage-updated"));
      setMessage({ kind: "ok", text: "بنر اختصاصی حذف شد و تصویر پیش‌فرض (/og.png) فعال است." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا." });
    } finally {
      setUploadingOg(false);
    }
  };

  const handleUploadPortrait = async (file: File | null) => {
    if (!file) return;
    if (file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")) {
      setMessage({
        kind: "err",
        text: "برای تصویر پرتره، لطفاً فایل JPG، PNG، WebP یا AVIF آپلود کنید.",
      });
      if (portraitInputRef.current) portraitInputRef.current.value = "";
      return;
    }
    setUploadingPortrait(true);
    setMessage(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      const clientDims = await readClientImageDims(dataUrl);
      const res = await fetch("/api/admin/site/portrait", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          dataUrl,
          width: clientDims?.width,
          height: clientDims?.height,
        }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as {
        content?: ContentOverrides;
        message?: string;
      };
      if (!res.ok || !json.content) throw new Error(json.message || "آپلود تصویر پرتره ناموفق بود.");
      applyOverrides(json.content);
      setAboutDraft(JSON.parse(JSON.stringify(json.content.about || content.about)) as AboutContent);
      window.dispatchEvent(new Event("admin-storage-updated"));
      setMessage({
        kind: "ok",
        text: "تصویر صفحه درباره آپلود و بلافاصله فعال شد. چیدمان صفحه به صورت هوشمند با نسبت تصویر تطبیق می‌یابد.",
      });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در آپلود پرتره." });
    } finally {
      setUploadingPortrait(false);
      if (portraitInputRef.current) portraitInputRef.current.value = "";
    }
  };

  const handleDeletePortrait = async () => {
    if (!window.confirm("تصویر پرتره از صفحه درباره حذف شود؟")) return;
    setUploadingPortrait(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/site/portrait", { method: "DELETE" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { content?: ContentOverrides; message?: string };
      if (!res.ok || !json.content) throw new Error(json.message || "خطا در حذف تصویر.");
      applyOverrides(json.content);
      setAboutDraft(JSON.parse(JSON.stringify(json.content.about || content.about)) as AboutContent);
      window.dispatchEvent(new Event("admin-storage-updated"));
      setMessage({ kind: "ok", text: "تصویر پرتره حذف شد." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا." });
    } finally {
      setUploadingPortrait(false);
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
      setDirty(false);
      window.dispatchEvent(new Event("admin-storage-updated"));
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
        "همه تغییرات متنی (سایت، سئو، درباره، پروژه‌ها و فیلموگرافی) به پیش‌فرض کد بازگردانده شود؟",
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
      window.dispatchEvent(new Event("admin-storage-updated"));
      setMessage({ kind: "ok", text: "تمام محتوای متنی به حالت پیش‌فرض بازگردانده شد." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا." });
    }
  };

  const dir = editLang === "en" ? "ltr" : "rtl";

  if (!siteDraft || !aboutDraft || !seoDraft) return null;

  const activeOgSrc = seoDraft.ogImage
    ? `${seoDraft.ogImage}${seoDraft.ogImageUpdatedAt ? `?v=${encodeURIComponent(seoDraft.ogImageUpdatedAt)}` : ""}`
    : "/og.png";
  const displayDomain = (() => {
    try {
      return new URL(siteDraft.url || "https://ahmadsaeid.ir").host;
    } catch {
      return "ahmadsaeid.ir";
    }
  })();
  const indexPersianEnabled = seoDraft.indexPersian !== false;

  return (
    <div className="space-y-5">
      <div className="admin-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <h2 className="text-[14px] font-semibold text-[var(--admin-ink)]">
            درباره، تماس و تنظیمات سایت و سئو
          </h2>
          <p className="mt-0.5 text-[11.5px] text-[var(--admin-muted)]">
            زبان محتوای متنی را انتخاب کنید؛ هر سه زبان فارسی، انگلیسی و عربی قابل ویرایش مستقل هستند.
          </p>
        </div>
        <AdminLangTabs value={editLang} onChange={setEditLang} />
      </div>

      <AdminMessage message={message} />

      <div className="grid gap-5 xl:grid-cols-2 xl:items-start">
        {/* Identity & Languages */}
        <section className="admin-card space-y-4 p-5 sm:p-6">
          <h3 className="text-[13px] font-semibold text-[var(--admin-ink)]">هویت و زبان‌ها</h3>
          <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--admin-inset)] p-3.5">
            <div>
              <div className="text-[12.5px] font-medium text-[var(--admin-ink)]">
                نمایش زبان فارسی در سایت عمومی
              </div>
              <div className="text-[11px] text-[var(--admin-muted)]">
                فعال یا غیرفعال‌سازی فوری گزینه «فارسی» در منوی کره زمین
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={siteDraft.enablePersian}
              onClick={() => updateSite("enablePersian", !siteDraft.enablePersian)}
              className={cn(
                "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors",
                siteDraft.enablePersian
                  ? "border-[var(--admin-accent)] bg-[var(--admin-accent)]"
                  : "border-[var(--admin-line-strong)] bg-[var(--admin-card)]",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "block h-3.5 w-3.5 rounded-full bg-[var(--admin-card)] shadow-sm transition-transform",
                  siteDraft.enablePersian
                    ? "translate-x-[18px] rtl:-translate-x-[18px]"
                    : "translate-x-[2px] rtl:-translate-x-[2px]",
                )}
              />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label={`نام برند (${ADMIN_LANG_TABS.find((x) => x.id === editLang)?.label})`}>
              <input
                dir={dir}
                type="text"
                value={getLoc(siteDraft.name, editLang)}
                onChange={(e) => updateSite("name", setLoc(siteDraft.name, editLang, e.target.value))}
                className="admin-input"
              />
            </AdminField>
            <AdminField label={`عنوان شغلی (${ADMIN_LANG_TABS.find((x) => x.id === editLang)?.label})`}>
              <input
                dir={dir}
                type="text"
                value={getLoc(siteDraft.role, editLang)}
                onChange={(e) => updateSite("role", setLoc(siteDraft.role, editLang, e.target.value))}
                className="admin-input"
              />
            </AdminField>
          </div>

          {editLang === "fa" && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10.5px] text-[var(--admin-muted)]">تغییر سریع نام فارسی:</span>
              <button
                type="button"
                onClick={() => updateSite("name", setLoc(siteDraft.name, "fa", "احمد شفیعی"))}
                className="admin-btn px-2.5 py-1 text-[11px]"
              >
                احمد شفیعی
              </button>
              <button
                type="button"
                onClick={() => updateSite("name", setLoc(siteDraft.name, "fa", "احمد سعید"))}
                className="admin-btn px-2.5 py-1 text-[11px]"
              >
                احمد سعید
              </button>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="ایمیل تماس">
              <input
                dir="ltr"
                type="email"
                value={siteDraft.email}
                onChange={(e) => updateSite("email", e.target.value)}
                className="admin-input"
              />
            </AdminField>
            <AdminField label="آدرس سایت (Canonical)">
              <input
                dir="ltr"
                type="url"
                value={siteDraft.url}
                onChange={(e) => updateSite("url", e.target.value)}
                className="admin-input font-mono text-[11.5px]"
              />
            </AdminField>
          </div>

          <AdminField label={`متن جایگزین تیزر (${ADMIN_LANG_TABS.find((x) => x.id === editLang)?.label})`}>
            <textarea
              dir={dir}
              rows={3}
              value={getLoc(siteDraft.trailerNote, editLang)}
              onChange={(e) =>
                updateSite("trailerNote", setLoc(siteDraft.trailerNote, editLang, e.target.value))
              }
              className="admin-input"
            />
          </AdminField>
        </section>

        {/* Portrait Photo */}
        <section className="admin-card space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[13px] font-semibold text-[var(--admin-ink)]">
              تصویر صفحه درباره (Portrait Photo)
            </h3>
            <span className="admin-pill">JPG / PNG / WebP / AVIF</span>
          </div>

          {aboutDraft.portrait?.src ? (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="w-32 shrink-0 overflow-hidden rounded-xl bg-[var(--admin-inset)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={aboutDraft.portrait.src}
                  alt={getLoc(aboutDraft.portrait.alt, "fa") || "تصویر صفحه درباره"}
                  className="block max-h-44 w-full object-cover object-top"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-3">
                <span className="admin-pill border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300">
                  {portraitModeLabel(aboutDraft.portrait)}
                </span>
                <AdminField
                  label={`متن جایگزین (Alt — ${ADMIN_LANG_TABS.find((x) => x.id === editLang)?.label})`}
                >
                  <input
                    dir={dir}
                    type="text"
                    placeholder="توضیح کوتاه تصویر"
                    value={getLoc(aboutDraft.portrait.alt, editLang)}
                    onChange={(e) =>
                      updateAbout("portrait", {
                        ...aboutDraft.portrait!,
                        alt: setLoc(aboutDraft.portrait?.alt, editLang, e.target.value),
                      })
                    }
                    className="admin-input"
                  />
                </AdminField>
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={portraitInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif,.jpg,.jpeg,.png,.webp,.avif"
                    className="hidden"
                    onChange={(e) => void handleUploadPortrait(e.target.files?.[0] ?? null)}
                  />
                  <button
                    type="button"
                    disabled={uploadingPortrait}
                    onClick={() => portraitInputRef.current?.click()}
                    className="admin-btn admin-btn-primary text-[11.5px]"
                  >
                    {uploadingPortrait ? "در حال آپلود…" : "جایگزینی تصویر"}
                  </button>
                  <button
                    type="button"
                    disabled={uploadingPortrait}
                    onClick={() => void handleDeletePortrait()}
                    className="admin-btn admin-btn-danger text-[11.5px]"
                  >
                    حذف تصویر
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 rounded-xl border border-dashed border-[var(--admin-line-strong)] p-5 text-center">
              <p className="text-[11.5px] text-[var(--admin-muted)]">
                هنوز تصویری آپلود نشده است. در این حالت صفحه درباره با چیدمان دو‌ستونه متنی نمایش داده می‌شود.
              </p>
              <input
                ref={portraitInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,.jpg,.jpeg,.png,.webp,.avif"
                className="hidden"
                onChange={(e) => void handleUploadPortrait(e.target.files?.[0] ?? null)}
              />
              <button
                type="button"
                disabled={uploadingPortrait}
                onClick={() => portraitInputRef.current?.click()}
                className="admin-btn admin-btn-primary"
              >
                {uploadingPortrait ? "در حال آپلود…" : "+ آپلود تصویر پرتره (حداکثر ۱۲ مگابایت)"}
              </button>
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-[var(--admin-muted)]">
            چیدمان صفحه درباره به‌صورت خودکار بر اساس نسبت تصویر (عمودی، مربعی یا افقی) تنظیم می‌شود و بدون برش سر یا اعوجاج نمایش داده می‌شود.
          </p>
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-2 xl:items-start">
        {/* About & Contact copy */}
        <section className="admin-card space-y-5 p-5 sm:p-6">
          <h3 className="text-[13px] font-semibold text-[var(--admin-ink)]">
            متن‌های درباره و تماس ({ADMIN_LANG_TABS.find((x) => x.id === editLang)?.label})
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="برچسب بالای عنوان (Eyebrow)">
              <input
                dir={dir}
                type="text"
                value={getLoc(aboutDraft.eyebrow, editLang)}
                onChange={(e) =>
                  updateAbout("eyebrow", setLoc(aboutDraft.eyebrow, editLang, e.target.value))
                }
                className="admin-input"
              />
            </AdminField>
            <AdminField label="عنوان صفحه درباره">
              <input
                dir={dir}
                type="text"
                value={getLoc(aboutDraft.title, editLang)}
                onChange={(e) =>
                  updateAbout("title", setLoc(aboutDraft.title, editLang, e.target.value))
                }
                className="admin-input"
              />
            </AdminField>
          </div>

          <AdminField label="جمله کلیدی / مانیفست">
            <input
              dir={dir}
              type="text"
              value={getLoc(aboutDraft.philosophy, editLang)}
              onChange={(e) =>
                updateAbout("philosophy", setLoc(aboutDraft.philosophy, editLang, e.target.value))
              }
              className="admin-input"
            />
          </AdminField>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[var(--admin-ink-2)]">بیوگرافی</span>
              <button
                type="button"
                onClick={() => updateAbout("bio", [...aboutDraft.bio, { en: "", ar: "", fa: "" }])}
                className="admin-btn px-2.5 py-1 text-[10.5px]"
              >
                + پاراگراف جدید
              </button>
            </div>
            {aboutDraft.bio.map((p, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] text-[var(--admin-muted)]">پاراگراف {idx + 1}</span>
                  {aboutDraft.bio.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateAbout(
                          "bio",
                          aboutDraft.bio.filter((_, i) => i !== idx),
                        )
                      }
                      className="text-[10.5px] text-[var(--admin-danger)]"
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
                  className="admin-input"
                />
              </div>
            ))}
          </div>

          <div className="space-y-4 border-t border-[var(--admin-line)] pt-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="تیتر تماس">
                <input
                  dir={dir}
                  type="text"
                  value={getLoc(aboutDraft.contactTitle, editLang)}
                  onChange={(e) =>
                    updateAbout("contactTitle", setLoc(aboutDraft.contactTitle, editLang, e.target.value))
                  }
                  className="admin-input"
                />
              </AdminField>
              <AdminField label="زمان پاسخگویی">
                <input
                  dir={dir}
                  type="text"
                  value={getLoc(aboutDraft.response, editLang)}
                  onChange={(e) =>
                    updateAbout("response", setLoc(aboutDraft.response, editLang, e.target.value))
                  }
                  className="admin-input"
                />
              </AdminField>
            </div>
            <AdminField label="توضیح تماس">
              <textarea
                dir={dir}
                rows={2}
                value={getLoc(aboutDraft.contactBody, editLang)}
                onChange={(e) =>
                  updateAbout("contactBody", setLoc(aboutDraft.contactBody, editLang, e.target.value))
                }
                className="admin-input"
              />
            </AdminField>
            <div className="space-y-2">
              <span className="block text-[11.5px] font-medium text-[var(--admin-ink-2)]">
                حوزه‌های همکاری
              </span>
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
                    className="admin-input"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateAbout(
                        "inquiryTypes",
                        aboutDraft.inquiryTypes.filter((_, i) => i !== idx),
                      )
                    }
                    aria-label="حذف حوزه همکاری"
                    className="admin-btn admin-btn-danger h-8 w-8 shrink-0 px-0 py-0"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  updateAbout("inquiryTypes", [...aboutDraft.inquiryTypes, { en: "", ar: "", fa: "" }])
                }
                className="admin-btn px-2.5 py-1 text-[10.5px]"
              >
                + افزودن حوزه همکاری
              </button>
            </div>
          </div>
        </section>

        {/* Metrics & Festivals */}
        <section className="admin-card space-y-5 p-5 sm:p-6">
          <div className="space-y-3">
            <h3 className="text-[13px] font-semibold text-[var(--admin-ink)]">
              آمارهای کلیدی ({ADMIN_LANG_TABS.find((x) => x.id === editLang)?.label})
            </h3>
            {aboutDraft.metrics.map((m, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_1.5fr_auto] gap-2">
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
                  className="admin-input"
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
                  className="admin-input"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateAbout(
                      "metrics",
                      aboutDraft.metrics.filter((_, i) => i !== idx),
                    )
                  }
                  aria-label="حذف شاخص"
                  className="admin-btn admin-btn-danger h-8 w-8 px-0 py-0"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateAbout("metrics", [
                  ...aboutDraft.metrics,
                  { value: { en: "", ar: "", fa: "" }, label: { en: "", ar: "", fa: "" } },
                ])
              }
              className="admin-btn px-2.5 py-1 text-[10.5px]"
            >
              + افزودن شاخص
            </button>
          </div>

          <div className="space-y-3 border-t border-[var(--admin-line)] pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-semibold text-[var(--admin-ink)]">
                جشنواره‌ها و افتخارات
              </h3>
              <button
                type="button"
                onClick={() =>
                  updateAbout("festivals", [
                    ...aboutDraft.festivals,
                    { name: "", place: { en: "", ar: "", fa: "" }, year: "" },
                  ])
                }
                className="admin-btn px-2.5 py-1 text-[10.5px]"
              >
                + افزودن
              </button>
            </div>
            {aboutDraft.festivals.map((f, idx) => (
              <div key={idx} className="grid gap-2 sm:grid-cols-[1.2fr_1fr_72px_auto]">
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
                  className="admin-input"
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
                  className="admin-input"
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
                  className="admin-input"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateAbout(
                      "festivals",
                      aboutDraft.festivals.filter((_, i) => i !== idx),
                    )
                  }
                  aria-label="حذف جشنواره"
                  className="admin-btn admin-btn-danger h-8 w-8 px-0 py-0"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* SEO */}
      <section className="admin-card space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-[13px] font-semibold text-[var(--admin-ink)]">
              سئو، تأیید گوگل/بینگ، ایندکس فارسی و بنر اشتراک‌گذاری
            </h3>
            <p className="mt-0.5 text-[11.5px] text-[var(--admin-muted)]">
              این متاتگ‌ها، canonical، hreflang و نقشه سایت مستقیم توسط سرور داخل HTML خام تزریق می‌شوند؛ ربات‌های تلگرام، واتساپ، گوگل و بینگ بدون اجرای جاوااسکریپت آن‌ها را می‌خوانند.
            </p>
          </div>
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="admin-btn text-[11px]"
          >
            مشاهده sitemap.xml ↗
          </a>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] xl:items-start">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-xl bg-[var(--admin-inset)] p-3.5">
              <div>
                <div className="text-[12.5px] font-medium text-[var(--admin-ink)]">
                  اجازه ایندکس زبان فارسی در گوگل (Index /fa/)
                </div>
                <div className="mt-0.5 text-[11px] leading-relaxed text-[var(--admin-muted)]">
                  اگر خاموش باشد، مسیرهای /fa/* با هدر X-Robots-Tag: noindex, follow ارسال می‌شوند و از sitemap.xml حذف می‌گردند.
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={indexPersianEnabled}
                onClick={() => updateSeo("indexPersian", !indexPersianEnabled)}
                className={cn(
                  "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors",
                  indexPersianEnabled
                    ? "border-[var(--admin-accent)] bg-[var(--admin-accent)]"
                    : "border-[var(--admin-line-strong)] bg-[var(--admin-card)]",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "block h-3.5 w-3.5 rounded-full bg-[var(--admin-card)] shadow-sm transition-transform",
                    indexPersianEnabled
                      ? "translate-x-[18px] rtl:-translate-x-[18px]"
                      : "translate-x-[2px] rtl:-translate-x-[2px]",
                  )}
                />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="توکن تأیید گوگل (google-site-verification)">
                <input
                  dir="ltr"
                  type="text"
                  placeholder="مثلاً: aBcDeFg12345..."
                  value={seoDraft.googleVerification}
                  onChange={(e) => updateSeo("googleVerification", e.target.value)}
                  className="admin-input font-mono text-[11.5px]"
                />
              </AdminField>
              <AdminField label="توکن تأیید بینگ (msvalidate.01)">
                <input
                  dir="ltr"
                  type="text"
                  placeholder="مثلاً: 1A2B3C4D5E6F..."
                  value={seoDraft.bingVerification}
                  onChange={(e) => updateSeo("bingVerification", e.target.value)}
                  className="admin-input font-mono text-[11.5px]"
                />
              </AdminField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="عنوان پیش‌نمایش لینک (og:title)">
                <input
                  dir="ltr"
                  type="text"
                  value={seoDraft.ogTitle}
                  onChange={(e) => updateSeo("ogTitle", e.target.value)}
                  className="admin-input"
                />
              </AdminField>
              <AdminField label="متن جایگزین بنر (og:image:alt)">
                <input
                  dir="ltr"
                  type="text"
                  value={seoDraft.ogImageAlt}
                  onChange={(e) => updateSeo("ogImageAlt", e.target.value)}
                  className="admin-input"
                />
              </AdminField>
            </div>

            <AdminField label="توضیحات پیش‌نمایش لینک (og:description)">
              <textarea
                dir="ltr"
                rows={2}
                value={seoDraft.ogDescription}
                onChange={(e) => updateSeo("ogDescription", e.target.value)}
                className="admin-input"
              />
            </AdminField>

            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[var(--admin-inset)] p-3.5">
              <input
                ref={ogInputRef}
                type="file"
                accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                className="hidden"
                onChange={(e) => void handleUploadOgBanner(e.target.files?.[0] ?? null)}
              />
              <button
                type="button"
                disabled={uploadingOg}
                onClick={() => ogInputRef.current?.click()}
                className="admin-btn admin-btn-primary text-[11.5px]"
              >
                {uploadingOg
                  ? "در حال آپلود…"
                  : seoDraft.ogImage
                    ? "تغییر بنر اشتراک‌گذاری"
                    : "آپلود بنر اشتراک‌گذاری (JPG/PNG)"}
              </button>
              {seoDraft.ogImage && (
                <button
                  type="button"
                  disabled={uploadingOg}
                  onClick={() => void handleDeleteOgBanner()}
                  className="admin-btn admin-btn-danger text-[11.5px]"
                >
                  بازگشت به پیش‌فرض
                </button>
              )}
              <span className="text-[10.5px] text-[var(--admin-muted)]">
                ابعاد پیشنهادی: <span dir="ltr" className="font-mono">1200×630</span> · فقط JPG یا PNG
              </span>
            </div>
          </div>

          {/* Live Telegram-style preview */}
          <div className="rounded-xl bg-[var(--admin-inset)] p-4">
            <div className="mb-2.5 flex items-center justify-between text-[11px] text-[var(--admin-muted)]">
              <span>پیش‌نمایش زنده در تلگرام و واتساپ</span>
              <span dir="ltr" className="font-mono text-[10px]">
                {seoDraft.ogImageWidth || 1200}×{seoDraft.ogImageHeight || 630}
              </span>
            </div>
            <div dir="ltr" className="rounded-xl border-s-2 border-[var(--admin-accent)] bg-[var(--admin-card)] p-3">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.04em] text-[var(--admin-muted)]">
                {displayDomain}
              </p>
              <p className="mt-1 line-clamp-1 text-[13px] font-medium text-[var(--admin-ink)]">
                {seoDraft.ogTitle || "Ahmad Saeed — Executive Producer & Format Creator"}
              </p>
              <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-relaxed text-[var(--admin-ink-2)]">
                {seoDraft.ogDescription}
              </p>
              <div className="mt-2.5 aspect-[1200/630] w-full overflow-hidden rounded-lg bg-[var(--admin-inset)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeOgSrc}
                  alt={seoDraft.ogImageAlt || "Social share preview"}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <p className="mt-2.5 text-[10.5px] leading-relaxed text-[var(--admin-muted)]">
              برای صفحات پروژه‌ها، در صورت داشتن کاور JPG/PNG اختصاصی، همان کاور به صورت خودکار نمایش داده می‌شود و در غیر این صورت این بنر استفاده خواهد شد.
            </p>
          </div>
        </div>
      </section>

      {/* Backup */}
      <section className="admin-card space-y-3 p-5 sm:p-6">
        <h3 className="text-[13px] font-semibold text-[var(--admin-ink)]">پشتیبان‌گیری و بازنشانی</h3>
        <p className="text-[11.5px] leading-relaxed text-[var(--admin-muted)]">
          تمامی تنظیمات متنی و سئو (<code className="font-mono text-[10.5px]">content.json</code>) و چیدمان گالری (<code className="font-mono text-[10.5px]">gallery.json</code>) را به صورت یک فایل JSON خروجی بگیرید یا بازیابی کنید.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void handleExportBackup()} className="admin-btn admin-btn-primary">
            دانلود بکاپ JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => void handleImportBackup(e.target.files?.[0] ?? null)}
          />
          <button type="button" onClick={() => fileRef.current?.click()} className="admin-btn">
            بازیابی از فایل JSON
          </button>
          <button type="button" onClick={() => void handleResetAll()} className="admin-btn admin-btn-danger">
            بازنشانی کامل به پیش‌فرض
          </button>
        </div>
      </section>

      <AdminSaveBar
        visible={dirty}
        saving={saving}
        onSave={() => void handleSave()}
        onCancel={handleCancel}
      />
    </div>
  );
}

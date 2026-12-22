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
        body: JSON.stringify({
          site: siteDraft,
          about: aboutDraft,
          seo: seoDraft,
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
      setMessage({
        kind: "err",
        text: "بنر اشتراک‌گذاری فقط باید با فرمت JPG یا PNG باشد.",
      });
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
        asset?: { src: string; width: number; height: number; type: "image/jpeg" | "image/png"; updatedAt: string };
        message?: string;
      };
      if (!res.ok || !json.content || !json.asset) {
        throw new Error(json.message || "آپلود بنر ناموفق بود.");
      }
      applyOverrides(json.content);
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
        asset?: { src: string; width?: number; height?: number };
        message?: string;
      };
      if (!res.ok || !json.content) throw new Error(json.message || "آپلود تصویر پرتره ناموفق بود.");
      applyOverrides(json.content);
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
      setMessage({ kind: "ok", text: "تصویر پرتره حذف شد و صفحه درباره با چیدمان متنی دو‌ستونه نمایش داده می‌شود." });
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

  return (
    <div className="space-y-5">
      {/* Header action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--hairline)] bg-[var(--surface)]/50 p-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-[14px] font-medium">درباره، تماس و تنظیمات سایت و سئو</h2>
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

      {/* SEO, Google/Bing Verification & Telegram Social Preview Banner */}
      <section className="space-y-4 border border-[var(--hairline)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[13px] font-medium">سئو، تأیید گوگل/بینگ و بنر اشتراک‌گذاری (تلگرام / واتساپ / لینکدین)</h3>
            <p className="mt-0.5 text-[11.5px] text-[var(--ink-muted)]">
              این متاتگ‌ها مستقیم توسط سرور داخل HTML خام تزریق می‌شوند؛ بنابراین ربات‌های تلگرام، واتساپ، گوگل و بینگ بدون اجرای جاوااسکریپت آن‌ها را می‌خوانند.
            </p>
          </div>
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="border border-[var(--hairline)] px-2.5 py-1 text-[11px] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
          >
            مشاهده sitemap.xml ↗
          </a>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)]">
          <div className="space-y-4">
            {/* Search Console Verification */}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="block text-[11px] text-[var(--ink-secondary)]">
                  توکن تأیید گوگل (<code className="font-mono text-[10px]">google-site-verification</code>)
                </span>
                <input
                  dir="ltr"
                  type="text"
                  placeholder="مثلاً: aBcDeFg12345..."
                  value={seoDraft.googleVerification}
                  onChange={(e) => updateSeo("googleVerification", e.target.value)}
                  className={cn(INPUT_CLS, "font-mono text-[11.5px]")}
                />
              </label>

              <label className="block space-y-1">
                <span className="block text-[11px] text-[var(--ink-secondary)]">
                  توکن تأیید بینگ (<code className="font-mono text-[10px]">msvalidate.01</code>)
                </span>
                <input
                  dir="ltr"
                  type="text"
                  placeholder="مثلاً: 1A2B3C4D5E6F..."
                  value={seoDraft.bingVerification}
                  onChange={(e) => updateSeo("bingVerification", e.target.value)}
                  className={cn(INPUT_CLS, "font-mono text-[11.5px]")}
                />
              </label>
            </div>
            <p className="border-r-2 border-[var(--hairline)] pr-3 text-[11px] leading-relaxed text-[var(--ink-muted)]">
              راهنما: در Google Search Console یا Bing Webmaster Tools روش تأیید «HTML tag» را انتخاب کنید و فقط مقدار داخل{" "}
              <code className="font-mono text-[10px]">content=&quot;...&quot;</code> (یا کل تگ متا) را اینجا قرار دهید و ذخیره کنید. نیازی به بیلد مجدد نیست.
            </p>

            {/* Default OG Title & Description */}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="block text-[11px] text-[var(--ink-secondary)]">
                  عنوان پیش‌نمایش لینک (<code className="font-mono text-[10px]">og:title</code>)
                </span>
                <input
                  dir="ltr"
                  type="text"
                  value={seoDraft.ogTitle}
                  onChange={(e) => updateSeo("ogTitle", e.target.value)}
                  className={INPUT_CLS}
                />
              </label>
              <label className="block space-y-1">
                <span className="block text-[11px] text-[var(--ink-secondary)]">
                  متن جایگزین بنر (<code className="font-mono text-[10px]">og:image:alt</code>)
                </span>
                <input
                  dir="ltr"
                  type="text"
                  value={seoDraft.ogImageAlt}
                  onChange={(e) => updateSeo("ogImageAlt", e.target.value)}
                  className={INPUT_CLS}
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="block text-[11px] text-[var(--ink-secondary)]">
                توضیحات پیش‌نمایش لینک (<code className="font-mono text-[10px]">og:description</code>)
              </span>
              <textarea
                dir="ltr"
                rows={2}
                value={seoDraft.ogDescription}
                onChange={(e) => updateSeo("ogDescription", e.target.value)}
                className={INPUT_CLS}
              />
            </label>

            {/* OG Banner Upload Controls */}
            <div className="flex flex-wrap items-center gap-2 border border-[var(--hairline)] p-3">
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
                className="border border-[var(--ink)] px-3 py-1.5 text-[12px] hover:bg-[var(--ink)] hover:text-[var(--bg)] disabled:opacity-50"
              >
                {uploadingOg ? "در حال آپلود…" : seoDraft.ogImage ? "تغییر بنر اشتراک‌گذاری" : "آپلود بنر اشتراک‌گذاری (JPG/PNG)"}
              </button>
              {seoDraft.ogImage && (
                <button
                  type="button"
                  disabled={uploadingOg}
                  onClick={() => void handleDeleteOgBanner()}
                  className="border border-[var(--hairline)] px-3 py-1.5 text-[12px] text-red-500 hover:border-red-500"
                >
                  بازگشت به پیش‌فرض
                </button>
              )}
              <span className="text-[11px] text-[var(--ink-muted)]">
                ابعاد پیشنهادی: <span dir="ltr" className="font-mono">1200×630</span> · فقط JPG یا PNG (SVG برای تلگرام پذیرفته نمی‌شود)
              </span>
            </div>
          </div>

          {/* Live Telegram-Style Link Preview Mockup */}
          <div className="flex flex-col justify-between border border-[var(--hairline)] bg-[var(--surface)]/40 p-4">
            <div>
              <div className="mb-2.5 flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
                <span>پیش‌نمایش زنده در تلگرام و واتساپ</span>
                <span dir="ltr" className="font-mono text-[10px]">
                  {seoDraft.ogImageWidth || 1200}×{seoDraft.ogImageHeight || 630}
                </span>
              </div>
              <div dir="ltr" className="border-l-2 border-[var(--ink)] bg-[var(--bg)] p-3">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.04em] text-[var(--ink-muted)]">
                  {displayDomain}
                </p>
                <p className="mt-1 line-clamp-1 text-[13px] font-medium text-[var(--ink)]">
                  {seoDraft.ogTitle || "Ahmad Saeed — Executive Producer & Format Creator"}
                </p>
                <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-relaxed text-[var(--ink-secondary)]">
                  {seoDraft.ogDescription}
                </p>
                <div className="mt-2.5 aspect-[1200/630] w-full overflow-hidden border border-[var(--hairline)] bg-[var(--surface)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeOgSrc}
                    alt={seoDraft.ogImageAlt || "Social share preview"}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
            <p className="mt-2.5 text-[10.5px] text-[var(--ink-muted)]">
              برای صفحات پروژه‌ها، در صورت داشتن کاور JPG/PNG اختصاصی، همان کاور به صورت خودکار نمایش داده می‌شود و در غیر این صورت این بنر استفاده خواهد شد.
            </p>
          </div>
        </div>
      </section>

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

        {/* Portrait Photo + Contact & Backup */}
        <div className="space-y-5">
          <section className="space-y-3 border border-[var(--hairline)] p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-medium">تصویر صفحه درباره (Portrait Photo)</h3>
              <span className="text-[10.5px] text-[var(--ink-muted)]">JPG / PNG / WebP / AVIF</span>
            </div>

            {aboutDraft.portrait?.src ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <div className="w-28 shrink-0 overflow-hidden border border-[var(--hairline)] bg-[var(--surface)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={aboutDraft.portrait.src}
                    alt={getLoc(aboutDraft.portrait.alt, "fa") || "تصویر صفحه درباره"}
                    className="block max-h-36 w-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="text-[11px] text-[var(--ink-secondary)]">
                    {portraitModeLabel(aboutDraft.portrait)}
                  </p>
                  <label className="block space-y-1">
                    <span className="block text-[10.5px] text-[var(--ink-muted)]">
                      متن جایگزین (Alt — {LANG_TABS.find((x) => x.id === editLang)?.label})
                    </span>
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
                      className={INPUT_CLS}
                    />
                  </label>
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
                      className="border border-[var(--ink)] px-2.5 py-1 text-[11.5px] hover:bg-[var(--ink)] hover:text-[var(--bg)]"
                    >
                      {uploadingPortrait ? "در حال آپلود…" : "جایگزینی تصویر"}
                    </button>
                    <button
                      type="button"
                      disabled={uploadingPortrait}
                      onClick={() => void handleDeletePortrait()}
                      className="border border-[var(--hairline)] px-2.5 py-1 text-[11.5px] text-red-500 hover:border-red-500"
                    >
                      حذف تصویر
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 border border-dashed border-[var(--hairline)] p-4 text-center">
                <p className="text-[11.5px] text-[var(--ink-muted)]">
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
                  className="border border-[var(--ink)] px-3 py-1.5 text-[12px] hover:bg-[var(--ink)] hover:text-[var(--bg)]"
                >
                  {uploadingPortrait ? "در حال آپلود…" : "+ آپلود تصویر پرتره (حداکثر ۱۲ مگابایت)"}
                </button>
              </div>
            )}
          </section>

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
              تمامی تنظیمات متنی و سئو (<code className="font-mono text-[10.5px]">content.json</code>) و چیدمان گالری (<code className="font-mono text-[10.5px]">gallery.json</code>) را به صورت یک فایل JSON خروجی بگیرید یا بازیابی کنید.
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

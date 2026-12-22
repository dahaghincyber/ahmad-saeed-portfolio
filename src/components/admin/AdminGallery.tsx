"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useContent } from "@/context/ContentContext";
import { faCopy } from "@/data/fa";
import type { ContentOverrides, Localized } from "@/data/types";
import { cn } from "@/lib/cn";
import { invalidateGalleryCache } from "@/lib/galleryClient";

type GalleryAsset = {
  src: string;
  filename: string;
  origin: "builtin" | "upload";
  isCoverDefault: boolean;
};

type GalleryStillItem = {
  src: string;
  caption: Localized;
};

type AdminGalleryProject = {
  slug: string;
  order: number;
  featuredOnHome?: boolean;
  custom?: boolean;
  title: { en: string; ar: string; fa?: string };
  cover: string;
  stills: GalleryStillItem[];
  assets: GalleryAsset[];
  updatedAt: string | null;
};

const faProjectTitle = (titleEn: string, titleAr: string, titleFa?: string) =>
  titleFa || faCopy[titleEn] || faCopy[titleAr] || titleEn;

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("خطا در خواندن فایل."));
    reader.readAsDataURL(file);
  });
}

export default function AdminGallery({ onUnauthorized }: { onUnauthorized: () => void }) {
  const { content, featuredProjects, applyOverrides } = useContent();
  const [list, setList] = useState<AdminGalleryProject[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [draftCover, setDraftCover] = useState<string>("");
  const [draftStills, setDraftStills] = useState<GalleryStillItem[]>([]);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [previewLang, setPreviewLang] = useState<"fa" | "en" | "ar">("fa");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadGalleries = useCallback(
    async (keepSlug?: string) => {
      setLoading(true);
      setMessage(null);
      try {
        const res = await fetch("/api/admin/gallery", { cache: "no-store" });
        if (res.status === 401) {
          onUnauthorized();
          return;
        }
        if (!res.ok) throw new Error("خطا در دریافت لیست پروژه‌ها.");
        const json = (await res.json()) as { projects: AdminGalleryProject[] };
        const items = json.projects || [];
        setList(items);
        const targetSlug = keepSlug || selectedSlug || items[0]?.slug || "";
        const target = items.find((p) => p.slug === targetSlug) || items[0];
        if (target) {
          setSelectedSlug(target.slug);
          setDraftCover(target.cover);
          setDraftStills(target.stills.map((s) => ({ src: s.src, caption: { ...s.caption } })));
          setDirty(false);
        }
      } catch (err) {
        setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در بارگذاری." });
      } finally {
        setLoading(false);
      }
    },
    [onUnauthorized, selectedSlug],
  );

  useEffect(() => {
    void loadGalleries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content.projects.length]);

  const currentProject = useMemo(
    () => list.find((p) => p.slug === selectedSlug) || null,
    [list, selectedSlug],
  );

  const staticMeta = useMemo(
    () => content.projects.find((p) => p.slug === selectedSlug) || null,
    [content.projects, selectedSlug],
  );

  const handleToggleFeatured = async (proj: AdminGalleryProject, nextVal: boolean) => {
    if (!nextVal && featuredProjects.length <= 1 && proj.featuredOnHome !== false) {
      setMessage({ kind: "err", text: "حداقل یک پروژه باید در صفحه اصلی نمایش داده شود." });
      return;
    }
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projects: { [proj.slug]: { featuredOnHome: nextVal } },
        }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { content?: ContentOverrides; message?: string };
      if (!res.ok || !json.content) throw new Error(json.message || "خطا در تغییر وضعیت.");
      applyOverrides(json.content);
      setList((prev) => prev.map((p) => (p.slug === proj.slug ? { ...p, featuredOnHome: nextVal } : p)));
      setMessage({
        kind: "ok",
        text: nextVal
          ? `«${faProjectTitle(proj.title.en, proj.title.ar, proj.title.fa)}» در صفحه اصلی فعال شد.`
          : `«${faProjectTitle(proj.title.en, proj.title.ar, proj.title.fa)}» از صفحه اصلی پنهان شد.`,
      });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا." });
    }
  };

  const selectProject = (slug: string) => {
    if (dirty && !window.confirm("تغییرات ذخیره‌نشده دارید. بدون ذخیره جابه‌جا شوید؟")) return;
    const found = list.find((p) => p.slug === slug);
    if (!found) return;
    setSelectedSlug(found.slug);
    setDraftCover(found.cover);
    setDraftStills(found.stills.map((s) => ({ src: s.src, caption: { ...s.caption } })));
    setDirty(false);
    setMessage(null);
  };

  const activeSrcSet = useMemo(() => new Set(draftStills.map((s) => s.src)), [draftStills]);

  const moveStill = (from: number, to: number) => {
    if (from === to || from < 0 || to < 0 || to >= draftStills.length) return;
    setDraftStills((prev) => {
      const next = prev.slice();
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    setDirty(true);
    setMessage(null);
  };

  const swapWithFirst = (index: number) => {
    moveStill(index, 0);
  };

  const removeStill = (index: number) => {
    if (draftStills.length <= 1) {
      setMessage({ kind: "err", text: "حداقل یک تصویر باید در گالری پروژه باقی بماند." });
      return;
    }
    setDraftStills((prev) => prev.filter((_, idx) => idx !== index));
    setDirty(true);
    setMessage(null);
  };

  const addAssetToStills = (asset: GalleryAsset) => {
    setDraftStills((prev) => [
      ...prev,
      { src: asset.src, caption: { en: "", ar: "", fa: "" } },
    ]);
    setDirty(true);
    setMessage(null);
  };

  const updateCaption = (index: number, field: "en" | "ar" | "fa", value: string) => {
    setDraftStills((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, caption: { ...item.caption, [field]: value } } : item,
      ),
    );
    setDirty(true);
  };

  const setAsCover = (src: string) => {
    setDraftCover(src);
    setDirty(true);
    setMessage(null);
  };

  const handleSave = async () => {
    if (!currentProject) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/gallery/${currentProject.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cover: draftCover,
          stills: draftStills,
        }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { project?: AdminGalleryProject; message?: string };
      if (!res.ok || !json.project) {
        throw new Error(json.message || "خطا در ذخیره تغییرات.");
      }
      setList((prev) => prev.map((p) => (p.slug === json.project!.slug ? json.project! : p)));
      setDraftCover(json.project.cover);
      setDraftStills(json.project.stills.map((s) => ({ src: s.src, caption: { ...s.caption } })));
      setDirty(false);
      invalidateGalleryCache();
      setMessage({ kind: "ok", text: "تغییرات ذخیره شد و بلافاصله روی صفحهٔ پروژه اعمال می‌شود." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در ذخیره." });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (!currentProject) return;
    setDraftCover(currentProject.cover);
    setDraftStills(currentProject.stills.map((s) => ({ src: s.src, caption: { ...s.caption } })));
    setDirty(false);
    setMessage(null);
  };

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || !files.length || !currentProject) return;
    setUploading(true);
    setMessage(null);
    try {
      const uploadedAssets: GalleryAsset[] = [];
      for (const file of Array.from(files)) {
        const dataUrl = await fileToDataUrl(file);
        const res = await fetch(`/api/admin/gallery/${currentProject.slug}/upload`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename: file.name, dataUrl }),
        });
        if (res.status === 401) {
          onUnauthorized();
          return;
        }
        const json = (await res.json()) as { asset?: GalleryAsset; message?: string };
        if (!res.ok || !json.asset) {
          throw new Error(json.message || `آپلود ${file.name} ناموفق بود.`);
        }
        uploadedAssets.push(json.asset);
      }
      setList((prev) =>
        prev.map((p) =>
          p.slug === currentProject.slug
            ? { ...p, assets: [...p.assets, ...uploadedAssets] }
            : p,
        ),
      );
      setDraftStills((prev) => [
        ...prev,
        ...uploadedAssets.map((a) => ({ src: a.src, caption: { en: "", ar: "", fa: "" } })),
      ]);
      setDirty(true);
      setMessage({
        kind: "ok",
        text: `${new Intl.NumberFormat("fa-IR").format(uploadedAssets.length)} تصویر آپلود و به انتهای گالری اضافه شد. برای اعمال روی سایت، دکمهٔ «ذخیره تغییرات» را بزنید.`,
      });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در آپلود." });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDeleteAsset = async (asset: GalleryAsset) => {
    if (!currentProject || asset.origin !== "upload") return;
    if (!window.confirm(`فایل «${asset.filename}» برای همیشه حذف شود؟`)) return;
    setMessage(null);
    try {
      const qs = new URLSearchParams({ src: asset.src });
      const res = await fetch(`/api/admin/gallery/${currentProject.slug}/image?${qs.toString()}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { project?: AdminGalleryProject; message?: string };
      if (!res.ok || !json.project) {
        throw new Error(json.message || "خطا در حذف تصویر.");
      }
      setList((prev) => prev.map((p) => (p.slug === json.project!.slug ? json.project! : p)));
      setDraftCover(json.project.cover);
      setDraftStills(json.project.stills.map((s) => ({ src: s.src, caption: { ...s.caption } })));
      invalidateGalleryCache();
      setMessage({ kind: "ok", text: "تصویر حذف شد." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در حذف تصویر." });
    }
  };

  // Preview alternating rows (identical rhythm to ProjectDetail.tsx)
  const previewRows = useMemo(() => {
    const rows: Array<
      | { kind: "pair"; items: Array<{ item: GalleryStillItem; index: number }> }
      | { kind: "wide"; item: GalleryStillItem; index: number }
    > = [];
    let cursor = 0;
    let takePair = true;
    while (cursor < draftStills.length) {
      if (takePair && cursor + 1 < draftStills.length) {
        rows.push({
          kind: "pair",
          items: [
            { item: draftStills[cursor], index: cursor + 1 },
            { item: draftStills[cursor + 1], index: cursor + 2 },
          ],
        });
        cursor += 2;
      } else {
        rows.push({ kind: "wide", item: draftStills[cursor], index: cursor + 1 });
        cursor += 1;
      }
      takePair = !takePair;
    }
    return rows;
  }, [draftStills]);

  const captionText = (caption: Localized) => {
    if (previewLang === "fa") {
      return caption.fa || faCopy[caption.en] || caption.en || caption.ar || "";
    }
    if (previewLang === "ar") return caption.ar || caption.en || "";
    return caption.en || caption.ar || "";
  };

  if (loading && !list.length) {
    return (
      <div className="border border-[var(--hairline)] p-12 text-center text-[13px] text-[var(--ink-muted)]">
        در حال بارگذاری پروژه‌ها…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Project selector strip with Home featured checkbox */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
        {list.map((proj) => {
          const active = proj.slug === selectedSlug;
          const liveProj = content.projects.find((p) => p.slug === proj.slug);
          const isFeatured = (liveProj ? liveProj.featuredOnHome : proj.featuredOnHome) !== false;
          return (
            <div
              key={proj.slug}
              className={cn(
                "flex flex-col gap-1.5 border p-2 transition-colors",
                active
                  ? "border-[var(--ink)] bg-[var(--surface)]/70"
                  : "border-[var(--hairline)] bg-[var(--bg)] hover:border-[var(--ink)]/50",
              )}
            >
              <button
                type="button"
                onClick={() => selectProject(proj.slug)}
                className="flex items-center gap-2.5 text-start"
              >
                <img
                  src={proj.cover}
                  alt=""
                  className="h-9 w-12 shrink-0 bg-[var(--surface)] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[9.5px] text-[var(--ink-muted)]">
                    {String(proj.order).padStart(2, "0")}
                  </div>
                  <div className="truncate text-[11.5px] font-medium text-[var(--ink)]">
                    {faProjectTitle(proj.title.en, proj.title.ar, proj.title.fa)}
                  </div>
                </div>
              </button>
              <label className="flex cursor-pointer items-center gap-1.5 border-t border-[var(--hairline)]/60 pt-1.5 text-[10px] text-[var(--ink-secondary)]">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => void handleToggleFeatured(proj, e.target.checked)}
                  className="h-3 w-3 accent-[var(--ink)]"
                />
                <span>نمایش در صفحه اصلی</span>
              </label>
            </div>
          );
        })}
      </div>

      {currentProject && (
        <>
          {/* Sticky action bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--hairline)] bg-[var(--surface)]/50 p-3.5">
            <div>
              <h2 className="text-[14px] font-medium text-[var(--ink)]">
                {String(currentProject.order).padStart(2, "0")} /{" "}
                {faProjectTitle(currentProject.title.en, currentProject.title.ar)}
                <span className="ms-2 font-mono text-[11px] font-normal text-[var(--ink-muted)]">
                  ({currentProject.title.en})
                </span>
              </h2>
              <p className="mt-0.5 text-[11.5px] text-[var(--ink-secondary)]">
                عکس‌ها را با کشیدن (Drag & Drop) یا دکمه‌های بالا/پایین مرتب کنید و در سمت مقابل پیش‌نمایش زنده ببینید.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/projects/${currentProject.slug}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-[var(--hairline)] px-3 py-1.5 text-[12px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
              >
                مشاهده صفحه واقعی ↗
              </a>
              {dirty && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="border border-[var(--hairline)] px-3 py-1.5 text-[12px] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                >
                  انصراف
                </button>
              )}
              <button
                type="button"
                disabled={!dirty || saving}
                onClick={() => void handleSave()}
                className={cn(
                  "border px-4 py-1.5 text-[12px] font-medium transition-colors",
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

          {/* Split view: Editor + Live Project Page Preview */}
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] xl:items-start">
            {/* LEFT/START: Editor */}
            <div className="space-y-5">
              {/* Cover box */}
              <section className="border border-[var(--hairline)] p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="text-[13px] font-medium text-[var(--ink)]">تصویر کاور (صفحه اصلی و هدر پروژه)</h3>
                  <span className="text-[10.5px] text-[var(--ink-muted)]">نسبت ۱۶:۹</span>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--surface)] sm:w-48 sm:shrink-0">
                    <img src={draftCover} alt="کاور پروژه" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5 text-[11.5px] text-[var(--ink-secondary)]">
                    <p className="truncate font-mono text-[10.5px] text-[var(--ink-muted)]" dir="ltr">
                      {draftCover}
                    </p>
                    <p>برای تغییر کاور، روی دکمهٔ «کاور» هر یک از تصاویر گالری یا کتابخانه کلیک کنید.</p>
                  </div>
                </div>
              </section>

              {/* Ordered Stills List */}
              <section className="border border-[var(--hairline)] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[13px] font-medium text-[var(--ink)]">
                    ترتیب تصاویر گالری پروژه ({new Intl.NumberFormat("fa-IR").format(draftStills.length)})
                  </h3>
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
                      multiple
                      onChange={(e) => void handleUploadFiles(e.target.files)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="border border-[var(--ink)] px-3 py-1 text-[11.5px] text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-[var(--bg)]"
                    >
                      {uploading ? "در حال آپلود…" : "+ آپلود عکس جدید"}
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {draftStills.map((item, idx) => {
                    const isCover = item.src === draftCover;
                    const isDragTarget = dragOverIndex === idx && dragIndex !== idx;
                    return (
                      <div
                        key={`${item.src}-${idx}`}
                        draggable
                        onDragStart={() => setDragIndex(idx)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (dragOverIndex !== idx) setDragOverIndex(idx);
                        }}
                        onDragLeave={() => {
                          if (dragOverIndex === idx) setDragOverIndex(null);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (dragIndex !== null && dragIndex !== idx) {
                            moveStill(dragIndex, idx);
                          }
                          setDragIndex(null);
                          setDragOverIndex(null);
                        }}
                        onDragEnd={() => {
                          setDragIndex(null);
                          setDragOverIndex(null);
                        }}
                        className={cn(
                          "flex flex-col gap-3 border p-2.5 transition-colors sm:flex-row sm:items-center",
                          dragIndex === idx ? "opacity-45" : "opacity-100",
                          isDragTarget
                            ? "border-[var(--ink)] bg-[var(--surface)]"
                            : "border-[var(--hairline)] bg-[var(--bg)]",
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            title="برای جابه‌جایی بکشید"
                            className="cursor-grab select-none px-1 text-[15px] text-[var(--ink-muted)] active:cursor-grabbing"
                          >
                            ⋮⋮
                          </span>
                          <span className="w-6 text-center font-mono text-[11px] font-medium text-[var(--ink)]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <img
                            src={item.src}
                            alt=""
                            className="h-14 w-20 shrink-0 bg-[var(--surface)] object-cover"
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="truncate font-mono text-[10px] text-[var(--ink-muted)]" dir="ltr">
                            {item.src}
                          </div>
                          <div className="grid gap-1.5 sm:grid-cols-3">
                            <input
                              type="text"
                              dir="rtl"
                              value={item.caption.fa ?? ""}
                              onChange={(e) => updateCaption(idx, "fa", e.target.value)}
                              placeholder={item.caption.fa || faCopy[item.caption.en] || "کپشن فارسی"}
                              className="w-full border border-[var(--hairline)] bg-transparent px-2 py-1 text-[11px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink)] focus:outline-none"
                            />
                            <input
                              type="text"
                              dir="ltr"
                              value={item.caption.en ?? ""}
                              onChange={(e) => updateCaption(idx, "en", e.target.value)}
                              placeholder="English caption"
                              className="w-full border border-[var(--hairline)] bg-transparent px-2 py-1 text-[11px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink)] focus:outline-none"
                            />
                            <input
                              type="text"
                              dir="rtl"
                              value={item.caption.ar ?? ""}
                              onChange={(e) => updateCaption(idx, "ar", e.target.value)}
                              placeholder="التعليق العربي"
                              className="w-full border border-[var(--hairline)] bg-transparent px-2 py-1 text-[11px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink)] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1 sm:flex-col sm:items-end">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveStill(idx, idx - 1)}
                              title="انتقال به قبل"
                              className="border border-[var(--hairline)] px-2 py-0.5 text-[11px] text-[var(--ink)] hover:border-[var(--ink)] disabled:opacity-30"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={idx === draftStills.length - 1}
                              onClick={() => moveStill(idx, idx + 1)}
                              title="انتقال به بعد"
                              className="border border-[var(--hairline)] px-2 py-0.5 text-[11px] text-[var(--ink)] hover:border-[var(--ink)] disabled:opacity-30"
                            >
                              ↓
                            </button>
                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={() => swapWithFirst(idx)}
                                title="قراردادن به عنوان عکس اول"
                                className="border border-[var(--hairline)] px-2 py-0.5 text-[10.5px] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                              >
                                اول
                              </button>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setAsCover(item.src)}
                              className={cn(
                                "border px-2 py-0.5 text-[10.5px]",
                                isCover
                                  ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                                  : "border-[var(--hairline)] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)]",
                              )}
                            >
                              {isCover ? "کاور ✓" : "کاور"}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeStill(idx)}
                              title="برداشتن از گالری"
                              className="border border-[var(--hairline)] px-2 py-0.5 text-[10.5px] text-red-600 hover:border-red-500 dark:text-red-400"
                            >
                              حذف
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Full Asset Library for this Project */}
              <section className="border border-[var(--hairline)] p-4">
                <h3 className="mb-3 text-[13px] font-medium text-[var(--ink)]">
                  کتابخانهٔ همهٔ تصاویر این پروژه ({new Intl.NumberFormat("fa-IR").format(currentProject.assets.length)})
                </h3>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {currentProject.assets.map((asset) => {
                    const inGallery = activeSrcSet.has(asset.src);
                    const isCover = draftCover === asset.src;
                    return (
                      <div key={asset.src} className="flex flex-col border border-[var(--hairline)] p-2">
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface)]">
                          <img src={asset.src} alt={asset.filename} className="h-full w-full object-cover" />
                          <span className="absolute start-1 top-1 bg-[var(--bg)]/90 px-1.5 py-0.5 text-[9.5px] text-[var(--ink)]">
                            {asset.origin === "upload" ? "آپلودی" : "پیش‌فرض"}
                          </span>
                        </div>
                        <div className="mt-1.5 truncate font-mono text-[9.5px] text-[var(--ink-muted)]" dir="ltr">
                          {asset.filename}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {!inGallery && (
                            <button
                              type="button"
                              onClick={() => addAssetToStills(asset)}
                              className="border border-[var(--ink)] px-2 py-0.5 text-[10px] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)]"
                            >
                              + افزودن به گالری
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setAsCover(asset.src)}
                            className={cn(
                              "border px-2 py-0.5 text-[10px]",
                              isCover
                                ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                                : "border-[var(--hairline)] text-[var(--ink-secondary)] hover:border-[var(--ink)]",
                            )}
                          >
                            {isCover ? "کاور ✓" : "کاور"}
                          </button>
                          {asset.origin === "upload" && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteAsset(asset)}
                              className="border border-[var(--hairline)] px-2 py-0.5 text-[10px] text-red-600 hover:border-red-500 dark:text-red-400"
                            >
                              حذف فایل
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* RIGHT/END: Live Project Page Preview */}
            <section className="border border-[var(--hairline)] bg-[var(--bg)] xl:sticky xl:top-20">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] px-4 py-2.5">
                <span className="text-[12px] font-medium text-[var(--ink)]">
                  پیش‌نمایش زندهٔ صفحهٔ پروژه
                </span>
                <div className="flex items-center gap-1" role="group" aria-label="زبان پیش‌نمایش">
                  {(["fa", "en", "ar"] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setPreviewLang(lang)}
                      className={cn(
                        "border px-2 py-0.5 text-[10.5px]",
                        previewLang === lang
                          ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                          : "border-[var(--hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)]",
                      )}
                    >
                      {lang === "fa" ? "فارسی" : lang === "en" ? "EN" : "عربي"}
                    </button>
                  ))}
                </div>
              </div>

              <div
                dir={previewLang === "en" ? "ltr" : "rtl"}
                className="relative max-h-[78vh] overflow-y-auto bg-[var(--bg)] p-5 sm:p-6"
              >
                <div className="flex gap-4">
                  {/* Main preview column */}
                  <div className="min-w-0 flex-1 space-y-5">
                    {/* Project Header */}
                    <div className="grid gap-3 border-b border-[var(--hairline)]/60 pb-4 sm:grid-cols-[1.4fr_0.8fr]">
                      <div>
                        <p className="text-[13px] font-medium text-[var(--ink)]">
                          {previewLang === "fa"
                            ? faProjectTitle(
                                currentProject.title.en,
                                currentProject.title.ar,
                                currentProject.title.fa,
                              )
                            : previewLang === "ar"
                              ? currentProject.title.ar
                              : currentProject.title.en}
                        </p>
                        {staticMeta && (
                          <p className="mt-1.5 line-clamp-2 text-[10.5px] leading-relaxed text-[var(--ink-secondary)]">
                            {previewLang === "en"
                              ? staticMeta.logline.en
                              : previewLang === "ar"
                                ? staticMeta.logline.ar
                                : staticMeta.logline.fa ||
                                  faCopy[staticMeta.logline.en] ||
                                  staticMeta.logline.en}
                          </p>
                        )}
                      </div>
                      {staticMeta && (
                        <div className="space-y-1 text-[9.5px] text-[var(--ink-muted)]">
                          <div>{staticMeta.year}</div>
                          <div>
                            {previewLang === "en"
                              ? staticMeta.format.en
                              : previewLang === "ar"
                                ? staticMeta.format.ar
                                : staticMeta.format.fa ||
                                  faCopy[staticMeta.format.en] ||
                                  staticMeta.format.ar}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Hero Cover */}
                    <figure>
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--surface)]">
                        <img src={draftCover} alt="" className="h-full w-full object-cover" />
                        <span className="absolute bottom-1.5 start-1.5 bg-[var(--bg)]/85 px-1.5 py-0.5 text-[9px] text-[var(--ink)]">
                          کاور / Hero
                        </span>
                      </div>
                    </figure>

                    {/* Alternating gallery rows */}
                    <div className="space-y-2.5">
                      {previewRows.map((row, rIdx) =>
                        row.kind === "pair" ? (
                          <div key={`p-${rIdx}`} className="grid grid-cols-2 gap-2.5">
                            {row.items.map(({ item, index }) => (
                              <figure key={`${item.src}-${index}`}>
                                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface)]">
                                  <img src={item.src} alt="" className="h-full w-full object-cover" />
                                </div>
                                <figcaption className="mt-1 flex items-baseline justify-between gap-2 text-[9px] text-[var(--ink-muted)]">
                                  <span className="truncate">{captionText(item.caption) || "—"}</span>
                                  <span className="font-mono">{String(index).padStart(2, "0")}</span>
                                </figcaption>
                              </figure>
                            ))}
                          </div>
                        ) : (
                          <figure key={`w-${rIdx}`}>
                            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--surface)]">
                              <img src={row.item.src} alt="" className="h-full w-full object-cover" />
                            </div>
                            <figcaption className="mt-1 flex items-baseline justify-between gap-2 text-[9px] text-[var(--ink-muted)]">
                              <span className="truncate">{captionText(row.item.caption) || "—"}</span>
                              <span className="font-mono">{String(row.index).padStart(2, "0")}</span>
                            </figcaption>
                          </figure>
                        ),
                      )}
                    </div>
                  </div>

                  {/* Mini floating minimap preview */}
                  <div className="hidden w-11 shrink-0 sm:block">
                    <div className="sticky top-2 flex flex-col gap-[2px] border border-[var(--ink)]/20 p-[2px]">
                      <div className="aspect-[16/9] w-full overflow-hidden bg-[var(--surface)]">
                        <img src={draftCover} alt="" className="h-full w-full object-cover" />
                      </div>
                      {previewRows.map((row, rIdx) =>
                        row.kind === "pair" ? (
                          <div key={`mp-${rIdx}`} className="grid grid-cols-2 gap-[1px]">
                            {row.items.map(({ item, index }) => (
                              <div
                                key={`${item.src}-${index}`}
                                className="aspect-[4/3] w-full overflow-hidden bg-[var(--surface)]"
                              >
                                <img src={item.src} alt="" className="h-full w-full object-cover" />
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div key={`mw-${rIdx}`} className="aspect-[16/9] w-full overflow-hidden bg-[var(--surface)]">
                            <img src={row.item.src} alt="" className="h-full w-full object-cover" />
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

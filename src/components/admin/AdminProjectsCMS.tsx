"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useContent } from "@/context/ContentContext";
import type { Category, ContentOverrides, Localized, Project } from "@/data/types";
import { cn } from "@/lib/cn";
import { invalidateGalleryCache } from "@/lib/galleryClient";
import {
  ADMIN_LANG_TABS,
  AdminField,
  AdminLangTabs,
  AdminMessage,
  AdminSaveBar,
  AdminSwitch,
  type EditLang,
} from "./AdminUI";

type SubTab = "info" | "structure" | "gallery";

const SUB_TABS: Array<{ id: SubTab; label: string }> = [
  { id: "info", label: "۱. اطلاعات و متون" },
  { id: "structure", label: "۲. ساختار، آمار و جشنواره‌ها" },
  { id: "gallery", label: "۳. گالری و پیش‌نمایش زنده" },
];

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
  hidden?: boolean;
  custom?: boolean;
  title: { en: string; ar: string; fa?: string };
  cover: string;
  stills: GalleryStillItem[];
  assets: GalleryAsset[];
  updatedAt: string | null;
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

function emptyLoc(): Localized {
  return { en: "", ar: "", fa: "" };
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("خطا در خواندن فایل."));
    reader.readAsDataURL(file);
  });
}

function cloneProject(project: Project): Project {
  return JSON.parse(JSON.stringify(project)) as Project;
}

function cloneGalleryDraft(item: AdminGalleryProject): { cover: string; stills: GalleryStillItem[] } {
  return {
    cover: item.cover,
    stills: item.stills.map((s) => ({
      src: s.src,
      caption: {
        en: s.caption?.en ?? "",
        ar: s.caption?.ar ?? "",
        fa: s.caption?.fa ?? "",
      },
    })),
  };
}

export default function AdminProjectsCMS({
  onUnauthorized,
}: {
  onUnauthorized: () => void;
}) {
  const { content, featuredProjects, hydratedFromServer, applyOverrides } = useContent();
  const [selectedSlug, setSelectedSlug] = useState(content.projects[0]?.slug || "alderee");
  const [subTab, setSubTab] = useState<SubTab>("info");
  const [editLang, setEditLang] = useState<EditLang>("fa");
  const [draft, setDraft] = useState<Project | null>(null);
  const [dirtyProject, setDirtyProject] = useState(false);
  const [galleryList, setGalleryList] = useState<AdminGalleryProject[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(true);
  const [galleryDraft, setGalleryDraft] = useState<{ cover: string; stills: GalleryStillItem[] } | null>(
    null,
  );
  const [dirtyGallery, setDirtyGallery] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [togglingSlug, setTogglingSlug] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [previewLang, setPreviewLang] = useState<EditLang>("fa");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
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

  const fileInputRef = useRef<HTMLInputElement>(null);
  const draftDirtyRef = useRef(false);
  const galleryDirtyRef = useRef(false);
  const selectedSlugRef = useRef(selectedSlug);
  const gallerySelectedRef = useRef<string | null>(null);

  useEffect(() => {
    draftDirtyRef.current = dirtyProject;
  }, [dirtyProject]);

  useEffect(() => {
    galleryDirtyRef.current = dirtyGallery;
  }, [dirtyGallery]);

  const liveProject = useMemo(
    () => content.projects.find((p) => p.slug === selectedSlug) || content.projects[0],
    [content.projects, selectedSlug],
  );

  useEffect(() => {
    if (!liveProject) return;
    const slugChanged = selectedSlugRef.current !== selectedSlug;
    if (slugChanged) selectedSlugRef.current = selectedSlug;
    if (!slugChanged && draftDirtyRef.current) return;
    setDraft(cloneProject(liveProject));
    setDirtyProject(false);
  }, [liveProject, selectedSlug, hydratedFromServer]);

  const loadGalleries = useCallback(
    async (keepSlug?: string) => {
      setGalleryLoading(true);
      try {
        const res = await fetch("/api/admin/gallery", { cache: "no-store" });
        if (res.status === 401) {
          onUnauthorized();
          return;
        }
        if (!res.ok) throw new Error("خطا در دریافت گالری پروژه‌ها.");
        const json = (await res.json()) as { projects?: AdminGalleryProject[] };
        const items = json.projects || [];
        setGalleryList(items);
        const targetSlug = keepSlug || selectedSlug;
        const target =
          items.find((p) => p.slug === targetSlug) ||
          items.find((p) => p.slug === selectedSlug) ||
          items[0];
        if (target && !galleryDirtyRef.current) {
          gallerySelectedRef.current = target.slug;
          setGalleryDraft(cloneGalleryDraft(target));
          setDirtyGallery(false);
        }
      } catch (err) {
        setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در بارگذاری گالری." });
      } finally {
        setGalleryLoading(false);
      }
    },
    [onUnauthorized, selectedSlug],
  );

  useEffect(() => {
    void loadGalleries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync selected project gallery draft (unless the owner has unsaved gallery edits).
  useEffect(() => {
    if (!galleryList.length) return;
    const found = galleryList.find((p) => p.slug === selectedSlug);
    if (!found) return;
    const slugChanged = gallerySelectedRef.current !== selectedSlug;
    if (!slugChanged && galleryDirtyRef.current) return;
    gallerySelectedRef.current = selectedSlug;
    setGalleryDraft(cloneGalleryDraft(found));
    setDirtyGallery(false);
  }, [galleryList, selectedSlug]);

  const selectedGalleryMeta = useMemo(
    () => galleryList.find((p) => p.slug === selectedSlug) || null,
    [galleryList, selectedSlug],
  );

  const selectSlug = (slug: string) => {
    if ((dirtyProject || dirtyGallery) && !window.confirm("تغییرات ذخیره‌نشده دارید. بدون ذخیره جابه‌جا شوید؟")) {
      return;
    }
    if (dirtyProject) setDirtyProject(false);
    if (dirtyGallery) setDirtyGallery(false);
    draftDirtyRef.current = false;
    galleryDirtyRef.current = false;
    setSelectedSlug(slug);
    setMessage(null);
  };

  const updateField = <K extends keyof Project>(key: K, value: Project[K]) => {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
    setDirtyProject(true);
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
    updateField(key, setLoc(draft[key], editLang, value));
  };

  const handleToggleFeatured = async (proj: Project, nextVal: boolean) => {
    const visibleFeatured = content.projects.filter(
      (p) => p.hidden !== true && p.featuredOnHome !== false,
    ).length;
    if (!nextVal && proj.featuredOnHome !== false && proj.hidden !== true && visibleFeatured <= 1) {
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
        body: JSON.stringify({ projects: { [proj.slug]: { featuredOnHome: nextVal } } }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { content?: ContentOverrides; message?: string };
      if (!res.ok || !json.content) throw new Error(json.message || "خطا در تغییر وضعیت نمایش.");
      applyOverrides(json.content);
      if (selectedSlug === proj.slug) {
        setDraft((prev) => (prev ? { ...prev, featuredOnHome: nextVal } : prev));
      }
      window.dispatchEvent(new Event("admin-storage-updated"));
      setMessage({
        kind: "ok",
        text: nextVal
          ? `«${proj.title.fa || proj.title.en}» به صفحه اصلی اضافه شد.`
          : `«${proj.title.fa || proj.title.en}» از صفحه اصلی پنهان شد.`,
      });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا." });
    } finally {
      setTogglingSlug(null);
    }
  };

  const handleToggleHidden = async (proj: Project, nextHidden: boolean) => {
    setTogglingSlug(proj.slug);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projects: { [proj.slug]: { hidden: nextHidden } } }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { content?: ContentOverrides; message?: string };
      if (!res.ok || !json.content) throw new Error(json.message || "خطا در تغییر وضعیت انتشار.");
      applyOverrides(json.content);
      if (selectedSlug === proj.slug) {
        setDraft((prev) => (prev ? { ...prev, hidden: nextHidden } : prev));
      }
      window.dispatchEvent(new Event("admin-storage-updated"));
      setMessage({
        kind: "ok",
        text: nextHidden
          ? `«${proj.title.fa || proj.title.en}» مخفی شد و از سایت عمومی، فیلموگرافی، نقشه سایت و صفحه اختصاصی (۴۰۴) حذف شد.`
          : `«${proj.title.fa || proj.title.en}» منتشر شد و دوباره در سایت عمومی در دسترس است.`,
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
      window.dispatchEvent(new Event("admin-storage-updated"));
      setMessage({ kind: "ok", text: "ترتیب نمایش پروژه‌ها ذخیره شد." });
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
      selectedSlugRef.current = json.slug;
      setShowCreate(false);
      setSubTab("info");
      setNewTitleEn("");
      setNewTitleFa("");
      setNewTitleAr("");
      setNewSlug("");
      setNewLoglineEn("");
      setNewLoglineFa("");
      setNewFeatured(true);
      await loadGalleries(json.slug);
      window.dispatchEvent(new Event("admin-storage-updated"));
      setMessage({
        kind: "ok",
        text: `پروژه جدید (/${json.slug}/) ساخته شد. اکنون می‌توانید متن‌ها و گالری آن را کامل کنید.`,
      });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در ایجاد." });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCustom = async (proj: Project) => {
    if (!proj.custom) return;
    if (!window.confirm(`پروژه «${proj.title.fa || proj.title.en}» برای همیشه حذف شود؟`)) return;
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
      const nextSlug = content.projects.find((p) => p.slug !== proj.slug)?.slug || "alderee";
      setSelectedSlug(nextSlug);
      setDirtyProject(false);
      setDirtyGallery(false);
      window.dispatchEvent(new Event("admin-storage-updated"));
      setMessage({ kind: "ok", text: "پروژه سفارشی حذف شد." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا." });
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
      setDirtyProject(false);
      draftDirtyRef.current = false;
      window.dispatchEvent(new Event("admin-storage-updated"));
      setMessage({ kind: "ok", text: "این پروژه به تنظیمات پیش‌فرض بازگردانده شد." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در بازنشانی." });
    } finally {
      setSaving(false);
    }
  };

  // --- Gallery editing helpers ---
  const updateGalleryStill = (index: number, updater: (item: GalleryStillItem) => GalleryStillItem) => {
    setGalleryDraft((prev) =>
      prev ? { ...prev, stills: prev.stills.map((item, i) => (i === index ? updater(item) : item)) } : prev,
    );
    setDirtyGallery(true);
    setMessage(null);
  };

  const moveStill = (from: number, to: number) => {
    if (!galleryDraft || from === to || from < 0 || to < 0 || to >= galleryDraft.stills.length) return;
    setGalleryDraft((prev) => {
      if (!prev) return prev;
      const next = prev.stills.slice();
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return { ...prev, stills: next };
    });
    setDirtyGallery(true);
    setMessage(null);
  };

  const removeStill = (index: number) => {
    if (!galleryDraft) return;
    if (galleryDraft.stills.length <= 1) {
      setMessage({ kind: "err", text: "حداقل یک تصویر باید در گالری پروژه باقی بماند." });
      return;
    }
    setGalleryDraft((prev) =>
      prev ? { ...prev, stills: prev.stills.filter((_, i) => i !== index) } : prev,
    );
    setDirtyGallery(true);
    setMessage(null);
  };

  const addAssetToStills = (asset: GalleryAsset) => {
    setGalleryDraft((prev) =>
      prev ? { ...prev, stills: [...prev.stills, { src: asset.src, caption: emptyLoc() }] } : prev,
    );
    setDirtyGallery(true);
    setMessage(null);
  };

  const setAsCover = (src: string) => {
    setGalleryDraft((prev) => (prev ? { ...prev, cover: src } : prev));
    setDirtyGallery(true);
    setMessage(null);
  };

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || !files.length || !draft) return;
    setUploading(true);
    setMessage(null);
    try {
      const uploadedAssets: GalleryAsset[] = [];
      for (const file of Array.from(files)) {
        const dataUrl = await fileToDataUrl(file);
        const res = await fetch(`/api/admin/gallery/${draft.slug}/upload`, {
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
      setGalleryList((prev) =>
        prev.map((p) =>
          p.slug === draft.slug ? { ...p, assets: [...p.assets, ...uploadedAssets] } : p,
        ),
      );
      setGalleryDraft((prev) =>
        prev
          ? {
              ...prev,
              stills: [
                ...prev.stills,
                ...uploadedAssets.map((a) => ({ src: a.src, caption: emptyLoc() })),
              ],
            }
          : prev,
      );
      setDirtyGallery(true);
      setMessage({
        kind: "ok",
        text: `${new Intl.NumberFormat("fa-IR").format(uploadedAssets.length)} تصویر آپلود و به انتهای گالری اضافه شد. برای اعمال روی سایت، «ذخیره تغییرات» را بزنید.`,
      });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در آپلود." });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDeleteAsset = async (asset: GalleryAsset) => {
    if (!draft || asset.origin !== "upload") return;
    if (!window.confirm(`فایل «${asset.filename}» برای همیشه حذف شود؟`)) return;
    setMessage(null);
    try {
      const qs = new URLSearchParams({ src: asset.src });
      const res = await fetch(`/api/admin/gallery/${draft.slug}/image?${qs.toString()}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const json = (await res.json()) as { project?: AdminGalleryProject; message?: string };
      if (!res.ok || !json.project) throw new Error(json.message || "خطا در حذف تصویر.");
      const updated = json.project;
      setGalleryList((prev) => prev.map((p) => (p.slug === updated.slug ? updated : p)));
      setGalleryDraft(cloneGalleryDraft(updated));
      setDirtyGallery(false);
      galleryDirtyRef.current = false;
      invalidateGalleryCache();
      window.dispatchEvent(new Event("admin-storage-updated"));
      setMessage({ kind: "ok", text: "تصویر حذف شد." });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در حذف تصویر." });
    }
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    setMessage(null);
    try {
      let savedContent: ContentOverrides | null = null;
      let savedGallery: AdminGalleryProject | null = null;

      if (dirtyProject) {
        const res = await fetch("/api/admin/content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ projects: { [draft.slug]: draft } }),
        });
        if (res.status === 401) {
          onUnauthorized();
          return;
        }
        const json = (await res.json()) as {
          ok?: boolean;
          content?: ContentOverrides;
          message?: string;
        };
        if (!res.ok || !json.content) throw new Error(json.message || "خطا در ذخیره پروژه.");
        savedContent = json.content;
      }

      if (dirtyGallery && galleryDraft) {
        const res = await fetch(`/api/admin/gallery/${draft.slug}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cover: galleryDraft.cover, stills: galleryDraft.stills }),
        });
        if (res.status === 401) {
          onUnauthorized();
          return;
        }
        const json = (await res.json()) as { project?: AdminGalleryProject; message?: string };
        if (!res.ok || !json.project) throw new Error(json.message || "خطا در ذخیره گالری.");
        savedGallery = json.project;
      }

      if (savedContent) applyOverrides(savedContent);
      if (savedGallery) {
        setGalleryList((prev) => prev.map((p) => (p.slug === savedGallery!.slug ? savedGallery! : p)));
        setGalleryDraft(cloneGalleryDraft(savedGallery));
        invalidateGalleryCache();
      }
      setDirtyProject(false);
      setDirtyGallery(false);
      draftDirtyRef.current = false;
      galleryDirtyRef.current = false;
      window.dispatchEvent(new Event("admin-storage-updated"));
      setMessage({
        kind: "ok",
        text: "اطلاعات پروژه و گالری ذخیره شد و بلافاصله روی سایت نمایش داده می‌شود.",
      });
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در ذخیره." });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    const live = content.projects.find((p) => p.slug === selectedSlug);
    if (live) setDraft(cloneProject(live));
    const gal = galleryList.find((p) => p.slug === selectedSlug);
    if (gal) setGalleryDraft(cloneGalleryDraft(gal));
    setDirtyProject(false);
    setDirtyGallery(false);
    draftDirtyRef.current = false;
    galleryDirtyRef.current = false;
    setMessage(null);
  };

  const activeSrcSet = useMemo(
    () => new Set((galleryDraft?.stills || []).map((s) => s.src)),
    [galleryDraft],
  );

  const previewText = (loc: Localized | undefined) => {
    if (!loc) return "";
    const picked = loc[previewLang];
    if (picked !== undefined && picked !== null) return picked;
    return loc.en ?? "";
  };

  const previewRows = useMemo(() => {
    const stills = galleryDraft?.stills || [];
    const rows: Array<
      | { kind: "pair"; items: Array<{ item: GalleryStillItem; index: number }> }
      | { kind: "wide"; item: GalleryStillItem; index: number }
    > = [];
    let cursor = 0;
    let takePair = true;
    while (cursor < stills.length) {
      if (takePair && cursor + 1 < stills.length) {
        rows.push({
          kind: "pair",
          items: [
            { item: stills[cursor], index: cursor + 1 },
            { item: stills[cursor + 1], index: cursor + 2 },
          ],
        });
        cursor += 2;
      } else {
        rows.push({ kind: "wide", item: stills[cursor], index: cursor + 1 });
        cursor += 1;
      }
      takePair = !takePair;
    }
    return rows;
  }, [galleryDraft]);

  const dir = editLang === "en" ? "ltr" : "rtl";
  const faFmt = new Intl.NumberFormat("fa-IR");
  const dirtyAny = dirtyProject || dirtyGallery;

  return (
    <div className="grid gap-5 xl:grid-cols-[280px_minmax(0,1fr)] xl:items-start">
      {/* Master list */}
      <aside className="admin-card p-4 xl:sticky xl:top-[78px]">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[13px] font-semibold text-[var(--admin-ink)]">
              پروژه‌ها
              <span className="ms-1.5 text-[10.5px] font-normal text-[var(--admin-muted)]">
                {faFmt.format(content.projects.length)}
              </span>
            </h2>
            <p className="mt-0.5 text-[10.5px] text-[var(--admin-muted)]">
              {faFmt.format(featuredProjects.length)} پروژه در صفحه اصلی
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="admin-btn admin-btn-primary px-2.5 py-1.5 text-[11px]"
          >
            + پروژه
          </button>
        </div>

        <div className="max-h-[calc(100vh-230px)] space-y-1.5 overflow-y-auto pe-1">
          {content.projects.map((p, idx) => {
            const active = p.slug === selectedSlug;
            const isFeatured = p.featuredOnHome !== false;
            const isHidden = p.hidden === true;
            const busy = togglingSlug === p.slug;
            const gal = galleryList.find((g) => g.slug === p.slug);
            const thumb = gal?.cover || `/images/projects/${p.slug}/cover.svg`;
            return (
              <div
                key={p.slug}
                className={cn(
                  "rounded-xl border p-2.5 transition-colors",
                  active
                    ? "border-[var(--admin-line-strong)] bg-[var(--admin-hover)]"
                    : "border-transparent hover:bg-[var(--admin-hover)]",
                )}
              >
                <button
                  type="button"
                  onClick={() => selectSlug(p.slug)}
                  className="flex w-full items-center gap-2.5 text-start"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumb}
                    alt=""
                    className="h-10 w-14 shrink-0 rounded-lg bg-[var(--admin-inset)] object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] text-[var(--admin-muted)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      {p.custom && <span className="admin-pill px-1.5 py-0 text-[9px]">جدید</span>}
                    </span>
                    <span className="mt-0.5 block truncate text-[12px] font-medium text-[var(--admin-ink)]">
                      {p.title.fa || p.title.en}
                    </span>
                    <span className="mt-1 inline-flex items-center gap-1.5">
                      <span
                        className={cn(
                          "admin-pill px-1.5 py-0 text-[9.5px]",
                          isHidden
                            ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                            : "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                        )}
                      >
                        {isHidden ? "مخفی" : "منتشرشده"}
                      </span>
                    </span>
                  </span>
                </button>

                <div className="mt-2 flex items-center justify-between gap-1.5 border-t border-[var(--admin-line)] pt-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleToggleFeatured(p, !isFeatured)}
                    className={cn(
                      "admin-btn h-7 px-2 py-0 text-[10.5px]",
                      isFeatured && "border-[var(--admin-line-strong)] text-[var(--admin-ink)]",
                    )}
                    title="نمایش یا عدم نمایش در صفحه اصلی"
                  >
                    صفحه اصلی {isFeatured ? "✓" : ""}
                  </button>
                  <div className="flex items-center gap-1">
                    <AdminSwitch
                      checked={!isHidden}
                      onChange={(next) => void handleToggleHidden(p, !next)}
                      disabled={busy}
                      label={isHidden ? "انتشار پروژه" : "مخفی کردن پروژه"}
                    />
                    <button
                      type="button"
                      disabled={idx === 0 || busy}
                      onClick={() => void handleMoveProject(idx, -1)}
                      title="انتقال به بالا"
                      className="admin-btn h-7 w-7 px-0 py-0 text-[11px]"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={idx === content.projects.length - 1 || busy}
                      onClick={() => void handleMoveProject(idx, 1)}
                      title="انتقال به پایین"
                      className="admin-btn h-7 w-7 px-0 py-0 text-[11px]"
                    >
                      ↓
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Detail workspace */}
      <section className="min-w-0 space-y-5">
        <AdminMessage message={message} />

        {draft && (
          <>
            <div className="admin-card p-5 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-[17px] font-semibold text-[var(--admin-ink)]">
                      {draft.title.fa || draft.title.en}
                    </h2>
                    <span
                      className={cn(
                        "admin-pill",
                        draft.hidden
                          ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                          : "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                      )}
                    >
                      {draft.hidden ? "مخفی" : "منتشرشده"}
                    </span>
                    {draft.featuredOnHome !== false && !draft.hidden && (
                      <span className="admin-pill">در صفحه اصلی</span>
                    )}
                  </div>
                  <p className="mt-1 font-mono text-[10.5px] text-[var(--admin-muted)]" dir="ltr">
                    /{draft.slug}/ · {draft.title.en}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`/fa/projects/${draft.slug}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-btn"
                  >
                    پیش‌نمایش صفحه ↗
                  </a>
                  {draft.custom ? (
                    <button
                      type="button"
                      onClick={() => void handleDeleteCustom(draft)}
                      className="admin-btn admin-btn-danger"
                    >
                      حذف پروژه
                    </button>
                  ) : (
                    <button type="button" onClick={() => void handleResetProject()} className="admin-btn">
                      بازگشت به پیش‌فرض
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--admin-line)] pt-4">
                <div
                  className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--admin-line)] bg-[var(--admin-inset)] p-1"
                  role="tablist"
                  aria-label="بخش‌های پروژه"
                >
                  {SUB_TABS.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      role="tab"
                      aria-selected={subTab === st.id}
                      onClick={() => setSubTab(st.id)}
                      className={cn(
                        "rounded-lg px-3 py-1.5 text-[11.5px] font-medium transition",
                        subTab === st.id
                          ? "bg-[var(--admin-card)] text-[var(--admin-ink)] shadow-sm"
                          : "text-[var(--admin-muted)] hover:text-[var(--admin-ink-2)]",
                      )}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
                {subTab !== "gallery" && (
                  <AdminLangTabs value={editLang} onChange={setEditLang} className="ms-auto" />
                )}
              </div>
            </div>

            {subTab === "info" && (
              <>
                <div className="admin-card space-y-4 p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[13px] font-semibold text-[var(--admin-ink)]">
                      متن‌های پروژه
                    </h3>
                    <span className="text-[10.5px] text-[var(--admin-muted)]">
                      زبان فعال: {ADMIN_LANG_TABS.find((x) => x.id === editLang)?.label}
                    </span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <AdminField label="عنوان پروژه">
                      <input
                        dir={dir}
                        type="text"
                        value={getLoc(draft.title, editLang)}
                        onChange={(e) => updateLocField("title", e.target.value)}
                        className="admin-input"
                      />
                    </AdminField>
                    <AdminField label="زیرعنوان">
                      <input
                        dir={dir}
                        type="text"
                        value={getLoc(draft.subtitle, editLang)}
                        onChange={(e) => updateLocField("subtitle", e.target.value)}
                        className="admin-input"
                      />
                    </AdminField>
                  </div>

                  <AdminField label="شعار / تگ‌لاین">
                    <input
                      dir={dir}
                      type="text"
                      value={getLoc(draft.tagline, editLang)}
                      onChange={(e) => updateLocField("tagline", e.target.value)}
                      className="admin-input"
                    />
                  </AdminField>

                  <AdminField label="خلاصه کوتاه (Logline)">
                    <textarea
                      dir={dir}
                      rows={3}
                      value={getLoc(draft.logline, editLang)}
                      onChange={(e) => updateLocField("logline", e.target.value)}
                      className="admin-input"
                    />
                  </AdminField>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11.5px] font-medium text-[var(--admin-ink-2)]">
                        توضیحات تفصیلی ({ADMIN_LANG_TABS.find((x) => x.id === editLang)?.label})
                      </span>
                      <button
                        type="button"
                        onClick={() => updateField("description", [...draft.description, emptyLoc()])}
                        className="admin-btn px-2.5 py-1 text-[10.5px]"
                      >
                        + افزودن پاراگراف
                      </button>
                    </div>
                    {draft.description.map((paragraph, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <textarea
                          dir={dir}
                          rows={3}
                          value={getLoc(paragraph, editLang)}
                          onChange={(e) => {
                            const next = draft.description.slice();
                            next[i] = setLoc(paragraph, editLang, e.target.value);
                            updateField("description", next);
                          }}
                          className="admin-input"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateField(
                              "description",
                              draft.description.filter((_, idx) => idx !== i),
                            )
                          }
                          aria-label="حذف پاراگراف"
                          className="admin-btn admin-btn-danger h-8 w-8 shrink-0 px-0 py-0"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    {!draft.description.length && (
                      <p className="text-[11.5px] text-[var(--admin-muted)]">پاراگرافی ثبت نشده است.</p>
                    )}
                  </div>
                </div>

                <div className="admin-card space-y-4 p-5 sm:p-6">
                  <h3 className="text-[13px] font-semibold text-[var(--admin-ink)]">مشخصات پروژه</h3>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <AdminField label="سال تولید (مشترک)">
                      <input
                        dir="ltr"
                        type="text"
                        value={draft.year}
                        onChange={(e) => updateField("year", e.target.value)}
                        className="admin-input"
                      />
                    </AdminField>
                    <AdminField label="ژانر / دسته">
                      <select
                        value={draft.category}
                        onChange={(e) => updateField("category", e.target.value as Category)}
                        className="admin-input"
                      >
                        <option value="reality">واقع‌نما (Reality)</option>
                        <option value="drama">سریال (Drama)</option>
                        <option value="documentary">مستند (Documentary)</option>
                      </select>
                    </AdminField>
                    <AdminField label="مجموعه">
                      <select
                        value={draft.collection}
                        onChange={(e) =>
                          updateField("collection", e.target.value as Project["collection"])
                        }
                        className="admin-input"
                      >
                        <option value="formats">فرمت‌ها و سریال‌ها</option>
                        <option value="international">مستندهای بین‌المللی</option>
                      </select>
                    </AdminField>
                    <AdminField label="سمت (Role)">
                      <input
                        dir={dir}
                        type="text"
                        value={getLoc(draft.role, editLang)}
                        onChange={(e) => updateLocField("role", e.target.value)}
                        className="admin-input"
                      />
                    </AdminField>
                    <AdminField label="فرمت / قالب">
                      <input
                        dir={dir}
                        type="text"
                        value={getLoc(draft.format, editLang)}
                        onChange={(e) => updateLocField("format", e.target.value)}
                        className="admin-input"
                      />
                    </AdminField>
                    <AdminField label="تعداد قسمت">
                      <input
                        dir={dir}
                        type="text"
                        value={getLoc(draft.episodes, editLang)}
                        onChange={(e) => updateLocField("episodes", e.target.value)}
                        className="admin-input"
                      />
                    </AdminField>
                    <AdminField label="مدت زمان">
                      <input
                        dir={dir}
                        type="text"
                        value={getLoc(draft.duration, editLang)}
                        onChange={(e) => updateLocField("duration", e.target.value)}
                        className="admin-input"
                      />
                    </AdminField>
                    <AdminField label="وضعیت پخش">
                      <input
                        dir={dir}
                        type="text"
                        value={getLoc(draft.broadcast, editLang)}
                        onChange={(e) => updateLocField("broadcast", e.target.value)}
                        className="admin-input"
                      />
                    </AdminField>
                    <AdminField label="لینک تریلر (اختیاری)" hint="MP4 / WebM / YouTube / Vimeo / Aparat">
                      <input
                        dir="ltr"
                        type="url"
                        placeholder="https://... یا /uploads/..."
                        value={draft.trailerUrl || ""}
                        onChange={(e) => updateField("trailerUrl", e.target.value)}
                        className="admin-input"
                      />
                    </AdminField>
                  </div>
                </div>
              </>
            )}

            {subTab === "structure" && (
              <div className="space-y-5">
                <div className="admin-card p-5 sm:p-6">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h3 className="text-[13px] font-semibold text-[var(--admin-ink)]">
                      ساختار فرمت / رویکرد
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        updateField("mechanics", [
                          ...draft.mechanics,
                          { label: emptyLoc(), text: emptyLoc() },
                        ])
                      }
                      className="admin-btn px-2.5 py-1 text-[11px]"
                    >
                      + افزودن مورد
                    </button>
                  </div>
                  <div className="divide-y divide-[var(--admin-line)]">
                    {draft.mechanics.map((m, i) => (
                      <div key={i} className="grid gap-2 py-3 sm:grid-cols-[1fr_1.6fr_auto]">
                        <input
                          dir={dir}
                          type="text"
                          placeholder="عنوان بخش"
                          value={getLoc(m.label, editLang)}
                          onChange={(e) => {
                            const next = draft.mechanics.slice();
                            next[i] = { ...m, label: setLoc(m.label, editLang, e.target.value) };
                            updateField("mechanics", next);
                          }}
                          className="admin-input"
                        />
                        <textarea
                          dir={dir}
                          rows={2}
                          placeholder="توضیح بخش"
                          value={getLoc(m.text, editLang)}
                          onChange={(e) => {
                            const next = draft.mechanics.slice();
                            next[i] = { ...m, text: setLoc(m.text, editLang, e.target.value) };
                            updateField("mechanics", next);
                          }}
                          className="admin-input"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateField(
                              "mechanics",
                              draft.mechanics.filter((_, idx) => idx !== i),
                            )
                          }
                          aria-label="حذف مورد"
                          className="admin-btn admin-btn-danger h-8 w-8 self-start px-0 py-0"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    {!draft.mechanics.length && (
                      <p className="py-3 text-[11.5px] text-[var(--admin-muted)]">موردی ثبت نشده است.</p>
                    )}
                  </div>
                </div>

                <div className="admin-card p-5 sm:p-6">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h3 className="text-[13px] font-semibold text-[var(--admin-ink)]">
                      دستاورد و آمار کلیدی
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        updateField("impact", [
                          ...draft.impact,
                          { value: emptyLoc(), label: emptyLoc() },
                        ])
                      }
                      className="admin-btn px-2.5 py-1 text-[11px]"
                    >
                      + افزودن عدد
                    </button>
                  </div>
                  <div className="divide-y divide-[var(--admin-line)]">
                    {draft.impact.map((item, i) => (
                      <div key={i} className="grid gap-2 py-3 sm:grid-cols-[1fr_1.6fr_auto]">
                        <input
                          dir={dir}
                          type="text"
                          placeholder="مقدار"
                          value={getLoc(item.value, editLang)}
                          onChange={(e) => {
                            const next = draft.impact.slice();
                            next[i] = { ...item, value: setLoc(item.value, editLang, e.target.value) };
                            updateField("impact", next);
                          }}
                          className="admin-input"
                        />
                        <input
                          dir={dir}
                          type="text"
                          placeholder="عنوان"
                          value={getLoc(item.label, editLang)}
                          onChange={(e) => {
                            const next = draft.impact.slice();
                            next[i] = { ...item, label: setLoc(item.label, editLang, e.target.value) };
                            updateField("impact", next);
                          }}
                          className="admin-input"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateField(
                              "impact",
                              draft.impact.filter((_, idx) => idx !== i),
                            )
                          }
                          aria-label="حذف عدد"
                          className="admin-btn admin-btn-danger h-8 w-8 self-start px-0 py-0"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    {!draft.impact.length && (
                      <p className="py-3 text-[11.5px] text-[var(--admin-muted)]">موردی ثبت نشده است.</p>
                    )}
                  </div>
                </div>

                <div className="admin-card p-5 sm:p-6">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h3 className="text-[13px] font-semibold text-[var(--admin-ink)]">
                      جشنواره‌ها و افتخارات
                    </h3>
                    <button
                      type="button"
                      onClick={() => updateField("festivals", [...draft.festivals, emptyLoc()])}
                      className="admin-btn px-2.5 py-1 text-[11px]"
                    >
                      + افزودن جشنواره
                    </button>
                  </div>
                  <div className="divide-y divide-[var(--admin-line)]">
                    {draft.festivals.map((fest, i) => (
                      <div key={i} className="flex items-center gap-2 py-2.5">
                        <input
                          dir={dir}
                          type="text"
                          value={getLoc(fest, editLang)}
                          onChange={(e) => {
                            const next = draft.festivals.slice();
                            next[i] = setLoc(fest, editLang, e.target.value);
                            updateField("festivals", next);
                          }}
                          className="admin-input"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateField(
                              "festivals",
                              draft.festivals.filter((_, idx) => idx !== i),
                            )
                          }
                          aria-label="حذف جشنواره"
                          className="admin-btn admin-btn-danger h-8 w-8 shrink-0 px-0 py-0"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    {!draft.festivals.length && (
                      <p className="py-3 text-[11.5px] text-[var(--admin-muted)]">
                        جشنواره‌ای برای این پروژه ثبت نشده است.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {subTab === "gallery" && (
              <div className="grid gap-5 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 2xl:items-start">
                <div className="space-y-5">
                  {/* Cover selector */}
                  <div className="admin-card p-5 sm:p-6">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <h3 className="text-[13px] font-semibold text-[var(--admin-ink)]">
                        تصویر کاور (صفحه اصلی و هدر پروژه)
                      </h3>
                      <span className="text-[10.5px] text-[var(--admin-muted)]">نسبت ۱۶:۹</span>
                    </div>
                    {galleryDraft ? (
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-[var(--admin-inset)] sm:w-52 sm:shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={galleryDraft.cover}
                            alt="کاور پروژه"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-2 text-[11.5px] text-[var(--admin-ink-2)]">
                          <p className="truncate font-mono text-[10.5px] text-[var(--admin-muted)]" dir="ltr">
                            {galleryDraft.cover}
                          </p>
                          <p>
                            برای تغییر کاور، روی دکمه «کاور» هر تصویر در گالری یا کتابخانه تصاویر کلیک کنید.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[12px] text-[var(--admin-muted)]">
                        {galleryLoading ? "در حال بارگذاری گالری…" : "گالری این پروژه در دسترس نیست."}
                      </p>
                    )}
                  </div>

                  {/* Stills grid */}
                  {galleryDraft && (
                    <div className="admin-card p-5 sm:p-6">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-[13px] font-semibold text-[var(--admin-ink)]">
                          گالری تصاویر ({faFmt.format(galleryDraft.stills.length)})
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
                            className="admin-btn admin-btn-primary text-[11.5px]"
                          >
                            {uploading ? "در حال آپلود…" : "+ آپلود تصویر"}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {galleryDraft.stills.map((item, idx) => {
                          const isCover = item.src === galleryDraft.cover;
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
                                if (dragIndex !== null && dragIndex !== idx) moveStill(dragIndex, idx);
                                setDragIndex(null);
                                setDragOverIndex(null);
                              }}
                              onDragEnd={() => {
                                setDragIndex(null);
                                setDragOverIndex(null);
                              }}
                              className={cn(
                                "rounded-xl border p-3 transition-colors",
                                dragIndex === idx ? "opacity-50" : "opacity-100",
                                isDragTarget
                                  ? "border-[var(--admin-line-strong)] bg-[var(--admin-hover)]"
                                  : "border-[var(--admin-line)] bg-[var(--admin-inset)]/50",
                              )}
                            >
                              <div className="flex gap-3">
                                <div className="flex flex-col items-center gap-1">
                                  <span
                                    title="برای جابه‌جایی بکشید"
                                    className="cursor-grab select-none text-[14px] leading-none text-[var(--admin-muted)] active:cursor-grabbing"
                                  >
                                    ⋮⋮
                                  </span>
                                  <span className="font-mono text-[10.5px] font-medium text-[var(--admin-ink-2)]">
                                    {String(idx + 1).padStart(2, "0")}
                                  </span>
                                </div>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={item.src}
                                  alt=""
                                  className="h-16 w-24 shrink-0 rounded-lg bg-[var(--admin-card)] object-cover"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="truncate font-mono text-[9.5px] text-[var(--admin-muted)]" dir="ltr">
                                    {item.src}
                                  </div>
                                  <div className="mt-2 flex flex-wrap items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => setAsCover(item.src)}
                                      className={cn(
                                        "admin-btn h-7 px-2 py-0 text-[10.5px]",
                                        isCover && "border-[var(--admin-line-strong)] text-[var(--admin-ink)]",
                                      )}
                                    >
                                      {isCover ? "کاور ✓" : "کاور"}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={idx === 0}
                                      onClick={() => moveStill(idx, idx - 1)}
                                      title="انتقال به بالا"
                                      className="admin-btn h-7 w-7 px-0 py-0 text-[11px]"
                                    >
                                      ↑
                                    </button>
                                    <button
                                      type="button"
                                      disabled={idx === galleryDraft.stills.length - 1}
                                      onClick={() => moveStill(idx, idx + 1)}
                                      title="انتقال به پایین"
                                      className="admin-btn h-7 w-7 px-0 py-0 text-[11px]"
                                    >
                                      ↓
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => removeStill(idx)}
                                      className="admin-btn admin-btn-danger h-7 px-2 py-0 text-[10.5px]"
                                    >
                                      حذف
                                    </button>
                                  </div>
                                </div>
                              </div>
                              <div className="mt-2.5 grid gap-1.5 sm:grid-cols-3">
                                <input
                                  dir="rtl"
                                  type="text"
                                  value={item.caption.fa ?? ""}
                                  onChange={(e) =>
                                    updateGalleryStill(idx, (it) => ({
                                      ...it,
                                      caption: { ...it.caption, fa: e.target.value },
                                    }))
                                  }
                                  placeholder="کپشن فارسی (اختیاری)"
                                  className="admin-input !py-1.5 !text-[11px]"
                                />
                                <input
                                  dir="ltr"
                                  type="text"
                                  value={item.caption.en ?? ""}
                                  onChange={(e) =>
                                    updateGalleryStill(idx, (it) => ({
                                      ...it,
                                      caption: { ...it.caption, en: e.target.value },
                                    }))
                                  }
                                  placeholder="English caption (optional)"
                                  className="admin-input !py-1.5 !text-[11px]"
                                />
                                <input
                                  dir="rtl"
                                  type="text"
                                  value={item.caption.ar ?? ""}
                                  onChange={(e) =>
                                    updateGalleryStill(idx, (it) => ({
                                      ...it,
                                      caption: { ...it.caption, ar: e.target.value },
                                    }))
                                  }
                                  placeholder="التعليق العربي (اختياري)"
                                  className="admin-input !py-1.5 !text-[11px]"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Asset library */}
                  {selectedGalleryMeta && (
                    <div className="admin-card p-5 sm:p-6">
                      <h3 className="mb-3 text-[13px] font-semibold text-[var(--admin-ink)]">
                        کتابخانه تصاویر پروژه ({faFmt.format(selectedGalleryMeta.assets.length)})
                      </h3>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {selectedGalleryMeta.assets.map((asset) => {
                          const inGallery = activeSrcSet.has(asset.src);
                          const isCover = galleryDraft?.cover === asset.src;
                          return (
                            <div
                              key={asset.src}
                              className="overflow-hidden rounded-xl border border-[var(--admin-line)] bg-[var(--admin-inset)]/40"
                            >
                              <div className="relative aspect-[16/10] w-full bg-[var(--admin-inset)]">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={asset.src}
                                  alt={asset.filename}
                                  className="h-full w-full object-cover"
                                />
                                <span className="absolute start-1.5 top-1.5 rounded-md bg-black/55 px-1.5 py-0.5 text-[9px] text-white">
                                  {asset.origin === "upload" ? "آپلودی" : "پیش‌فرض"}
                                </span>
                              </div>
                              <div className="space-y-2 p-2.5">
                                <div className="truncate font-mono text-[9.5px] text-[var(--admin-muted)]" dir="ltr">
                                  {asset.filename}
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {!inGallery && (
                                    <button
                                      type="button"
                                      onClick={() => addAssetToStills(asset)}
                                      className="admin-btn px-2 py-0.5 text-[10px]"
                                    >
                                      + گالری
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setAsCover(asset.src)}
                                    className={cn(
                                      "admin-btn px-2 py-0.5 text-[10px]",
                                      isCover && "border-[var(--admin-line-strong)] text-[var(--admin-ink)]",
                                    )}
                                  >
                                    {isCover ? "کاور ✓" : "کاور"}
                                  </button>
                                  {asset.origin === "upload" && (
                                    <button
                                      type="button"
                                      onClick={() => void handleDeleteAsset(asset)}
                                      className="admin-btn admin-btn-danger px-2 py-0.5 text-[10px]"
                                    >
                                      حذف
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Live preview */}
                <div className="admin-card overflow-hidden 2xl:sticky 2xl:top-[78px]">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--admin-line)] px-4 py-3">
                    <span className="text-[12px] font-semibold text-[var(--admin-ink)]">
                      پیش‌نمایش زنده صفحه پروژه
                    </span>
                    <AdminLangTabs value={previewLang} onChange={setPreviewLang} />
                  </div>
                  <div
                    dir={previewLang === "en" ? "ltr" : "rtl"}
                    className="max-h-[78vh] overflow-y-auto p-5 sm:p-6"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold text-[var(--admin-ink)]">
                          {previewText(draft.title) || "—"}
                        </p>
                        {previewText(draft.tagline).trim() && (
                          <p className="mt-1 text-[11px] text-[var(--admin-muted)]">
                            {previewText(draft.tagline)}
                          </p>
                        )}
                        {previewText(draft.logline).trim() && (
                          <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--admin-ink-2)]">
                            {previewText(draft.logline)}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 space-y-0.5 text-end text-[10px] text-[var(--admin-muted)]">
                        <div dir="ltr">{draft.year}</div>
                        <div>{previewText(draft.format)}</div>
                      </div>
                    </div>

                    {draft.description.some((p) => previewText(p).trim()) && (
                      <div className="mt-3 space-y-2 border-t border-[var(--admin-line)] pt-3">
                        {draft.description.map((p, i) => {
                          const text = previewText(p);
                          if (!text.trim()) return null;
                          return (
                            <p key={i} className="text-[11.5px] leading-relaxed text-[var(--admin-ink-2)]">
                              {text}
                            </p>
                          );
                        })}
                      </div>
                    )}

                    <div className="relative mt-4 aspect-[16/9] w-full overflow-hidden rounded-xl bg-[var(--admin-inset)]">
                      {galleryDraft?.cover && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={galleryDraft.cover}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>

                    <div className="mt-3 space-y-2.5">
                      {previewRows.map((row, rIdx) =>
                        row.kind === "pair" ? (
                          <div key={`p-${rIdx}`} className="grid grid-cols-2 gap-2.5">
                            {row.items.map(({ item, index }) => {
                              const caption = previewText(item.caption).trim();
                              return (
                                <figure key={`${item.src}-${index}`}>
                                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[var(--admin-inset)]">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={item.src} alt="" className="h-full w-full object-cover" />
                                  </div>
                                  {caption && (
                                    <figcaption className="mt-1 truncate text-[9.5px] text-[var(--admin-muted)]">
                                      {caption}
                                    </figcaption>
                                  )}
                                </figure>
                              );
                            })}
                          </div>
                        ) : (
                          <figure key={`w-${rIdx}`}>
                            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-[var(--admin-inset)]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={row.item.src} alt="" className="h-full w-full object-cover" />
                            </div>
                            {previewText(row.item.caption).trim() && (
                              <figcaption className="mt-1 truncate text-[9.5px] text-[var(--admin-muted)]">
                                {previewText(row.item.caption).trim()}
                              </figcaption>
                            )}
                          </figure>
                        ),
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Create project modal */}
      {showCreate && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button
            type="button"
            aria-label="بستن فرم"
            onClick={() => setShowCreate(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
          />
          <form
            onSubmit={(e) => void handleCreateProject(e)}
            className="admin-card relative max-h-[88vh] w-full max-w-[620px] space-y-4 overflow-y-auto p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[14px] font-semibold text-[var(--admin-ink)]">
                ایجاد پروژه جدید (بدون نیاز به دیپلوی مجدد)
              </h3>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                aria-label="بستن"
                className="admin-btn h-8 w-8 px-0 py-0"
              >
                ×
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <AdminField label="عنوان انگلیسی (اجباری)">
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
                  className="admin-input"
                />
              </AdminField>
              <AdminField label="نامک نشانی (URL Slug)">
                <input
                  dir="ltr"
                  type="text"
                  required
                  placeholder="desert-echoes"
                  value={newSlug}
                  onChange={(e) => setNewSlug(slugify(e.target.value))}
                  className="admin-input font-mono"
                />
              </AdminField>
              <AdminField label="عنوان فارسی">
                <input
                  dir="rtl"
                  type="text"
                  value={newTitleFa}
                  onChange={(e) => setNewTitleFa(e.target.value)}
                  className="admin-input"
                />
              </AdminField>
              <AdminField label="عنوان عربی">
                <input
                  dir="rtl"
                  type="text"
                  value={newTitleAr}
                  onChange={(e) => setNewTitleAr(e.target.value)}
                  className="admin-input"
                />
              </AdminField>
              <AdminField label="سال تولید">
                <input
                  dir="ltr"
                  type="text"
                  value={newYear}
                  onChange={(e) => setNewYear(e.target.value)}
                  className="admin-input"
                />
              </AdminField>
              <AdminField label="دسته‌بندی">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as Category)}
                  className="admin-input"
                >
                  <option value="reality">واقع‌نما (Reality)</option>
                  <option value="drama">سریال (Drama)</option>
                  <option value="documentary">مستند (Documentary)</option>
                </select>
              </AdminField>
              <AdminField label="خلاصه کوتاه فارسی (Logline)">
                <input
                  dir="rtl"
                  type="text"
                  value={newLoglineFa}
                  onChange={(e) => setNewLoglineFa(e.target.value)}
                  className="admin-input"
                />
              </AdminField>
              <AdminField label="خلاصه کوتاه انگلیسی (Logline)">
                <input
                  dir="ltr"
                  type="text"
                  value={newLoglineEn}
                  onChange={(e) => setNewLoglineEn(e.target.value)}
                  className="admin-input"
                />
              </AdminField>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--admin-line)] pt-4">
              <label className="flex cursor-pointer items-center gap-2 text-[12px] text-[var(--admin-ink)]">
                <input
                  type="checkbox"
                  checked={newFeatured}
                  onChange={(e) => setNewFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[var(--admin-accent)]"
                />
                <span>نمایش در صفحه اصلی (Home Filmstrip)</span>
              </label>
              <button
                type="submit"
                disabled={saving}
                className="admin-btn admin-btn-primary"
              >
                {saving ? "در حال ایجاد…" : "ایجاد پروژه"}
              </button>
            </div>
          </form>
        </div>
      )}

      <AdminSaveBar
        visible={dirtyAny}
        saving={saving}
        onSave={() => void handleSave()}
        onCancel={handleCancel}
      />
    </div>
  );
}

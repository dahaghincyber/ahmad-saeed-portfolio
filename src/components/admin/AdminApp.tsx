"use client";

import { useCallback, useEffect, useState } from "react";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/cn";
import { MoonIcon, SunIcon } from "@/components/icons";
import AdminAnalytics from "./AdminAnalytics";
import AdminFilmographyCMS from "./AdminFilmographyCMS";
import AdminProjectsCMS from "./AdminProjectsCMS";
import AdminSiteCMS from "./AdminSiteCMS";

type AdminTab = "analytics" | "projects" | "filmography" | "site";

const ADMIN_TABS: Array<{
  id: AdminTab;
  label: string;
  hint: string;
}> = [
  { id: "analytics", label: "آمار و تحلیل", hint: "بازدیدهای تأییدشده و ربات‌ها" },
  { id: "projects", label: "پروژه‌ها و گالری", hint: "متن، ساختار و تصاویر" },
  { id: "filmography", label: "فیلموگرافی", hint: "جدول آثار و ویرایش" },
  { id: "site", label: "درباره، تماس و سئو", hint: "هویت، پرتره، بنر و تنظیمات" },
];

type AuthStatus = {
  configured: boolean;
  env_managed: boolean;
  authenticated: boolean;
};

type StorageStatus = {
  ok: boolean;
  writable: boolean;
  data_dir: string;
  file_count: number;
  last_save_at: string | null;
};

const faDateTime = (iso: string | null) => {
  if (!iso) return "هنوز ذخیره‌ای ثبت نشده";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

function NavIcon({ id }: { id: AdminTab }) {
  const common = {
    width: 17,
    height: 17,
    viewBox: "0 0 20 20",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (id === "analytics") {
    return (
      <svg {...common}>
        <path d="M3 16.5h14M5 14V9M10 14V5.5M15 14V7.5" />
      </svg>
    );
  }
  if (id === "projects") {
    return (
      <svg {...common}>
        <rect x="3" y="4" width="6" height="5" rx="1.2" />
        <rect x="11" y="4" width="6" height="5" rx="1.2" />
        <rect x="3" y="11" width="6" height="5" rx="1.2" />
        <rect x="11" y="11" width="6" height="5" rx="1.2" />
      </svg>
    );
  }
  if (id === "filmography") {
    return (
      <svg {...common}>
        <path d="M4 5.5h12M4 10h12M4 14.5h12M2.5 5.5h.01M2.5 10h.01M2.5 14.5h.01" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="10" cy="10" r="3" />
      <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4" />
    </svg>
  );
}

function StorageBadge({ detailed = false }: { detailed?: boolean }) {
  const [status, setStatus] = useState<StorageStatus | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/storage-status", { cache: "no-store" });
      if (!res.ok) throw new Error("status");
      const json = (await res.json()) as StorageStatus;
      setStatus(json);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    void load();
    const onUpdate = () => void load();
    window.addEventListener("admin-storage-updated", onUpdate);
    const timer = window.setInterval(() => void load(), 45_000);
    return () => {
      window.removeEventListener("admin-storage-updated", onUpdate);
      window.clearInterval(timer);
    };
  }, [load]);

  const healthy = Boolean(status?.writable) && !failed;
  const title = status
    ? `${healthy ? "ذخیره‌سازی پایدار /data سالم است" : "ذخیره‌سازی /data قابل نوشتن نیست"} · ${status.file_count} فایل · آخرین ذخیره: ${faDateTime(status.last_save_at)}`
    : failed
      ? "امکان بررسی وضعیت ذخیره‌سازی نیست"
      : "در حال بررسی ذخیره‌سازی…";

  return (
    <span
      data-storage-status={healthy ? "ok" : failed ? "error" : "pending"}
      title={title}
      className="inline-flex min-w-0 items-center gap-2 rounded-full border border-[var(--admin-line)] bg-[var(--admin-card)] px-2.5 py-1.5 text-[10.5px] text-[var(--admin-ink-2)]"
    >
      <span
        aria-hidden="true"
        className={cn(
          "h-1.5 w-1.5 shrink-0 rounded-full",
          healthy ? "bg-emerald-500" : failed ? "bg-red-500" : "bg-amber-400",
        )}
      />
      <span className="hidden shrink-0 sm:inline">
        {healthy ? "ذخیره‌سازی پایدار فعال" : failed ? "خطای ذخیره‌سازی" : "بررسی ذخیره‌سازی…"}
      </span>
      {detailed && status && (
        <span className="hidden truncate text-[var(--admin-muted)] lg:inline">
          {`· ${new Intl.NumberFormat("fa-IR").format(status.file_count)} فایل · ${
            status.last_save_at ? `آخرین ذخیره ${faDateTime(status.last_save_at)}` : "بدون ذخیره"
          }`}
        </span>
      )}
      <span className="sm:hidden">{healthy ? "ذخیره‌سازی ✓" : failed ? "خطا" : "…"}</span>
    </span>
  );
}

export default function AdminApp() {
  const { theme, toggleTheme } = useTheme();
  const [auth, setAuth] = useState<AuthStatus | null>(null);
  const [tab, setTab] = useState<AdminTab>("projects");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const checkAuth = useCallback(async () => {
    setAuthError("");
    try {
      const res = await fetch("/api/auth/status", { cache: "no-store" });
      if (!res.ok) {
        setAuthError(
          "سرور بک‌اند در دسترس نیست. لطفاً سایت را از طریق سرور Node یا کانتینر Docker اجرا کنید.",
        );
        return;
      }
      const data = (await res.json()) as AuthStatus;
      setAuth(data);
    } catch {
      setAuthError(
        "امکان اتصال به API پنل مدیریت وجود ندارد. اگر فقط فایل استاتیک باز شده، لطفاً با npm run preview یا Docker اجرا کنید.",
      );
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const prevLang = root.lang;
    const prevDir = root.dir;
    root.lang = "fa";
    root.dir = "rtl";
    void checkAuth();
    return () => {
      root.lang = prevLang;
      root.dir = prevDir;
    };
  }, [checkAuth]);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (password.length < 8) {
      setAuthError("رمز عبور باید حداقل ۸ کاراکتر باشد.");
      return;
    }
    if (password !== confirmPassword) {
      setAuthError("تکرار رمز عبور مطابقت ندارد.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok) throw new Error(json.message || "خطا در تنظیم رمز عبور.");
      setPassword("");
      setConfirmPassword("");
      setAuth({ configured: true, env_managed: false, authenticated: true });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "خطا در تنظیم رمز.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok) throw new Error(json.message || "رمز عبور نادرست است.");
      setPassword("");
      setAuth((prev) => ({
        configured: true,
        env_managed: Boolean(prev?.env_managed),
        authenticated: true,
      }));
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "خطا در ورود.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setAuth((prev) => (prev ? { ...prev, authenticated: false } : null));
  };

  const handleUnauthorized = useCallback(() => {
    setAuth((prev) => (prev ? { ...prev, authenticated: false } : null));
  }, []);

  const selectTab = (next: AdminTab) => {
    setTab(next);
    setMobileNavOpen(false);
  };

  if (!auth || !auth.authenticated) {
    return (
      <div
        dir="rtl"
        className="admin-root flex min-h-screen flex-col items-center justify-center px-4 py-12"
      >
        <div className="admin-card w-full max-w-[400px] p-6 sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] text-[var(--admin-muted)]">پنل مدیریت پورتفولیو</p>
              <h1 className="mt-1 text-[20px] font-medium text-[var(--admin-ink)]">
                {!auth ? "در حال بررسی…" : !auth.configured ? "تنظیم رمز مدیر" : "ورود مدیر"}
              </h1>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "حالت روشن" : "حالت تیره"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--admin-line)] text-[var(--admin-ink-2)] transition hover:text-[var(--admin-ink)]"
            >
              {theme === "dark" ? (
                <MoonIcon className="h-[17px] w-[17px]" />
              ) : (
                <SunIcon className="h-[17px] w-[17px]" />
              )}
            </button>
          </div>

          {authError && (
            <div className="mb-4 rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-[12px] leading-relaxed text-red-600 dark:text-red-400">
              {authError}
            </div>
          )}

          {auth && !auth.configured && (
            <form onSubmit={(e) => void handleSetup(e)} className="space-y-4">
              <p className="text-[12px] leading-relaxed text-[var(--admin-ink-2)]">
                هنوز رمزی برای پنل مدیریت تنظیم نشده است. یک رمز عبور امن انتخاب کنید (یا متغیر محیطی{" "}
                <code className="font-mono text-[11px]">ADMIN_PASSWORD</code> را روی پاستاکلود ست کنید).
              </p>
              <label className="block space-y-1.5">
                <span className="block text-[11.5px] font-medium text-[var(--admin-ink-2)]">
                  رمز عبور جدید (حداقل ۸ کاراکتر)
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoFocus
                  className="admin-input"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="block text-[11.5px] font-medium text-[var(--admin-ink-2)]">
                  تکرار رمز عبور
                </span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  className="admin-input"
                />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="admin-btn admin-btn-primary w-full py-2.5"
              >
                {submitting ? "در حال ثبت…" : "ثبت رمز و ورود"}
              </button>
            </form>
          )}

          {auth && auth.configured && (
            <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
              <label className="block space-y-1.5">
                <span className="block text-[11.5px] font-medium text-[var(--admin-ink-2)]">
                  رمز عبور مدیر
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoFocus
                  className="admin-input"
                />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="admin-btn admin-btn-primary w-full py-2.5"
              >
                {submitting ? "در حال ورود…" : "ورود"}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-[var(--admin-line)] pt-4 text-center">
            <a
              href="/fa/"
              className="text-[11.5px] text-[var(--admin-muted)] transition-colors hover:text-[var(--admin-ink)]"
            >
              بازگشت به سایت اصلی
            </a>
          </div>
        </div>
      </div>
    );
  }

  const activeTabMeta = ADMIN_TABS.find((item) => item.id === tab) || ADMIN_TABS[0];

  const nav = (
    <nav className="flex flex-col gap-1.5" aria-label="بخش‌های مدیریت">
      {ADMIN_TABS.map((item) => {
        const active = tab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => selectTab(item.id)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-start transition-colors",
              active
                ? "bg-[var(--admin-card)] text-[var(--admin-ink)] shadow-sm"
                : "text-[var(--admin-ink-2)] hover:bg-[var(--admin-hover)] hover:text-[var(--admin-ink)]",
            )}
          >
            <span
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                active
                  ? "bg-[var(--admin-accent)] text-[var(--admin-accent-ink)]"
                  : "bg-[var(--admin-inset)] text-[var(--admin-ink-2)]",
              )}
            >
              <NavIcon id={item.id} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] font-medium">{item.label}</span>
              <span className="block truncate text-[10.5px] text-[var(--admin-muted)]">
                {item.hint}
              </span>
            </span>
          </button>
        );
      })}
    </nav>
  );

  const sidebarBottom = (
    <div className="space-y-2.5">
      <a href="/fa/" target="_blank" rel="noopener noreferrer" className="admin-btn w-full justify-center">
        پیش‌نمایش سایت ↗
      </a>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          className="admin-btn justify-center"
          aria-label={theme === "dark" ? "حالت روشن" : "حالت تیره"}
        >
          {theme === "dark" ? (
            <>
              <MoonIcon className="h-4 w-4" /> روشن
            </>
          ) : (
            <>
              <SunIcon className="h-4 w-4" /> تیره
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="admin-btn admin-btn-danger justify-center"
        >
          خروج
        </button>
      </div>
    </div>
  );

  return (
    <div dir="rtl" className="admin-root min-h-screen">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar (right side in RTL) */}
        <aside className="sticky top-0 hidden h-screen w-[220px] shrink-0 flex-col border-e border-[var(--admin-line)] bg-[var(--admin-canvas)] px-3.5 py-5 lg:flex">
          <div className="mb-6 px-2">
            <p className="text-[10.5px] text-[var(--admin-muted)]">پنل مدیریت</p>
            <h1 className="mt-0.5 text-[15px] font-semibold tracking-tight text-[var(--admin-ink)]">
              AhmadSaeid.ir
            </h1>
          </div>
          {nav}
          <div className="mt-auto pt-4">
            <div className="mb-3 rounded-xl border border-[var(--admin-line)] bg-[var(--admin-card)] px-3 py-2.5">
              <StorageBadge />
            </div>
            {sidebarBottom}
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-[var(--admin-line)] bg-[var(--admin-canvas)]/92 px-4 py-3 backdrop-blur-md sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="باز کردن منوی مدیریت"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--admin-line)] bg-[var(--admin-card)] text-[var(--admin-ink-2)] lg:hidden"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13" />
                </svg>
              </button>
              <div className="min-w-0">
                <h2 className="truncate text-[14px] font-semibold text-[var(--admin-ink)]">
                  {activeTabMeta.label}
                </h2>
                <p className="hidden text-[10.5px] text-[var(--admin-muted)] sm:block">
                  {activeTabMeta.hint}
                </p>
              </div>
            </div>
            <div className="flex min-w-0 shrink items-center gap-2">
              <StorageBadge detailed />
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 pb-28 sm:px-6 lg:px-8 lg:py-7">
            {tab === "analytics" && <AdminAnalytics onUnauthorized={handleUnauthorized} />}
            {tab === "projects" && <AdminProjectsCMS onUnauthorized={handleUnauthorized} />}
            {tab === "filmography" && <AdminFilmographyCMS onUnauthorized={handleUnauthorized} />}
            {tab === "site" && <AdminSiteCMS onUnauthorized={handleUnauthorized} />}
          </main>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="منوی مدیریت">
          <button
            type="button"
            aria-label="بستن منو"
            onClick={() => setMobileNavOpen(false)}
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
          />
          <aside className="admin-drawer-panel absolute inset-y-0 start-0 flex w-[270px] max-w-[86vw] flex-col border-e border-[var(--admin-line)] bg-[var(--admin-canvas)] px-3.5 py-5 shadow-2xl">
            <div className="mb-5 flex items-center justify-between px-2">
              <div>
                <p className="text-[10.5px] text-[var(--admin-muted)]">پنل مدیریت</p>
                <h1 className="mt-0.5 text-[15px] font-semibold text-[var(--admin-ink)]">
                  AhmadSaeid.ir
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="بستن منو"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--admin-line)] text-[var(--admin-ink-2)]"
              >
                ×
              </button>
            </div>
            {nav}
            <div className="mt-auto pt-4">{sidebarBottom}</div>
          </aside>
        </div>
      )}
    </div>
  );
}

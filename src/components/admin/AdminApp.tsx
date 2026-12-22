"use client";

import { useCallback, useEffect, useState } from "react";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/cn";
import AdminAnalytics from "./AdminAnalytics";
import AdminFilmographyCMS from "./AdminFilmographyCMS";
import AdminGallery from "./AdminGallery";
import AdminProjectsCMS from "./AdminProjectsCMS";
import AdminSiteCMS from "./AdminSiteCMS";

type AdminTab = "analytics" | "gallery" | "projects" | "filmography" | "site";

const ADMIN_TABS: Array<{ id: AdminTab; label: string }> = [
  { id: "analytics", label: "آمار و تحلیل" },
  { id: "gallery", label: "گالری پروژه‌ها" },
  { id: "projects", label: "متن و تریلر پروژه‌ها" },
  { id: "filmography", label: "فیلموگرافی" },
  { id: "site", label: "درباره، تماس و تنظیمات" },
];

type AuthStatus = {
  configured: boolean;
  env_managed: boolean;
  authenticated: boolean;
};

export default function AdminApp() {
  const { theme, toggleTheme } = useTheme();
  const [auth, setAuth] = useState<AuthStatus | null>(null);
  const [tab, setTab] = useState<AdminTab>("analytics");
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

  if (!auth || !auth.authenticated) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-4 py-12 text-[var(--ink)]"
      >
        <div className="w-full max-w-sm border border-[var(--hairline)] p-6 sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] text-[var(--ink-muted)]">پنل مدیریت پورتفولیو</p>
              <h1 className="mt-1 text-[20px] font-medium">
                {!auth ? "در حال بررسی…" : !auth.configured ? "تنظیم رمز مدیر" : "ورود مدیر"}
              </h1>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="border border-[var(--hairline)] px-2 py-1 text-[11px] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
            >
              {theme === "dark" ? "روشن" : "تیره"}
            </button>
          </div>

          {authError && (
            <div className="mb-4 border border-red-500/40 bg-red-500/10 p-3 text-[12px] leading-relaxed text-red-600 dark:text-red-400">
              {authError}
            </div>
          )}

          {auth && !auth.configured && (
            <form onSubmit={(e) => void handleSetup(e)} className="space-y-4">
              <p className="text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                هنوز رمزی برای پنل مدیریت تنظیم نشده است. یک رمز عبور امن انتخاب کنید (یا متغیر محیطی{" "}
                <code className="font-mono text-[11px]">ADMIN_PASSWORD</code> را روی پاستاکلود ست کنید).
              </p>
              <div>
                <label className="mb-1.5 block text-[12px] text-[var(--ink-secondary)]">
                  رمز عبور جدید (حداقل ۸ کاراکتر)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoFocus
                  className="w-full border border-[var(--hairline)] bg-transparent px-3 py-2 text-[13px] focus:border-[var(--ink)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] text-[var(--ink-secondary)]">
                  تکرار رمز عبور
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  className="w-full border border-[var(--hairline)] bg-transparent px-3 py-2 text-[13px] focus:border-[var(--ink)] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[var(--ink)] py-2.5 text-[12.5px] font-medium text-[var(--bg)] transition-opacity hover:opacity-85 disabled:opacity-50"
              >
                {submitting ? "در حال ثبت…" : "ثبت رمز و ورود"}
              </button>
            </form>
          )}

          {auth && auth.configured && (
            <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[12px] text-[var(--ink-secondary)]">
                  رمز عبور مدیر
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoFocus
                  className="w-full border border-[var(--hairline)] bg-transparent px-3 py-2 text-[13px] focus:border-[var(--ink)] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[var(--ink)] py-2.5 text-[12.5px] font-medium text-[var(--bg)] transition-opacity hover:opacity-85 disabled:opacity-50"
              >
                {submitting ? "در حال ورود…" : "ورود"}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-[var(--hairline)] pt-4 text-center">
            <a
              href="/"
              className="text-[11.5px] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              بازگشت به سایت اصلی
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {/* Sticky Minimal Admin Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--hairline)] bg-[var(--bg)]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <div>
              <h1 className="text-[14px] font-medium text-[var(--ink)]">مدیریت پورتفولیو</h1>
              <p className="text-[10.5px] text-[var(--ink-muted)]">AhmadSaeid.ir</p>
            </div>
            <nav className="flex flex-wrap items-center gap-1" role="tablist" aria-label="بخش‌های مدیریت">
              {ADMIN_TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "whitespace-nowrap border px-2.5 py-1.5 text-[11.5px] transition-colors",
                    tab === item.id
                      ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                      : "border-transparent text-[var(--ink-secondary)] hover:border-[var(--hairline)] hover:text-[var(--ink)]",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 text-[12px]">
            <a
              href="/"
              className="border border-[var(--hairline)] px-2.5 py-1 text-[var(--ink-secondary)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
            >
              نمایش سایت ↗
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              className="border border-[var(--hairline)] px-2.5 py-1 text-[var(--ink-secondary)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
            >
              {theme === "dark" ? "روشن" : "تیره"}
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="border border-[var(--hairline)] px-2.5 py-1 text-red-600 transition-colors hover:border-red-500 dark:text-red-400"
            >
              خروج
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        {tab === "analytics" && <AdminAnalytics onUnauthorized={handleUnauthorized} />}
        {tab === "gallery" && <AdminGallery onUnauthorized={handleUnauthorized} />}
        {tab === "projects" && <AdminProjectsCMS onUnauthorized={handleUnauthorized} />}
        {tab === "filmography" && <AdminFilmographyCMS onUnauthorized={handleUnauthorized} />}
        {tab === "site" && <AdminSiteCMS onUnauthorized={handleUnauthorized} />}
      </div>
    </div>
  );
}

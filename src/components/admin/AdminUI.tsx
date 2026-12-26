"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type EditLang = "fa" | "en" | "ar";

export const ADMIN_LANG_TABS: Array<{ id: EditLang; label: string; dir: "rtl" | "ltr" }> = [
  { id: "fa", label: "فارسی", dir: "rtl" },
  { id: "en", label: "English", dir: "ltr" },
  { id: "ar", label: "العربية", dir: "rtl" },
];

export const adminInput = "admin-input";
export const adminCard = "admin-card p-5 sm:p-6";

export function AdminLangTabs({
  value,
  onChange,
  className,
}: {
  value: EditLang;
  onChange: (lang: EditLang) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-xl border border-[var(--admin-line)] bg-[var(--admin-inset)] p-1",
        className,
      )}
      role="tablist"
      aria-label="زبان ویرایش"
    >
      {ADMIN_LANG_TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={value === tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-[11.5px] font-medium transition",
            value === tab.id
              ? "bg-[var(--admin-card)] text-[var(--admin-ink)] shadow-sm"
              : "text-[var(--admin-muted)] hover:text-[var(--admin-ink-2)]",
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function AdminField({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block space-y-1.5", className)}>
      <span className="flex items-baseline justify-between gap-2 text-[11.5px] font-medium text-[var(--admin-ink-2)]">
        <span>{label}</span>
        {hint && <span className="text-[10.5px] font-normal text-[var(--admin-muted)]">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

export function AdminSaveBar({
  visible,
  saving,
  onSave,
  onCancel,
  label = "تغییرات ذخیره نشده",
}: {
  visible: boolean;
  saving?: boolean;
  onSave: () => void;
  onCancel: () => void;
  label?: string;
}) {
  if (!visible) return null;
  return (
    <div className="fixed inset-x-3 bottom-4 z-[60] mx-auto max-w-[620px] sm:inset-x-auto sm:start-1/2 sm:w-[620px] sm:-translate-x-1/2 rtl:sm:translate-x-1/2">
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--admin-line-strong)] bg-[var(--admin-card)] px-4 py-3 shadow-[var(--admin-shadow)]"
        role="status"
        aria-live="polite"
      >
        <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[var(--admin-ink)]">
          <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
          {label}
        </span>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onCancel} className="admin-btn" disabled={saving}>
            انصراف
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="admin-btn admin-btn-primary"
          >
            {saving ? "در حال ذخیره…" : "ذخیره تغییرات"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminMessage({
  message,
}: {
  message: { kind: "ok" | "err"; text: string } | null;
}) {
  if (!message) return null;
  return (
    <div
      className={cn(
        "rounded-xl border px-4 py-3 text-[12.5px] leading-relaxed",
        message.kind === "ok"
          ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          : "border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-400",
      )}
    >
      {message.text}
    </div>
  );
}

export function AdminSwitch({
  checked,
  onChange,
  disabled,
  label,
  title,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  label?: string;
  title?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={title ?? label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors disabled:opacity-40",
        checked
          ? "border-[var(--admin-accent)] bg-[var(--admin-accent)]"
          : "border-[var(--admin-line-strong)] bg-[var(--admin-inset)]",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "block h-3.5 w-3.5 rounded-full bg-[var(--admin-card)] shadow-sm transition-transform",
          checked ? "translate-x-[18px] rtl:-translate-x-[18px]" : "translate-x-[2px] rtl:-translate-x-[2px]",
        )}
      />
    </button>
  );
}

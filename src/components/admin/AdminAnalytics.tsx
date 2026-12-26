"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import geoMapsRaw from "@/data/geoMaps.json";
import { cn } from "@/lib/cn";
import { AdminMessage } from "./AdminUI";

type GeoMapsData = {
  iranViewBox: string;
  worldViewBox: string;
  iran: Record<string, string>;
  world: Record<string, string>;
};

const geoMaps = geoMapsRaw as GeoMapsData;

type BreakdownRow = {
  key: string;
  label: string;
  count: number;
  share_pct: number;
  category?: string;
  category_label?: string;
};

type AnalyticsResponse = {
  generated_at: string;
  iran_cidr_count: number;
  filters: {
    days: number;
    exclude_bots: boolean;
    exclude_admin: boolean;
  };
  kpis: {
    total_views: number;
    unique_visitors: number;
    sessions: number;
    dwell_sessions: number;
    avg_duration_seconds: number;
    avg_duration_label: string;
    pages_per_session: number;
  };
  human_bot: {
    human_count: number;
    bot_count: number;
    unverified_count?: number;
    admin_count: number;
    total_count: number;
    human_pct: number;
    bot_pct: number;
    bot_families: BreakdownRow[];
  };
  series: Array<{
    key: string;
    label: string;
    views: number;
    unique_visitors: number;
    bot_views: number;
    admin_views: number;
  }>;
  browsers: BreakdownRow[];
  devices: BreakdownRow[];
  sources: BreakdownRow[];
  source_categories: BreakdownRow[];
  geo: {
    summary: {
      iran_count: number;
      foreign_count: number;
      local_count: number;
      unknown_count: number;
      identified_count: number;
      iran_pct: number;
      foreign_pct: number;
    };
    countries: Array<{ code: string; label: string; count: number; share_pct: number }>;
    iran_provinces: Array<{ province: string; count: number; share_pct: number }>;
  };
  top_pages: Array<{
    path: string;
    label: string;
    views: number;
    unique_visitors: number;
    avg_duration_seconds: number;
    avg_duration_label: string;
  }>;
};

const RANGE_OPTIONS = [
  { value: 1, label: "۲۴ ساعت اخیر" },
  { value: 7, label: "۷ روز اخیر" },
  { value: 30, label: "۳۰ روز اخیر" },
  { value: 90, label: "۹۰ روز اخیر" },
];

const SOURCE_CATEGORY_COLORS: Record<string, string> = {
  search: "#2563eb",
  ai: "#7c3aed",
  social: "#059669",
  direct: "#525252",
  referral: "#d97706",
};

const DEVICE_COLORS: Record<string, string> = {
  desktop: "#1d4ed8",
  mobile: "#059669",
  tablet: "#d97706",
  smart_tv: "#7c3aed",
  bot: "#dc2626",
  other: "#737373",
};

const PALETTE = ["#1d4ed8", "#059669", "#d97706", "#7c3aed", "#db2777", "#0891b2", "#ea580c", "#525252"];

const faNum = (n: number) => new Intl.NumberFormat("fa-IR").format(Number(n) || 0);

function colorFor(key: string, map: Record<string, string>, index: number) {
  return map[key] || PALETTE[index % PALETTE.length];
}

function niceMax(maxVal: number) {
  if (maxVal <= 4) return 4;
  const pow = Math.pow(10, Math.floor(Math.log10(maxVal)));
  const norm = maxVal / pow;
  const step = norm <= 1.5 ? 0.5 : norm <= 3 ? 1 : norm <= 7 ? 2 : 5;
  return Math.ceil(maxVal / (step * pow)) * (step * pow);
}

export default function AdminAnalytics({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [days, setDays] = useState<number>(30);
  const [excludeBots, setExcludeBots] = useState<boolean>(true);
  const [excludeAdmin, setExcludeAdmin] = useState<boolean>(true);
  const [mapView, setMapView] = useState<"world" | "iran">("world");
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [clearing, setClearing] = useState(false);
  const [hoveredMapLabel, setHoveredMapLabel] = useState<string>("");
  const [hoveredBar, setHoveredBar] = useState<{
    label: string;
    views: number;
    unique: number;
    bots: number;
    admin: number;
  } | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams({
        days: String(days),
        exclude_bots: excludeBots ? "true" : "false",
        exclude_admin: excludeAdmin ? "true" : "false",
      });
      const res = await fetch(`/api/admin/analytics?${qs.toString()}`, { cache: "no-store" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) throw new Error("خطا در دریافت اطلاعات آمار.");
      const json = (await res.json()) as AnalyticsResponse;
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در دریافت آمار.");
    } finally {
      setLoading(false);
    }
  }, [days, excludeBots, excludeAdmin, onUnauthorized]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const handleClearAnalytics = async () => {
    const confirmed = window.confirm(
      "تمام آمار بازدیدهای قدیمی و تستی برای همیشه پاک شود؟ پس از آن فقط بازدیدهای جدید با شمارش تأییدشده ثبت خواهند شد.",
    );
    if (!confirmed) return;
    setClearing(true);
    setError("");
    setMessage(null);
    try {
      const res = await fetch("/api/admin/analytics/clear", { method: "POST" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) throw new Error("خطا در پاکسازی آمار.");
      setMessage({ kind: "ok", text: "آمار قدیمی/تستی پاکسازی شد. شمارش جدید از همین لحظه آغاز شد." });
      await loadAnalytics();
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error ? err.message : "خطا در پاکسازی آمار." });
    } finally {
      setClearing(false);
    }
  };

  const seriesMax = useMemo(() => {
    if (!data?.series.length) return 4;
    const peak = Math.max(0, ...data.series.map((s) => s.views));
    return niceMax(peak);
  }, [data]);

  const countryMap = useMemo(() => {
    const m = new Map<string, { code: string; label: string; count: number; share_pct: number }>();
    for (const c of data?.geo.countries || []) m.set(c.code, c);
    return m;
  }, [data]);

  const provinceMap = useMemo(() => {
    const m = new Map<string, { province: string; count: number; share_pct: number }>();
    for (const p of data?.geo.iran_provinces || []) m.set(p.province, p);
    return m;
  }, [data]);

  const maxCountryCount = Math.max(1, ...(data?.geo.countries.map((c) => c.count) || [1]));
  const maxProvinceCount = Math.max(1, ...(data?.geo.iran_provinces.map((p) => p.count) || [1]));

  const tickStep = useMemo(() => {
    const len = data?.series.length || 1;
    if (len <= 10) return 1;
    if (len <= 24) return 3;
    if (len <= 35) return 5;
    return 12;
  }, [data]);

  const botAndScannerCount =
    (data?.human_bot.bot_count || 0) + (data?.human_bot.unverified_count || 0);

  return (
    <div className="space-y-5">
      {/* Controls bar */}
      <div className="admin-card flex flex-col gap-4 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="بازه زمانی">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setDays(opt.value)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-[12px] font-medium transition",
                days === opt.value
                  ? "bg-[var(--admin-accent)] text-[var(--admin-accent-ink)]"
                  : "text-[var(--admin-ink-2)] hover:bg-[var(--admin-hover)] hover:text-[var(--admin-ink)]",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <label className="flex cursor-pointer select-none items-center gap-2 text-[12px] text-[var(--admin-ink)]">
            <input
              type="checkbox"
              checked={excludeBots}
              onChange={(e) => setExcludeBots(e.target.checked)}
              className="h-4 w-4 accent-[var(--admin-accent)]"
            />
            <span>حذف ربات‌ها و درخواست‌های بدون اجرای JS</span>
          </label>
          <label className="flex cursor-pointer select-none items-center gap-2 text-[12px] text-[var(--admin-ink)]">
            <input
              type="checkbox"
              checked={excludeAdmin}
              onChange={(e) => setExcludeAdmin(e.target.checked)}
              className="h-4 w-4 accent-[var(--admin-accent)]"
            />
            <span>حذف ترافیک ادمین</span>
          </label>
          <button type="button" onClick={() => void loadAnalytics()} className="admin-btn">
            بروزرسانی
          </button>
          <button
            type="button"
            disabled={clearing}
            onClick={() => void handleClearAnalytics()}
            className="admin-btn admin-btn-danger"
          >
            {clearing ? "در حال پاکسازی…" : "پاکسازی آمار قدیمی/تست"}
          </button>
        </div>
      </div>

      {/* Filter status strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11.5px] text-[var(--admin-ink-2)]">
        <span>
          {excludeBots && excludeAdmin
            ? "حالت پیش‌فرض: فقط بازدیدهای انسانی تأییدشده با اجرای JavaScript (بدون ربات، اسکنر و بدون ادمین) شمارش می‌شوند. درخواست‌های خام HTML که JS اجرا نمی‌کنند در دسته ربات‌ها قرار می‌گیرند."
            : !excludeBots && !excludeAdmin
              ? "حالت خام: همه بازدیدها شامل ربات‌ها، اسکنرها، درخواست‌های بدون JS و ترافیک ادمین نمایش داده می‌شوند."
              : excludeBots
                ? "ربات‌ها و درخواست‌های بدون اجرای JS حذف شده‌اند؛ ترافیک ادمین لحاظ شده است."
                : "ترافیک ادمین حذف شده است؛ ربات‌ها و درخواست‌های بدون JS لحاظ شده‌اند."}
        </span>
        {excludeBots && data && (botAndScannerCount > 0 || data.human_bot.admin_count > 0) && (
          <span className="admin-pill">
            {faNum(botAndScannerCount)} ربات/اسکنر · {faNum(data.human_bot.admin_count)} ادمین پنهان
          </span>
        )}
      </div>

      {error && <AdminMessage message={{ kind: "err", text: error }} />}
      <AdminMessage message={message} />

      {loading && !data ? (
        <div className="admin-card p-12 text-center text-[13px] text-[var(--admin-muted)]">
          در حال بارگذاری آمار…
        </div>
      ) : data ? (
        <>
          {/* KPIs */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="بازدید تأییدشده"
              value={faNum(data.kpis.total_views)}
              sub={`از مجموع ${faNum(data.human_bot.total_count)} رکورد ثبت‌شده در بازه`}
            />
            <KpiCard
              label="کاربران یکتا"
              value={faNum(data.kpis.unique_visitors)}
              sub={`${faNum(data.kpis.sessions)} نشست فعال`}
            />
            <KpiCard
              label="میانگین ماندگاری در سایت"
              value={data.kpis.avg_duration_label}
              sub={
                data.kpis.dwell_sessions
                  ? `بر اساس ${faNum(data.kpis.dwell_sessions)} نشست اندازه‌گیری‌شده با JS`
                  : "هنوز زمان ماندگاری ثبت نشده"
              }
            />
            <KpiCard
              label="صفحه در هر نشست"
              value={new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 }).format(
                data.kpis.pages_per_session,
              )}
              sub={days === 1 ? "بازه: ۲۴ ساعت اخیر" : `بازه: ${faNum(days)} روز اخیر`}
            />
          </div>

          {/* Human vs Bot vs Scanner overview */}
          <section className="admin-card p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[14px] font-semibold text-[var(--admin-ink)]">
                تفکیک بازدیدهای انسانی تأییدشده از ربات‌ها و اسکنرها
              </h2>
              <span className="text-[11px] text-[var(--admin-muted)]">
                کل رکوردهای ثبت‌شده در بازه (قبل از فیلتر)
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-xl bg-[var(--admin-inset)] p-4">
                <span className="text-[11.5px] text-[var(--admin-ink-2)]">
                  کاربران واقعی (تأییدشده با JS)
                </span>
                <p className="mt-1.5 text-[22px] font-semibold tabular-nums text-[var(--admin-ink)]">
                  {faNum(data.human_bot.human_count)}
                  <span className="ms-2 text-[12px] font-medium text-emerald-600 dark:text-emerald-400">
                    {faNum(data.human_bot.human_pct)}٪
                  </span>
                </p>
              </div>
              <div className="rounded-xl bg-[var(--admin-inset)] p-4">
                <span className="text-[11.5px] text-[var(--admin-ink-2)]">
                  ربات‌ها و خزنده‌های شناسایی‌شده
                </span>
                <p className="mt-1.5 text-[22px] font-semibold tabular-nums text-[var(--admin-ink)]">
                  {faNum(data.human_bot.bot_count)}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--admin-inset)] p-4">
                <span className="text-[11.5px] text-[var(--admin-ink-2)]">
                  ربات‌ها و اسکنرها (بدون اجرای JS)
                </span>
                <p className="mt-1.5 text-[22px] font-semibold tabular-nums text-[var(--admin-ink)]">
                  {faNum(data.human_bot.unverified_count || 0)}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--admin-inset)] p-4">
                <span className="text-[11.5px] text-[var(--admin-ink-2)]">ترافیک ادمین</span>
                <p className="mt-1.5 text-[22px] font-semibold tabular-nums text-[var(--admin-ink)]">
                  {faNum(data.human_bot.admin_count)}
                </p>
              </div>
            </div>
            {data.human_bot.human_count + botAndScannerCount > 0 && (
              <div
                className="mt-4 flex h-2 w-full overflow-hidden rounded-full bg-[var(--admin-inset)]"
                role="img"
                aria-label="نسبت بازدید انسانی به ربات و اسکنر"
              >
                <div
                  style={{ width: `${data.human_bot.human_pct}%` }}
                  className="bg-emerald-600 transition-all duration-300"
                />
                <div
                  style={{ width: `${data.human_bot.bot_pct}%` }}
                  className="bg-red-500 transition-all duration-300"
                />
              </div>
            )}
            {data.human_bot.bot_families.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {data.human_bot.bot_families.map((fam) => (
                  <span key={fam.key} className="admin-pill">
                    {fam.label}: {faNum(fam.count)} ({faNum(fam.share_pct)}٪)
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Time-series chart */}
          <section className="admin-card p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-[14px] font-semibold text-[var(--admin-ink)]">
                  {days === 1 ? "نمودار زمانی بازدیدها (ساعتی)" : "نمودار زمانی بازدیدها (روزانه)"}
                </h2>
                <p className="mt-0.5 text-[11.5px] text-[var(--admin-muted)]">
                  {hoveredBar
                    ? `${hoveredBar.label} — ${faNum(hoveredBar.views)} بازدید (${faNum(hoveredBar.unique)} یکتا · ${faNum(hoveredBar.bots)} ربات/اسکنر · ${faNum(hoveredBar.admin)} ادمین)`
                    : "برای دیدن جزئیات هر بازه، روی ستون‌ها قرار بگیرید."}
                </p>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-[var(--admin-ink-2)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[var(--admin-ink)]" />
                  بازدید
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />
                  یکتا
                </span>
              </div>
            </div>

            <div className="w-full overflow-x-auto" dir="ltr">
              <svg
                viewBox="0 0 840 240"
                className="h-[220px] w-full min-w-[560px]"
                role="img"
                aria-label="نمودار زمانی بازدیدها"
              >
                {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                  const y = 18 + (1 - ratio) * 180;
                  const val = Math.round(seriesMax * ratio);
                  return (
                    <g key={ratio}>
                      <line
                        x1={42}
                        y1={y}
                        x2={826}
                        y2={y}
                        stroke="currentColor"
                        strokeOpacity={0.1}
                        strokeDasharray={ratio === 0 ? undefined : "3 3"}
                      />
                      <text
                        x={34}
                        y={y + 3}
                        textAnchor="end"
                        fill="currentColor"
                        fillOpacity={0.5}
                        fontSize="10"
                      >
                        {faNum(val)}
                      </text>
                    </g>
                  );
                })}
                {data.series.map((bucket, idx) => {
                  const count = Math.max(1, data.series.length);
                  const plotW = 826 - 42;
                  const groupW = plotW / count;
                  const xCenter = 42 + idx * groupW + groupW / 2;
                  const bw = Math.max(2, Math.min(14, groupW * 0.34));
                  const hViews = (bucket.views / seriesMax) * 180;
                  const hUnique = (bucket.unique_visitors / seriesMax) * 180;
                  const showLabel = idx % tickStep === 0 || idx === data.series.length - 1;

                  return (
                    <g
                      key={bucket.key}
                      onMouseEnter={() =>
                        setHoveredBar({
                          label: bucket.label,
                          views: bucket.views,
                          unique: bucket.unique_visitors,
                          bots: bucket.bot_views,
                          admin: bucket.admin_views,
                        })
                      }
                      onMouseLeave={() => setHoveredBar(null)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={xCenter - groupW / 2}
                        y={18}
                        width={groupW}
                        height={180}
                        fill="transparent"
                      />
                      <rect
                        x={xCenter - bw - 1}
                        y={198 - hViews}
                        width={bw}
                        height={Math.max(0, hViews)}
                        rx={2}
                        fill="var(--admin-ink)"
                        fillOpacity={0.9}
                      >
                        <title>{`${bucket.label}: ${faNum(bucket.views)} بازدید`}</title>
                      </rect>
                      <rect
                        x={xCenter + 1}
                        y={198 - hUnique}
                        width={bw}
                        height={Math.max(0, hUnique)}
                        rx={2}
                        fill="#059669"
                        fillOpacity={0.85}
                      >
                        <title>{`${bucket.label}: ${faNum(bucket.unique_visitors)} یکتا`}</title>
                      </rect>
                      {showLabel && (
                        <text
                          x={xCenter}
                          y={220}
                          textAnchor="middle"
                          fill="currentColor"
                          fillOpacity={0.55}
                          fontSize="9.5"
                        >
                          {bucket.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          {/* Geographic Breakdown Map */}
          <section className="admin-card p-5 sm:p-6">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-[14px] font-semibold text-[var(--admin-ink)]">تفکیک جغرافیایی ترافیک</h2>
                <p className="mt-0.5 text-[11.5px] text-[var(--admin-muted)]">
                  {hoveredMapLabel ||
                    `ایران: ${faNum(data.geo.summary.iran_pct)}٪ · خارج از ایران: ${faNum(data.geo.summary.foreign_pct)}٪`}
                </p>
              </div>
              <div
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--admin-line)] bg-[var(--admin-inset)] p-1"
                role="group"
                aria-label="انتخاب نقشه"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMapView("world");
                    setHoveredMapLabel("");
                  }}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-[12px] transition",
                    mapView === "world"
                      ? "bg-[var(--admin-card)] text-[var(--admin-ink)] shadow-sm"
                      : "text-[var(--admin-ink-2)] hover:text-[var(--admin-ink)]",
                  )}
                >
                  کشورهای جهان
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMapView("iran");
                    setHoveredMapLabel("");
                  }}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-[12px] transition",
                    mapView === "iran"
                      ? "bg-[var(--admin-card)] text-[var(--admin-ink)] shadow-sm"
                      : "text-[var(--admin-ink-2)] hover:text-[var(--admin-ink)]",
                  )}
                >
                  استان‌های ایران
                </button>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)] lg:items-start">
              <div
                className="flex min-h-[260px] items-center justify-center rounded-xl bg-[var(--admin-inset)] p-3"
                dir="ltr"
              >
                {mapView === "world" ? (
                  <svg
                    viewBox={geoMaps.worldViewBox}
                    className="h-auto max-h-[360px] w-full"
                    role="img"
                    aria-label="نقشه جهانی بازدیدها"
                  >
                    {Object.entries(geoMaps.world).map(([code, d]) => {
                      const row = countryMap.get(code);
                      const intensity = row ? 0.28 + 0.72 * (row.count / maxCountryCount) : 1;
                      const label = row
                        ? `${row.label}: ${faNum(row.count)} بازدید (${faNum(row.share_pct)}٪)`
                        : `${code}: ۰ بازدید`;
                      return (
                        <path
                          key={code}
                          d={d}
                          fillRule="evenodd"
                          fill={row ? "#1d4ed8" : "var(--admin-line-strong)"}
                          fillOpacity={row ? intensity : 0.7}
                          stroke="var(--admin-card)"
                          strokeWidth={0.35}
                          onMouseEnter={() => setHoveredMapLabel(label)}
                          onMouseLeave={() => setHoveredMapLabel("")}
                          className="cursor-pointer transition-opacity hover:opacity-80"
                        >
                          <title>{label}</title>
                        </path>
                      );
                    })}
                  </svg>
                ) : (
                  <svg
                    viewBox={geoMaps.iranViewBox}
                    className="h-auto max-h-[360px] w-full"
                    role="img"
                    aria-label="نقشه استان‌های ایران"
                  >
                    {Object.entries(geoMaps.iran).map(([name, d]) => {
                      const row = provinceMap.get(name);
                      const intensity = row ? 0.28 + 0.72 * (row.count / maxProvinceCount) : 1;
                      const label = row
                        ? `استان ${name}: ${faNum(row.count)} بازدید (${faNum(row.share_pct)}٪)`
                        : `استان ${name}: ۰ بازدید`;
                      return (
                        <path
                          key={name}
                          d={d}
                          fill={row ? "#059669" : "var(--admin-line-strong)"}
                          fillOpacity={row ? intensity : 0.7}
                          stroke="var(--admin-card)"
                          strokeWidth={0.6}
                          onMouseEnter={() => setHoveredMapLabel(label)}
                          onMouseLeave={() => setHoveredMapLabel("")}
                          className="cursor-pointer transition-opacity hover:opacity-80"
                        >
                          <title>{label}</title>
                        </path>
                      );
                    })}
                  </svg>
                )}
              </div>

              <div className="space-y-2.5">
                <div className="mb-3 flex flex-wrap gap-2 text-[11px] text-[var(--admin-ink-2)]">
                  <span className="admin-pill">ایران: {faNum(data.geo.summary.iran_count)}</span>
                  <span className="admin-pill">خارج: {faNum(data.geo.summary.foreign_count)}</span>
                  {data.geo.summary.local_count > 0 && (
                    <span className="admin-pill">شبکه محلی: {faNum(data.geo.summary.local_count)}</span>
                  )}
                  {data.geo.summary.unknown_count > 0 && (
                    <span className="admin-pill">نامشخص: {faNum(data.geo.summary.unknown_count)}</span>
                  )}
                </div>

                {mapView === "world" ? (
                  data.geo.countries.length === 0 ? (
                    <p className="py-6 text-[12.5px] text-[var(--admin-muted)]">
                      هنوز دادهٔ جغرافیایی خارجی/ایرانی (غیرمحلی) در این بازه ثبت نشده است.
                    </p>
                  ) : (
                    data.geo.countries.slice(0, 12).map((row, idx) => (
                      <RankedBarRow
                        key={row.code}
                        rank={idx + 1}
                        label={row.label}
                        count={row.count}
                        share={row.share_pct}
                        color="#1d4ed8"
                        widthPct={(row.count / maxCountryCount) * 100}
                      />
                    ))
                  )
                ) : data.geo.iran_provinces.length === 0 ? (
                  <p className="py-6 text-[12.5px] text-[var(--admin-muted)]">
                    هنوز بازدید شناسایی‌شده با استان در این بازه ثبت نشده است.
                  </p>
                ) : (
                  data.geo.iran_provinces.slice(0, 12).map((row, idx) => (
                    <RankedBarRow
                      key={row.province}
                      rank={idx + 1}
                      label={row.province}
                      count={row.count}
                      share={row.share_pct}
                      color="#059669"
                      widthPct={(row.count / maxProvinceCount) * 100}
                    />
                  ))
                )}
              </div>
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-[var(--admin-muted)]">
              تشخیص موقعیت به‌صورت کاملاً آفلاین (با پایگاه داخلی {faNum(data.iran_cidr_count)} بازه IP ایران و هدرهای CDN) انجام می‌شود. آی‌پی‌های موبایل و VPN ممکن است از شهر/کشور دیگری مسیریابی شوند.
            </p>
          </section>

          {/* Breakdowns */}
          <div className="grid gap-4 xl:grid-cols-3">
            <section className="admin-card p-5 sm:p-6">
              <h2 className="mb-3 text-[14px] font-semibold text-[var(--admin-ink)]">منابع ترافیک</h2>
              <div className="mb-4 flex flex-wrap gap-1.5">
                {data.source_categories
                  .filter((c) => c.count > 0)
                  .map((cat) => (
                    <span key={cat.key} className="admin-pill">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: SOURCE_CATEGORY_COLORS[cat.key] || "#737373" }}
                      />
                      {cat.label}: {faNum(cat.share_pct)}٪
                    </span>
                  ))}
              </div>
              <DistributionList
                rows={data.sources}
                colorFn={(row, idx) => SOURCE_CATEGORY_COLORS[row.category || ""] || PALETTE[idx % PALETTE.length]}
              />
            </section>

            <section className="admin-card p-5 sm:p-6">
              <h2 className="mb-3 text-[14px] font-semibold text-[var(--admin-ink)]">نوع دستگاه</h2>
              <DistributionList
                rows={data.devices}
                colorFn={(row, idx) => colorFor(row.key, DEVICE_COLORS, idx)}
                showStacked
              />
            </section>

            <section className="admin-card p-5 sm:p-6">
              <h2 className="mb-3 text-[14px] font-semibold text-[var(--admin-ink)]">مرورگرها</h2>
              <DistributionList
                rows={data.browsers}
                colorFn={(_, idx) => PALETTE[idx % PALETTE.length]}
                showStacked
              />
            </section>
          </div>

          {/* Top pages */}
          <section className="admin-card p-5 sm:p-6">
            <h2 className="mb-4 text-[14px] font-semibold text-[var(--admin-ink)]">صفحات پربازدید</h2>
            {data.top_pages.length === 0 ? (
              <p className="py-4 text-[12.5px] text-[var(--admin-muted)]">
                هنوز بازدیدی در این بازه ثبت نشده است.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] border-collapse text-start text-[12.5px]">
                  <thead>
                    <tr className="text-[11px] text-[var(--admin-muted)]">
                      <th className="pb-3 text-start font-medium">صفحه</th>
                      <th className="pb-3 text-start font-medium">بازدید</th>
                      <th className="pb-3 text-start font-medium">کاربر یکتا</th>
                      <th className="pb-3 text-start font-medium">میانگین ماندگاری</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.top_pages.map((page) => (
                      <tr key={page.path} className="border-t border-[var(--admin-line)]">
                        <td className="py-3 text-[var(--admin-ink)]">
                          <div>{page.label}</div>
                          <div className="font-mono text-[10px] text-[var(--admin-muted)]" dir="ltr">
                            {page.path}
                          </div>
                        </td>
                        <td className="py-3 tabular-nums text-[var(--admin-ink)]">{faNum(page.views)}</td>
                        <td className="py-3 tabular-nums text-[var(--admin-ink-2)]">
                          {faNum(page.unique_visitors)}
                        </td>
                        <td className="py-3 text-[var(--admin-ink-2)]">{page.avg_duration_label}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}

function KpiCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="admin-card p-5">
      <p className="text-[11.5px] font-medium text-[var(--admin-ink-2)]">{label}</p>
      <p className="mt-2 text-[24px] font-semibold leading-tight tabular-nums text-[var(--admin-ink)]">
        {value}
      </p>
      {sub && <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--admin-muted)]">{sub}</p>}
    </div>
  );
}

function RankedBarRow({
  rank,
  label,
  count,
  share,
  widthPct,
  color,
}: {
  rank: number;
  label: string;
  count: number;
  share: number;
  widthPct: number;
  color: string;
}) {
  return (
    <div className="grid grid-cols-[20px_minmax(0,1fr)_minmax(60px,1.2fr)_auto] items-center gap-2 text-[12px]">
      <span className="text-[11px] tabular-nums text-[var(--admin-muted)]">{faNum(rank)}</span>
      <span className="truncate text-[var(--admin-ink)]" title={label}>
        {label}
      </span>
      <span className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--admin-inset)]">
        <span
          className="block h-full rounded-full"
          style={{ width: `${Math.max(2, Math.min(100, widthPct))}%`, backgroundColor: color }}
        />
      </span>
      <span className="whitespace-nowrap text-[11.5px] tabular-nums text-[var(--admin-ink-2)]">
        {faNum(count)} <span className="text-[var(--admin-muted)]">({faNum(share)}٪)</span>
      </span>
    </div>
  );
}

function DistributionList({
  rows,
  colorFn,
  showStacked = false,
}: {
  rows: BreakdownRow[];
  colorFn: (row: BreakdownRow, index: number) => string;
  showStacked?: boolean;
}) {
  if (!rows.length) {
    return <p className="py-4 text-[12.5px] text-[var(--admin-muted)]">داده‌ای ثبت نشده است.</p>;
  }
  const total = rows.reduce((sum, r) => sum + r.count, 0) || 1;
  return (
    <div className="space-y-3">
      {showStacked && (
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--admin-inset)]">
          {rows.map((row, idx) => (
            <span
              key={row.key}
              title={`${row.label}: ${faNum(row.count)} (${faNum(row.share_pct)}٪)`}
              style={{
                width: `${Math.max(2, (row.count / total) * 100)}%`,
                backgroundColor: colorFn(row, idx),
              }}
            />
          ))}
        </div>
      )}
      <div className="space-y-2.5">
        {rows.slice(0, 10).map((row, idx) => {
          const color = colorFn(row, idx);
          return (
            <div key={row.key} className="space-y-1 text-[12px]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex min-w-0 items-center gap-2 text-[var(--admin-ink)]">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                  <span className="truncate">{row.label}</span>
                </span>
                <span className="shrink-0 tabular-nums text-[var(--admin-ink-2)]">
                  {faNum(row.count)}{" "}
                  <span className="text-[11px] text-[var(--admin-muted)]">({faNum(row.share_pct)}٪)</span>
                </span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--admin-inset)]">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${Math.max(2, Math.min(100, row.share_pct))}%`, backgroundColor: color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { CATEGORY_LABELS, sourceCategory, sourceLabel } from "./attribution.mjs";
import { countryLabel, iranCidrCount } from "./geoip.mjs";
import { BROWSER_LABELS, DEVICE_LABELS } from "./ua-parser.mjs";

export const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), "data"));
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const EVENTS_FILE = path.join(DATA_DIR, "analytics.ndjson");
const CONFIG_FILE = path.join(DATA_DIR, "config.json");

const SESSION_COOKIE = "as_admin_sess";
const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;
const RETENTION_DAYS = 180;
const MAX_EVENTS_IN_MEMORY = 150_000;
const DWELL_CAP_SECONDS = 1800;

export const ALLOWED_DAYS = new Set([1, 7, 30, 90]);

const PAGE_LABELS = {
  "/": "صفحهٔ اصلی",
  "/filmography/": "فیلموگرافی",
  "/filmography": "فیلموگرافی",
};

let projectTitleMap = {};
try {
  const metaPath = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "data", "projects-meta.json");
  const list = JSON.parse(fs.readFileSync(metaPath, "utf8"));
  for (const p of list) {
    projectTitleMap[p.slug] = p.title?.en || p.slug;
  }
} catch {
  // Optional labels
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

ensureDir(DATA_DIR);
ensureDir(UPLOADS_DIR);

let configCache = null;

function readConfig() {
  if (configCache) return configCache;
  let parsed = {};
  try {
    parsed = JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8"));
  } catch {
    parsed = {};
  }
  let dirty = false;
  if (!parsed.sessionSecret || typeof parsed.sessionSecret !== "string" || parsed.sessionSecret.length < 32) {
    parsed.sessionSecret = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
    dirty = true;
  }
  if (dirty) {
    writeJsonAtomic(CONFIG_FILE, parsed);
  }
  configCache = parsed;
  return configCache;
}

export function writeJsonAtomic(filePath, data) {
  ensureDir(path.dirname(filePath));
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, filePath);
}

export function hasEnvAdminPassword() {
  return Boolean((process.env.ADMIN_PASSWORD || "").trim());
}

export function isAdminConfigured() {
  if (hasEnvAdminPassword()) return true;
  const cfg = readConfig();
  return Boolean(cfg.passwordHash && cfg.passwordSalt);
}

export function setAdminPassword(plainPassword) {
  const clean = String(plainPassword || "");
  if (clean.length < 8) {
    throw new Error("رمز عبور باید حداقل ۸ کاراکتر باشد.");
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(clean, salt, 64).toString("hex");
  const cfg = { ...readConfig(), passwordSalt: salt, passwordHash: hash };
  writeJsonAtomic(CONFIG_FILE, cfg);
  configCache = cfg;
}

function timingSafeEqualStr(a, b) {
  const bufA = Buffer.from(String(a || ""), "utf8");
  const bufB = Buffer.from(String(b || ""), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminPassword(plainPassword) {
  const candidate = String(plainPassword || "");
  if (!candidate) return false;
  const envPass = (process.env.ADMIN_PASSWORD || "").trim();
  if (envPass) {
    return timingSafeEqualStr(candidate, envPass);
  }
  const cfg = readConfig();
  if (!cfg.passwordHash || !cfg.passwordSalt) return false;
  const derived = crypto.scryptSync(candidate, cfg.passwordSalt, 64).toString("hex");
  return timingSafeEqualStr(derived, cfg.passwordHash);
}

function getSessionSecret() {
  return process.env.SESSION_SECRET || readConfig().sessionSecret;
}

export function createSessionToken() {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS;
  const nonce = crypto.randomBytes(12).toString("base64url");
  const payload = `${exp}.${nonce}`;
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const payload = `${expStr}.${nonce}`;
  const expected = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  return timingSafeEqualStr(sig, expected);
}

export function parseCookies(header) {
  const result = {};
  const raw = String(header || "");
  if (!raw) return result;
  for (const part of raw.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

export function isRequestAdmin(request) {
  const cookies = parseCookies(request.headers?.cookie);
  return verifySessionToken(cookies[SESSION_COOKIE]);
}

export function buildAdminCookieHeader(token, secure = false, clear = false) {
  const parts = [
    `${SESSION_COOKIE}=${clear ? "" : encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${clear ? 0 : SESSION_MAX_AGE_SECONDS}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function computeVisitorHash(ip, userAgent) {
  const day = new Date().toISOString().slice(0, 10);
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(`${ip || "unknown"}|${userAgent || ""}|${day}`)
    .digest("hex")
    .slice(0, 24);
}

// --- Analytics event storage ---
let events = [];
let eventsLoaded = false;

function loadEvents() {
  if (eventsLoaded) return;
  eventsLoaded = true;
  if (!fs.existsSync(EVENTS_FILE)) {
    events = [];
    return;
  }
  const cutoff = Date.now() - RETENTION_DAYS * 86_400_000;
  const raw = fs.readFileSync(EVENTS_FILE, "utf8");
  const kept = [];
  let pruned = false;
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const ev = JSON.parse(trimmed);
      if (ev && typeof ev.t === "number" && ev.t >= cutoff) {
        kept.push(ev);
      } else {
        pruned = true;
      }
    } catch {
      pruned = true;
    }
  }
  if (kept.length > MAX_EVENTS_IN_MEMORY) {
    kept.splice(0, kept.length - MAX_EVENTS_IN_MEMORY);
    pruned = true;
  }
  events = kept;
  if (pruned) {
    try {
      const tmp = `${EVENTS_FILE}.tmp`;
      fs.writeFileSync(tmp, kept.map((e) => JSON.stringify(e)).join("\n") + (kept.length ? "\n" : ""), "utf8");
      fs.renameSync(tmp, EVENTS_FILE);
    } catch {
      // Non-fatal
    }
  }
}

export function recordAnalyticsEvent(event) {
  loadEvents();
  const normalized = {
    t: typeof event.t === "number" ? event.t : Date.now(),
    k: event.k === "dwell" ? "dwell" : "visit",
    p: String(event.p || "/").slice(0, 120),
    v: String(event.v || "").slice(0, 24),
    s: event.s ? String(event.s).slice(0, 64) : undefined,
    d: event.k === "dwell" ? Math.max(0, Math.min(DWELL_CAP_SECONDS, Math.round(Number(event.d) || 0))) : undefined,
    bot: Boolean(event.bot),
    adm: Boolean(event.adm),
    js: event.js === true,
    lang: event.lang ? String(event.lang).slice(0, 8) : undefined,
    vp: event.vp ? String(event.vp).slice(0, 24) : undefined,
    dev: String(event.dev || "other").slice(0, 24),
    br: String(event.br || "سایر").slice(0, 48),
    os: event.os ? String(event.os).slice(0, 32) : undefined,
    src: String(event.src || "direct").slice(0, 64),
    cc: String(event.cc || "UNKNOWN").slice(0, 8),
    pr: event.pr ? String(event.pr).slice(0, 64) : undefined,
  };
  events.push(normalized);
  if (events.length > MAX_EVENTS_IN_MEMORY) {
    events.splice(0, events.length - MAX_EVENTS_IN_MEMORY);
  }
  fs.appendFile(EVENTS_FILE, `${JSON.stringify(normalized)}\n`, "utf8", () => {});
}

export function clearAnalyticsEvents() {
  loadEvents();
  events = [];
  try {
    fs.writeFileSync(EVENTS_FILE, "", "utf8");
  } catch {
    // File may not exist yet; create it eagerly.
    try {
      ensureDir(DATA_DIR);
      fs.writeFileSync(EVENTS_FILE, "", "utf8");
    } catch {
      // Non-fatal
    }
  }
  return { ok: true, cleared_at: new Date().toISOString() };
}

function listDataFiles(dir) {
  let result = [];
  try {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        result = result.concat(listDataFiles(full));
      } else if (entry.isFile()) {
        result.push(full);
      }
    }
  } catch {
    // Unreadable directory
  }
  return result;
}

export function getStorageStatus() {
  let writable = false;
  try {
    ensureDir(DATA_DIR);
    ensureDir(UPLOADS_DIR);
    fs.accessSync(DATA_DIR, fs.constants.W_OK);
    const probe = path.join(DATA_DIR, `.write-test-${process.pid}-${Date.now()}`);
    fs.writeFileSync(probe, "ok", "utf8");
    fs.unlinkSync(probe);
    writable = true;
  } catch {
    writable = false;
  }
  const files = listDataFiles(DATA_DIR);
  let lastSaveAt = null;
  for (const name of ["content.json", "gallery.json", "config.json", "analytics.ndjson"]) {
    try {
      const st = fs.statSync(path.join(DATA_DIR, name));
      if (!lastSaveAt || st.mtimeMs > Date.parse(lastSaveAt)) {
        lastSaveAt = new Date(st.mtimeMs).toISOString();
      }
    } catch {
      // Missing file is fine
    }
  }
  return {
    ok: writable,
    writable,
    data_dir: DATA_DIR,
    file_count: files.length,
    last_save_at: lastSaveAt,
    checked_at: new Date().toISOString(),
  };
}

// --- Formatting helpers ---
const tehranDateFmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  timeZone: "Asia/Tehran",
  month: "short",
  day: "numeric",
});
const tehranKeyFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Tehran",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const tehranHourFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Tehran",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hour12: false,
});
const faDigitsFmt = new Intl.NumberFormat("fa-IR");

function formatDurationFa(totalSeconds) {
  const sec = Math.max(0, Math.round(Number(totalSeconds) || 0));
  if (sec === 0) return "۰ ثانیه";
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  if (mins === 0) return `${faDigitsFmt.format(rem)} ثانیه`;
  if (rem === 0) return `${faDigitsFmt.format(mins)} دقیقه`;
  return `${faDigitsFmt.format(mins)} دقیقه و ${faDigitsFmt.format(rem)} ثانیه`;
}

export function humanizePagePath(rawPath) {
  let clean = String(rawPath || "/").split("?", 1)[0].split("#", 1)[0] || "/";
  clean = clean.replace(/^\/(en|ar|fa)(?=\/|$)/, "") || "/";
  if (!clean.startsWith("/")) clean = `/${clean}`;
  if (PAGE_LABELS[clean]) return PAGE_LABELS[clean];
  if (clean === "/") return PAGE_LABELS["/"];
  const m = clean.match(/^\/projects\/([^/]+)\/?$/);
  if (m) {
    const slug = m[1];
    const title = projectTitleMap[slug] || slug;
    return `پروژه: ${title}`;
  }
  return clean;
}

function pct(part, total) {
  if (!total) return 0;
  return Math.round((part / total) * 1000) / 10;
}

function buildBuckets(days, nowMs) {
  const buckets = [];
  if (days === 1) {
    const endHour = new Date(nowMs);
    endHour.setMinutes(0, 0, 0);
    for (let i = 23; i >= 0; i -= 1) {
      const dt = new Date(endHour.getTime() - i * 3_600_000);
      const parts = Object.fromEntries(tehranHourFmt.formatToParts(dt).map((p) => [p.type, p.value]));
      const hh = parts.hour === "24" ? "00" : parts.hour;
      const key = `${parts.year}-${parts.month}-${parts.day} ${hh}`;
      buckets.push({
        key,
        label: `${faDigitsFmt.format(Number(hh))}:۰۰`,
        views: 0,
        uniqueSet: new Set(),
        bot_views: 0,
        admin_views: 0,
      });
    }
  } else {
    const today = new Date(nowMs);
    for (let i = days - 1; i >= 0; i -= 1) {
      const dt = new Date(today.getTime() - i * 86_400_000);
      const key = tehranKeyFmt.format(dt);
      const label = tehranDateFmt.format(dt);
      buckets.push({
        key,
        label,
        views: 0,
        uniqueSet: new Set(),
        bot_views: 0,
        admin_views: 0,
      });
    }
  }
  return buckets;
}

function eventBucketKey(ts, days) {
  const dt = new Date(ts);
  if (days === 1) {
    const parts = Object.fromEntries(tehranHourFmt.formatToParts(dt).map((p) => [p.type, p.value]));
    const hh = parts.hour === "24" ? "00" : parts.hour;
    return `${parts.year}-${parts.month}-${parts.day} ${hh}`;
  }
  return tehranKeyFmt.format(dt);
}

export function buildAnalytics({ days = 30, excludeBots = true, excludeAdmin = true } = {}) {
  loadEvents();
  const safeDays = ALLOWED_DAYS.has(Number(days)) ? Number(days) : 30;
  const now = Date.now();
  const cutoff = safeDays === 1 ? now - 24 * 3_600_000 : now - safeDays * 86_400_000;

  const inRange = events.filter((e) => e.t >= cutoff && e.t <= now + 60_000);

  // Overview counts across all visits in range (before bot/admin filtering).
  // Only JS-confirmed non-bot visits are counted as verified humans. Raw server HTML
  // hits that never execute JS are classified under bots/scanners (without JS).
  let totalHumanVisits = 0;
  let totalBotVisits = 0;
  let totalUnverifiedVisits = 0;
  let totalAdminVisits = 0;
  const botFamilyCounts = new Map();
  const overviewHumanLast = new Map();

  for (const ev of inRange) {
    if (ev.k !== "visit") continue;
    if (ev.adm) {
      totalAdminVisits += 1;
      continue;
    }
    if (ev.bot) {
      totalBotVisits += 1;
      botFamilyCounts.set(ev.br, (botFamilyCounts.get(ev.br) || 0) + 1);
      continue;
    }
    if (ev.js === true) {
      const key = `${ev.s || ev.v || ""}|${ev.p || "/"}`;
      const last = overviewHumanLast.get(key);
      if (last !== undefined && ev.t - last < 2000) continue;
      overviewHumanLast.set(key, ev.t);
      totalHumanVisits += 1;
    } else {
      totalUnverifiedVisits += 1;
    }
  }
  if (totalUnverifiedVisits > 0) {
    botFamilyCounts.set(
      "unverified_no_js",
      (botFamilyCounts.get("unverified_no_js") || 0) + totalUnverifiedVisits,
    );
  }

  const allVisitsCount =
    totalHumanVisits + totalBotVisits + totalUnverifiedVisits + totalAdminVisits;
  const humanBotDenom = totalHumanVisits + totalBotVisits + totalUnverifiedVisits;

  // Filtered events according to checkboxes
  const filtered = inRange.filter((ev) => {
    if (excludeBots && (ev.bot || ev.js !== true)) return false;
    if (excludeAdmin && ev.adm) return false;
    return true;
  });

  const rawVisits = filtered.filter((ev) => ev.k === "visit").sort((a, b) => a.t - b.t);
  const visits = [];
  const lastFireByKey = new Map();
  for (const ev of rawVisits) {
    if (ev.js === true) {
      const dedupeKey = `${ev.s || ev.v || ""}|${ev.p || "/"}`;
      const last = lastFireByKey.get(dedupeKey);
      if (last !== undefined && ev.t - last < 2000) continue;
      lastFireByKey.set(dedupeKey, ev.t);
    }
    visits.push(ev);
  }
  const dwells = filtered.filter(
    (ev) => ev.k === "dwell" && (ev.d || 0) > 0 && ev.js === true,
  );

  const uniqueVisitors = new Set();
  const sessionIds = new Set();
  const browserCounts = new Map();
  const deviceCounts = new Map();
  const sourceCounts = new Map();
  const categoryCounts = { search: 0, ai: 0, social: 0, direct: 0, referral: 0 };
  const countryCounts = new Map();
  const provinceCounts = new Map();
  const pageStats = new Map();

  let iranCount = 0;
  let foreignCount = 0;
  let localCount = 0;
  let unknownGeoCount = 0;

  const buckets = buildBuckets(safeDays, now);
  const bucketMap = new Map(buckets.map((b) => [b.key, b]));

  // Track raw bucket bot/admin counts so chart tooltip can display them
  for (const ev of inRange) {
    if (ev.k !== "visit") continue;
    const b = bucketMap.get(eventBucketKey(ev.t, safeDays));
    if (!b) continue;
    if (ev.bot || ev.js !== true) b.bot_views += 1;
    if (ev.adm) b.admin_views += 1;
  }

  for (const ev of visits) {
    if (ev.v) uniqueVisitors.add(ev.v);
    const sessKey = ev.s || ev.v;
    if (sessKey) sessionIds.add(sessKey);

    const b = bucketMap.get(eventBucketKey(ev.t, safeDays));
    if (b) {
      b.views += 1;
      if (ev.v) b.uniqueSet.add(ev.v);
    }

    const br = ev.br || "سایر";
    browserCounts.set(br, (browserCounts.get(br) || 0) + 1);

    const dev = ev.dev || "other";
    deviceCounts.set(dev, (deviceCounts.get(dev) || 0) + 1);

    const src = ev.src || "direct";
    sourceCounts.set(src, (sourceCounts.get(src) || 0) + 1);
    const cat = sourceCategory(src);
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;

    const cc = String(ev.cc || "UNKNOWN").toUpperCase();
    if (cc === "LOCAL") {
      localCount += 1;
    } else if (cc === "UNKNOWN") {
      unknownGeoCount += 1;
    } else if (cc === "IR") {
      iranCount += 1;
      countryCounts.set("IR", (countryCounts.get("IR") || 0) + 1);
      if (ev.pr) provinceCounts.set(ev.pr, (provinceCounts.get(ev.pr) || 0) + 1);
    } else {
      foreignCount += 1;
      countryCounts.set(cc, (countryCounts.get(cc) || 0) + 1);
    }

    const pagePath = ev.p || "/";
    let ps = pageStats.get(pagePath);
    if (!ps) {
      ps = { path: pagePath, views: 0, visitors: new Set(), dwellSum: 0, dwellCount: 0 };
      pageStats.set(pagePath, ps);
    }
    ps.views += 1;
    if (ev.v) ps.visitors.add(ev.v);
  }

  // Session dwell aggregation (sum dwell per session_id/visitor so multi-page stays add up accurately)
  const sessionDwellTotals = new Map();
  for (const ev of dwells) {
    const dur = Math.min(DWELL_CAP_SECONDS, Number(ev.d) || 0);
    if (dur < 1) continue;
    const key = ev.s || ev.v || `anon-${ev.t}`;
    sessionDwellTotals.set(key, Math.min(DWELL_CAP_SECONDS * 2, (sessionDwellTotals.get(key) || 0) + dur));

    const pagePath = ev.p || "/";
    let ps = pageStats.get(pagePath);
    if (!ps) {
      ps = { path: pagePath, views: 0, visitors: new Set(), dwellSum: 0, dwellCount: 0 };
      pageStats.set(pagePath, ps);
    }
    ps.dwellSum += dur;
    ps.dwellCount += 1;
  }

  const dwellValues = [...sessionDwellTotals.values()];
  const avgDurationSeconds = dwellValues.length
    ? Math.round(dwellValues.reduce((sum, x) => sum + x, 0) / dwellValues.length)
    : 0;

  const totalVisits = visits.length;
  const totalUnique = uniqueVisitors.size;
  const totalSessions = Math.max(sessionIds.size, sessionDwellTotals.size);

  const toRows = (map, labelFn, total) =>
    [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([key, count]) => ({
        key,
        label: labelFn(key),
        count,
        share_pct: pct(count, total),
      }));

  const geoIdentified = iranCount + foreignCount;
  const totalProvinceHits = [...provinceCounts.values()].reduce((s, n) => s + n, 0);

  return {
    generated_at: new Date(now).toISOString(),
    iran_cidr_count: iranCidrCount(),
    filters: {
      days: safeDays,
      exclude_bots: Boolean(excludeBots),
      exclude_admin: Boolean(excludeAdmin),
    },
    kpis: {
      total_views: totalVisits,
      unique_visitors: totalUnique,
      sessions: totalSessions,
      dwell_sessions: dwellValues.length,
      avg_duration_seconds: avgDurationSeconds,
      avg_duration_label: formatDurationFa(avgDurationSeconds),
      pages_per_session: totalSessions ? Math.round((totalVisits / totalSessions) * 10) / 10 : 0,
    },
    human_bot: {
      human_count: totalHumanVisits,
      bot_count: totalBotVisits,
      unverified_count: totalUnverifiedVisits,
      admin_count: totalAdminVisits,
      total_count: allVisitsCount,
      human_pct: pct(totalHumanVisits, humanBotDenom),
      bot_pct: pct(totalBotVisits + totalUnverifiedVisits, humanBotDenom),
      bot_families: toRows(
        botFamilyCounts,
        (k) =>
          k === "unverified_no_js"
            ? "ربات‌ها و اسکنرها (بدون اجرای JS)"
            : BROWSER_LABELS[k] || k,
        totalBotVisits + totalUnverifiedVisits,
      ),
    },
    series: buckets.map((b) => ({
      key: b.key,
      label: b.label,
      views: b.views,
      unique_visitors: b.uniqueSet.size,
      bot_views: b.bot_views,
      admin_views: b.admin_views,
    })),
    browsers: toRows(browserCounts, (k) => BROWSER_LABELS[k] || k, totalVisits),
    devices: toRows(deviceCounts, (k) => DEVICE_LABELS[k] || DEVICE_LABELS.other, totalVisits),
    sources: [...sourceCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([key, count]) => ({
        key,
        label: sourceLabel(key),
        category: sourceCategory(key),
        category_label: CATEGORY_LABELS[sourceCategory(key)],
        count,
        share_pct: pct(count, totalVisits),
      })),
    source_categories: Object.entries(categoryCounts)
      .map(([key, count]) => ({
        key,
        label: CATEGORY_LABELS[key] || key,
        count,
        share_pct: pct(count, totalVisits),
      }))
      .sort((a, b) => b.count - a.count),
    geo: {
      summary: {
        iran_count: iranCount,
        foreign_count: foreignCount,
        local_count: localCount,
        unknown_count: unknownGeoCount,
        identified_count: geoIdentified,
        iran_pct: pct(iranCount, geoIdentified),
        foreign_pct: pct(foreignCount, geoIdentified),
      },
      countries: [...countryCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([code, count]) => ({
          code,
          label: countryLabel(code),
          count,
          share_pct: pct(count, geoIdentified),
        })),
      iran_provinces: [...provinceCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([province, count]) => ({
          province,
          count,
          share_pct: pct(count, totalProvinceHits),
        })),
    },
    top_pages: [...pageStats.values()]
      .sort((a, b) => b.views - a.views)
      .slice(0, 15)
      .map((ps) => {
        const avgSec = ps.dwellCount ? Math.round(ps.dwellSum / ps.dwellCount) : 0;
        return {
          path: ps.path,
          label: humanizePagePath(ps.path),
          views: ps.views,
          unique_visitors: ps.visitors.size,
          avg_duration_seconds: avgSec,
          avg_duration_label: formatDurationFa(avgSec),
        };
      }),
  };
}

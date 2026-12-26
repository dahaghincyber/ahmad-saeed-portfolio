import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import { resolveAttribution, SOURCE_COOKIE } from "./attribution.mjs";
import {
  createCustomProject,
  deleteCustomProject,
  exportFullBackup,
  getPublicContentOverrides,
  readContentOverrides,
  resetContentSection,
  restoreFullBackup,
  saveContentOverrides,
} from "./content.mjs";
import {
  deleteUploadedImage,
  getAllProjectsMeta,
  getAdminGalleryList,
  getPublicGalleryForSlug,
  getPublicGalleryMap,
  isProjectHidden,
  isValidSlug,
  saveProjectGallery,
  saveUploadedImage,
} from "./gallery.mjs";
import { extractClientIp, resolveRequestGeo } from "./geoip.mjs";
import {
  deleteOgBannerFiles,
  deletePortraitFiles,
  saveOgBannerUpload,
  savePortraitUpload,
} from "./media-utils.mjs";
import { generateSitemapXml, injectSeoHead, parseLocalizedPath } from "./seo.mjs";
import {
  ALLOWED_DAYS,
  buildAdminCookieHeader,
  buildAnalytics,
  clearAnalyticsEvents,
  computeVisitorHash,
  createSessionToken,
  getStorageStatus,
  hasEnvAdminPassword,
  isAdminConfigured,
  isRequestAdmin,
  parseCookies,
  recordAnalyticsEvent,
  setAdminPassword,
  UPLOADS_DIR,
  verifyAdminPassword,
} from "./store.mjs";
import { parseUserAgent } from "./ua-parser.mjs";

const PORT = Number(process.env.PORT || 3456);
const HOST = process.env.HOST || "0.0.0.0";
const STATIC_ROOT = path.resolve(process.env.STATIC_DIR || path.join(process.cwd(), "out"));

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".pdf": "application/pdf",
  ".map": "application/json; charset=utf-8",
};

const COMPRESSIBLE_EXTS = new Set([".html", ".js", ".mjs", ".css", ".json", ".txt", ".xml", ".svg"]);
const IMAGE_EXTS = new Set([".svg", ".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif", ".ico"]);

// Simple in-memory rate limiter
const rateBuckets = new Map();
function allowRate(key, limit, windowMs) {
  const now = Date.now();
  let entry = rateBuckets.get(key);
  if (!entry || now - entry.start >= windowMs) {
    entry = { start: now, count: 1 };
    rateBuckets.set(key, entry);
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateBuckets.entries()) {
    if (now - entry.start > 15 * 60_000) rateBuckets.delete(key);
  }
}, 5 * 60_000).unref();

function isSecureRequest(req) {
  const forwarded = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim().toLowerCase();
  if (forwarded === "https") return true;
  return Boolean(req.socket?.encrypted);
}

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...extraHeaders,
  });
  res.end(body);
}

function sendText(res, status, body, contentType = "text/plain; charset=utf-8", extraHeaders = {}) {
  res.writeHead(status, {
    "Content-Type": contentType,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        req.destroy();
        reject(Object.assign(new Error("Payload too large"), { status: 413 }));
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (!chunks.length) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(Object.assign(new Error("Invalid JSON"), { status: 400 }));
      }
    });
    req.on("error", (err) => reject(err));
  });
}

function normalizePath(rawPath) {
  let clean = String(rawPath || "/").split("?", 1)[0].split("#", 1)[0] || "/";
  if (!clean.startsWith("/")) clean = `/${clean}`;
  if (clean.length > 1 && !clean.endsWith("/") && !path.extname(clean)) {
    clean = `${clean}/`;
  }
  return clean.slice(0, 120);
}

function isTrackedPublicPath(urlPath) {
  const { canonical } = parseLocalizedPath(urlPath);
  if (canonical === "/" || canonical === "/filmography/") return true;
  const m = canonical.match(/^\/projects\/([a-z0-9-]+)\/$/);
  return Boolean(m && isValidSlug(m[1]));
}

function isPrefetchRequest(req) {
  const h = req.headers || {};
  const purpose = String(h["purpose"] || h["sec-purpose"] || "").toLowerCase();
  if (purpose.includes("prefetch")) return true;
  if (h["next-router-prefetch"] !== undefined) return true;
  if (h["rsc"] !== undefined) return true;
  const rawUrl = String(req.url || "");
  if (/[?&]_rsc=/.test(rawUrl)) return true;
  return false;
}

function logVisit(
  req,
  res,
  {
    urlPath,
    refererOverride,
    utmSourceOverride,
    sessionId,
    eventKind = "visit",
    durationSeconds = 0,
    verifiedJs = false,
    langOverride = "",
    viewportOverride = "",
  },
) {
  const ip = extractClientIp(req);
  const ua = String(req.headers["user-agent"] || "");
  const parsed = parseUserAgent(ua);
  const geo = resolveRequestGeo(req, ip);
  const cookies = parseCookies(req.headers.cookie);
  const reqUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const attribution = resolveAttribution({
    referer: refererOverride ?? req.headers.referer ?? "",
    requestHost: req.headers.host || "",
    cookieSource: cookies[SOURCE_COOKIE] || "",
    utmSource: utmSourceOverride ?? reqUrl.searchParams.get("utm_source") ?? "",
  });

  if (attribution.shouldSetCookie && res && !res.headersSent) {
    const secure = isSecureRequest(req);
    const cookieParts = [
      `${SOURCE_COOKIE}=${encodeURIComponent(attribution.source)}`,
      "Path=/",
      "HttpOnly",
      "SameSite=Lax",
    ];
    if (secure) cookieParts.push("Secure");
    res.setHeader("Set-Cookie", cookieParts.join("; "));
  }

  const parsedLang = parseLocalizedPath(urlPath).lang;
  recordAnalyticsEvent({
    t: Date.now(),
    k: eventKind,
    p: urlPath,
    v: computeVisitorHash(ip, ua),
    s: sessionId || undefined,
    d: eventKind === "dwell" ? durationSeconds : undefined,
    bot: parsed.isBot,
    adm: isRequestAdmin(req),
    js: verifiedJs === true,
    lang: langOverride || parsedLang,
    vp: viewportOverride || undefined,
    dev: parsed.deviceType,
    br: parsed.browserName,
    os: parsed.osName || undefined,
    src: attribution.source,
    cc: geo.countryCode,
    pr: geo.province || undefined,
  });
}

function resolveSafeFile(baseDir, urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  if (decoded.includes("\0")) return null;
  const resolved = path.resolve(baseDir, `.${decoded}`);
  if (resolved !== baseDir && !resolved.startsWith(baseDir + path.sep)) return null;
  return resolved;
}

function findStaticFile(candidate) {
  const attempts = [candidate, path.join(candidate, "index.html"), `${candidate}.html`];
  for (const attempt of attempts) {
    try {
      const stats = fs.statSync(attempt);
      if (stats.isFile()) return attempt;
    } catch {
      // Keep trying
    }
  }
  return null;
}

function serveHtmlWithSeo(req, res, filePath, { urlPath, status = 200, cacheControl = "no-cache", extraHeaders = {} }) {
  let html;
  try {
    html = fs.readFileSync(filePath, "utf8");
  } catch {
    sendText(res, 500, "Unable to read file");
    return;
  }
  const injected = injectSeoHead(html, { urlPath });
  const rawBuffer = Buffer.from(injected, "utf8");
  const acceptEncoding = String(req.headers["accept-encoding"] || "");
  const shouldGzip = acceptEncoding.includes("gzip");
  const headers = {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": cacheControl,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "SAMEORIGIN",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    ...extraHeaders,
  };
  if (shouldGzip) {
    const gz = zlib.gzipSync(rawBuffer, { level: 6 });
    headers["Content-Encoding"] = "gzip";
    headers["Vary"] = "Accept-Encoding";
    headers["Content-Length"] = String(gz.length);
    res.writeHead(status, headers);
    res.end(req.method === "HEAD" ? undefined : gz);
    return;
  }
  headers["Content-Length"] = String(rawBuffer.length);
  res.writeHead(status, headers);
  res.end(req.method === "HEAD" ? undefined : rawBuffer);
}

function serveFile(req, res, filePath, { cacheControl, status = 200, extraHeaders = {} }) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";
  const acceptEncoding = String(req.headers["accept-encoding"] || "");
  const shouldGzip = COMPRESSIBLE_EXTS.has(ext) && acceptEncoding.includes("gzip");

  const headers = {
    "Content-Type": contentType,
    "Cache-Control": cacheControl,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "SAMEORIGIN",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    ...extraHeaders,
  };
  if (shouldGzip) {
    headers["Content-Encoding"] = "gzip";
    headers["Vary"] = "Accept-Encoding";
  }

  res.writeHead(status, headers);
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  const stream = fs.createReadStream(filePath);
  stream.on("error", () => {
    if (!res.headersSent) sendText(res, 500, "Unable to read file");
    else res.destroy();
  });
  if (shouldGzip) {
    stream.pipe(zlib.createGzip({ level: 6 })).pipe(res);
  } else {
    stream.pipe(res);
  }
}

function requireAdmin(req, res) {
  if (!isRequestAdmin(req)) {
    sendJson(res, 401, { error: "unauthorized", message: "لطفاً ابتدا وارد پنل مدیریت شوید." });
    return false;
  }
  return true;
}

async function handleApi(req, res, reqUrl) {
  const pathname = reqUrl.pathname;
  const method = req.method || "GET";
  const ip = extractClientIp(req);

  // Public CMS content overrides (no-cache so edits appear immediately with zero redeploy)
  if (method === "GET" && pathname === "/api/content") {
    sendJson(
      res,
      200,
      { content: getPublicContentOverrides() },
      { "Cache-Control": "no-cache" },
    );
    return;
  }

  // Public gallery API
  if (method === "GET" && pathname === "/api/gallery") {
    sendJson(res, 200, { galleries: getPublicGalleryMap() });
    return;
  }
  const pubGalleryMatch = pathname.match(/^\/api\/gallery\/([a-z0-9-]+)$/);
  if (method === "GET" && pubGalleryMatch) {
    const item = getPublicGalleryForSlug(pubGalleryMatch[1]);
    if (!item) {
      sendJson(res, 404, { error: "not_found" });
      return;
    }
    sendJson(res, 200, item);
    return;
  }

  // Telemetry endpoints
  if (method === "POST" && pathname === "/api/telemetry/visit") {
    if (!allowRate(`visit:${ip}`, 120, 60_000)) {
      res.writeHead(204);
      res.end();
      return;
    }
    const body = await readJsonBody(req, 8 * 1024).catch(() => ({}));
    const urlPath = normalizePath(body?.path || "/");
    if (isTrackedPublicPath(urlPath)) {
      const vp =
        typeof body?.viewport === "string"
          ? body.viewport.slice(0, 24)
          : typeof body?.viewport === "object" && body?.viewport
            ? `${Math.round(Number(body.viewport.width) || 0)}x${Math.round(Number(body.viewport.height) || 0)}`
            : "";
      logVisit(req, res, {
        urlPath,
        refererOverride: typeof body?.referrer === "string" ? body.referrer : "",
        utmSourceOverride: typeof body?.utm_source === "string" ? body.utm_source : "",
        sessionId: typeof body?.session_id === "string" ? body.session_id.slice(0, 64) : undefined,
        eventKind: "visit",
        verifiedJs: true,
        langOverride: typeof body?.lang === "string" ? body.lang.slice(0, 8) : "",
        viewportOverride: vp,
      });
    }
    res.writeHead(204);
    res.end();
    return;
  }

  if (method === "POST" && pathname === "/api/telemetry/dwell") {
    if (!allowRate(`dwell:${ip}`, 180, 60_000)) {
      res.writeHead(204);
      res.end();
      return;
    }
    const body = await readJsonBody(req, 8 * 1024).catch(() => ({}));
    const urlPath = normalizePath(body?.path || "/");
    const seconds = Math.round(Number(body?.duration_seconds) || 0);
    if (isTrackedPublicPath(urlPath) && seconds >= 1) {
      logVisit(req, res, {
        urlPath,
        sessionId: typeof body?.session_id === "string" ? body.session_id.slice(0, 64) : undefined,
        eventKind: "dwell",
        durationSeconds: Math.min(seconds, 1800),
        verifiedJs: true,
        langOverride: typeof body?.lang === "string" ? body.lang.slice(0, 8) : "",
      });
    }
    res.writeHead(204);
    res.end();
    return;
  }

  // Auth endpoints
  if (method === "GET" && pathname === "/api/auth/status") {
    sendJson(res, 200, {
      configured: isAdminConfigured(),
      env_managed: hasEnvAdminPassword(),
      authenticated: isRequestAdmin(req),
    });
    return;
  }

  if (method === "POST" && pathname === "/api/auth/setup") {
    if (!allowRate(`setup:${ip}`, 10, 60_000)) {
      sendJson(res, 429, { error: "rate_limited", message: "تعداد تلاش‌ها زیاد است. کمی صبر کنید." });
      return;
    }
    if (isAdminConfigured()) {
      sendJson(res, 409, { error: "already_configured", message: "رمز عبور قبلاً تنظیم شده است." });
      return;
    }
    const body = await readJsonBody(req, 4 * 1024);
    try {
      setAdminPassword(body?.password);
    } catch (err) {
      sendJson(res, 400, { error: "invalid_password", message: err.message });
      return;
    }
    const token = createSessionToken();
    sendJson(
      res,
      200,
      { ok: true, authenticated: true },
      { "Set-Cookie": buildAdminCookieHeader(token, isSecureRequest(req)) },
    );
    return;
  }

  if (method === "POST" && pathname === "/api/auth/login") {
    if (!allowRate(`login:${ip}`, 15, 5 * 60_000)) {
      sendJson(res, 429, { error: "rate_limited", message: "تعداد تلاش‌های ورود بیش از حد مجاز است. چند دقیقه دیگر تلاش کنید." });
      return;
    }
    if (!isAdminConfigured()) {
      sendJson(res, 400, { error: "not_configured", message: "ابتدا رمز مدیر را تنظیم کنید." });
      return;
    }
    const body = await readJsonBody(req, 4 * 1024);
    if (!verifyAdminPassword(body?.password)) {
      sendJson(res, 401, { error: "invalid_credentials", message: "رمز عبور نادرست است." });
      return;
    }
    const token = createSessionToken();
    sendJson(
      res,
      200,
      { ok: true, authenticated: true },
      { "Set-Cookie": buildAdminCookieHeader(token, isSecureRequest(req)) },
    );
    return;
  }

  if (method === "POST" && pathname === "/api/auth/logout") {
    sendJson(
      res,
      200,
      { ok: true, authenticated: false },
      { "Set-Cookie": buildAdminCookieHeader("", isSecureRequest(req), true) },
    );
    return;
  }

  // Admin analytics
  if (method === "GET" && pathname === "/api/admin/analytics") {
    if (!requireAdmin(req, res)) return;
    const rawDays = Number(reqUrl.searchParams.get("days") || "30");
    const days = ALLOWED_DAYS.has(rawDays) ? rawDays : 30;
    const excludeBotsParam = (reqUrl.searchParams.get("exclude_bots") || "true").toLowerCase();
    const excludeAdminParam = (reqUrl.searchParams.get("exclude_admin") || "true").toLowerCase();
    const excludeBots = excludeBotsParam !== "false" && excludeBotsParam !== "0";
    const excludeAdmin = excludeAdminParam !== "false" && excludeAdminParam !== "0";
    const data = buildAnalytics({ days, excludeBots, excludeAdmin });
    sendJson(res, 200, data);
    return;
  }

  if (method === "POST" && pathname === "/api/admin/analytics/clear") {
    if (!requireAdmin(req, res)) return;
    const result = clearAnalyticsEvents();
    sendJson(res, 200, result);
    return;
  }

  if (method === "GET" && pathname === "/api/admin/storage-status") {
    if (!requireAdmin(req, res)) return;
    sendJson(res, 200, getStorageStatus());
    return;
  }

  // Admin CMS content management
  if (method === "GET" && pathname === "/api/admin/content") {
    if (!requireAdmin(req, res)) return;
    sendJson(res, 200, { content: readContentOverrides() });
    return;
  }

  if (method === "PUT" && pathname === "/api/admin/content") {
    if (!requireAdmin(req, res)) return;
    const body = await readJsonBody(req, 1024 * 1024);
    try {
      const saved = saveContentOverrides(body);
      sendJson(res, 200, { ok: true, content: saved });
    } catch (err) {
      sendJson(res, 400, { error: "save_failed", message: err.message });
    }
    return;
  }

  if (method === "POST" && pathname === "/api/admin/content/reset") {
    if (!requireAdmin(req, res)) return;
    const body = await readJsonBody(req, 16 * 1024);
    try {
      const saved = resetContentSection({
        section: String(body?.section || "all"),
        slug: String(body?.slug || ""),
      });
      sendJson(res, 200, { ok: true, content: saved });
    } catch (err) {
      sendJson(res, 400, { error: "reset_failed", message: err.message });
    }
    return;
  }

  // Admin custom project create / delete
  if (method === "POST" && pathname === "/api/admin/projects") {
    if (!requireAdmin(req, res)) return;
    const body = await readJsonBody(req, 256 * 1024);
    try {
      const created = createCustomProject(body);
      sendJson(res, 201, { ok: true, ...created });
    } catch (err) {
      sendJson(res, 400, { error: "create_failed", message: err.message });
    }
    return;
  }

  const deleteProjectMatch = pathname.match(/^\/api\/admin\/projects\/([a-z0-9-]+)$/);
  if (method === "DELETE" && deleteProjectMatch) {
    if (!requireAdmin(req, res)) return;
    try {
      const content = deleteCustomProject(deleteProjectMatch[1]);
      sendJson(res, 200, { ok: true, content });
    } catch (err) {
      sendJson(res, 400, { error: "delete_failed", message: err.message });
    }
    return;
  }

  // Admin Site Assets: OG Social Share Banner (JPG/PNG only)
  if (method === "POST" && pathname === "/api/admin/site/og-banner") {
    if (!requireAdmin(req, res)) return;
    const body = await readJsonBody(req, 18 * 1024 * 1024);
    try {
      const asset = saveOgBannerUpload({
        filename: body?.filename,
        dataUrl: body?.dataUrl,
      });
      const content = saveContentOverrides({
        seo: {
          ogImage: asset.src,
          ogImageWidth: asset.width,
          ogImageHeight: asset.height,
          ogImageType: asset.type,
          ogImageUpdatedAt: asset.updatedAt,
        },
      });
      sendJson(res, 201, { ok: true, asset, content });
    } catch (err) {
      sendJson(res, 400, { error: "upload_failed", message: err.message });
    }
    return;
  }

  if (method === "DELETE" && pathname === "/api/admin/site/og-banner") {
    if (!requireAdmin(req, res)) return;
    try {
      deleteOgBannerFiles();
      const content = saveContentOverrides({
        seo: { ogImage: null },
      });
      sendJson(res, 200, { ok: true, content });
    } catch (err) {
      sendJson(res, 400, { error: "delete_failed", message: err.message });
    }
    return;
  }

  // Admin Site Assets: Producer Portrait Photo (JPG/PNG/WebP/AVIF)
  if (method === "POST" && pathname === "/api/admin/site/portrait") {
    if (!requireAdmin(req, res)) return;
    const body = await readJsonBody(req, 18 * 1024 * 1024);
    try {
      const asset = savePortraitUpload({
        filename: body?.filename,
        dataUrl: body?.dataUrl,
        widthHint: body?.width,
        heightHint: body?.height,
      });
      const current = readContentOverrides();
      const prevAlt = current.about?.portrait?.alt;
      const portrait = {
        src: asset.src,
        ...(asset.width ? { width: asset.width } : {}),
        ...(asset.height ? { height: asset.height } : {}),
        ...(prevAlt ? { alt: prevAlt } : {}),
      };
      const content = saveContentOverrides({
        about: { portrait },
      });
      sendJson(res, 201, { ok: true, asset, content });
    } catch (err) {
      sendJson(res, 400, { error: "upload_failed", message: err.message });
    }
    return;
  }

  if (method === "DELETE" && pathname === "/api/admin/site/portrait") {
    if (!requireAdmin(req, res)) return;
    try {
      const current = readContentOverrides();
      deletePortraitFiles(current.about?.portrait?.src);
      const content = saveContentOverrides({
        about: { portrait: null },
      });
      sendJson(res, 200, { ok: true, content });
    } catch (err) {
      sendJson(res, 400, { error: "delete_failed", message: err.message });
    }
    return;
  }

  if (method === "GET" && pathname === "/api/admin/backup") {
    if (!requireAdmin(req, res)) return;
    const snapshot = exportFullBackup();
    const stamp = new Date().toISOString().slice(0, 10);
    sendJson(res, 200, snapshot, {
      "Content-Disposition": `attachment; filename="ahmad-saeed-backup-${stamp}.json"`,
    });
    return;
  }

  if (method === "POST" && pathname === "/api/admin/backup/restore") {
    if (!requireAdmin(req, res)) return;
    const body = await readJsonBody(req, 4 * 1024 * 1024);
    try {
      const result = restoreFullBackup(body);
      sendJson(res, 200, result);
    } catch (err) {
      sendJson(res, 400, { error: "restore_failed", message: err.message });
    }
    return;
  }

  // Admin gallery management
  if (method === "GET" && pathname === "/api/admin/gallery") {
    if (!requireAdmin(req, res)) return;
    sendJson(res, 200, { projects: getAdminGalleryList() });
    return;
  }

  const gallerySaveMatch = pathname.match(/^\/api\/admin\/gallery\/([a-z0-9-]+)$/);
  if (method === "PUT" && gallerySaveMatch) {
    if (!requireAdmin(req, res)) return;
    const body = await readJsonBody(req, 256 * 1024);
    try {
      const updated = saveProjectGallery(gallerySaveMatch[1], body);
      sendJson(res, 200, { ok: true, project: updated });
    } catch (err) {
      sendJson(res, 400, { error: "save_failed", message: err.message });
    }
    return;
  }

  const galleryUploadMatch = pathname.match(/^\/api\/admin\/gallery\/([a-z0-9-]+)\/upload$/);
  if (method === "POST" && galleryUploadMatch) {
    if (!requireAdmin(req, res)) return;
    const body = await readJsonBody(req, 18 * 1024 * 1024);
    try {
      const asset = saveUploadedImage(galleryUploadMatch[1], {
        filename: body?.filename,
        dataUrl: body?.dataUrl,
      });
      sendJson(res, 201, { ok: true, asset });
    } catch (err) {
      sendJson(res, 400, { error: "upload_failed", message: err.message });
    }
    return;
  }

  const galleryDeleteMatch = pathname.match(/^\/api\/admin\/gallery\/([a-z0-9-]+)\/image$/);
  if (method === "DELETE" && galleryDeleteMatch) {
    if (!requireAdmin(req, res)) return;
    const src = reqUrl.searchParams.get("src") || "";
    try {
      const updated = deleteUploadedImage(galleryDeleteMatch[1], src);
      sendJson(res, 200, { ok: true, project: updated });
    } catch (err) {
      sendJson(res, 400, { error: "delete_failed", message: err.message });
    }
    return;
  }

  sendJson(res, 404, { error: "not_found" });
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = reqUrl.pathname;

    if (pathname === "/health") {
      sendText(res, 200, "OK\n", "text/plain; charset=utf-8");
      return;
    }

    if (pathname.startsWith("/api/")) {
      await handleApi(req, res, reqUrl);
      return;
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      sendText(res, 405, "Method not allowed");
      return;
    }

    // Dynamic sitemap.xml (includes custom admin-created projects, excludes /admin/)
    if (pathname === "/sitemap.xml") {
      const xml = generateSitemapXml();
      res.writeHead(200, {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(req.method === "HEAD" ? undefined : xml);
      return;
    }

    // Uploaded media files
    if (pathname.startsWith("/uploads/")) {
      const rel = pathname.slice("/uploads".length);
      const target = resolveSafeFile(UPLOADS_DIR, rel);
      if (!target || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
        sendText(res, 404, "Not found");
        return;
      }
      serveFile(req, res, target, { cacheControl: "public, max-age=2592000" });
      return;
    }

    const normPathname = normalizePath(pathname);
    const isAdminPath = pathname.startsWith("/admin");
    const adminReq = isRequestAdmin(req);
    const serve404 = () => {
      const notFound = path.join(STATIC_ROOT, "404.html");
      if (fs.existsSync(notFound)) {
        serveFile(req, res, notFound, { status: 404, cacheControl: "no-store" });
        return;
      }
      sendText(res, 404, "404 — Not found");
    };

    // Legacy unlocalized routes redirect cleanly to their canonical English URLs.
    if (!isAdminPath) {
      const legacyFilmography = pathname === "/filmography" || pathname === "/filmography/";
      const legacyProject = pathname.match(/^\/projects\/([a-z0-9-]+)\/?$/);
      if (legacyFilmography || legacyProject) {
        const target = legacyFilmography
          ? "/en/filmography/"
          : `/en/projects/${legacyProject[1]}/`;
        const qs = reqUrl.search || "";
        res.writeHead(301, {
          Location: `${target}${qs}`,
          "Cache-Control": "no-cache",
          "X-Content-Type-Options": "nosniff",
        });
        res.end();
        return;
      }
    }

    const { lang: pathLang, canonical: canonicalPath } = parseLocalizedPath(normPathname);
    const projectMatch = canonicalPath.match(/^\/projects\/([a-z0-9-]+)\/$/);
    const projectSlug = projectMatch ? projectMatch[1] : null;
    const projectHidden = projectSlug ? isProjectHidden(projectSlug) : false;

    // Hidden projects return a real 404 to public visitors (admins may preview them).
    if (projectSlug && projectHidden && !adminReq) {
      serve404();
      return;
    }

    // Static assets from Next.js export
    const candidate = resolveSafeFile(STATIC_ROOT, pathname);
    if (!candidate) {
      sendText(res, 403, "Forbidden");
      return;
    }

    let filePath = findStaticFile(candidate);

    // Dynamic-slug fallback for admin-created projects (not pre-built in out/)
    if (!filePath && projectSlug && isValidSlug(projectSlug)) {
      const meta = getAllProjectsMeta().find((m) => m.slug === projectSlug);
      if (meta && (!meta.hidden || adminReq)) {
        const shellCandidates = [
          path.join(STATIC_ROOT, pathLang, "projects", "alderee", "index.html"),
          path.join(STATIC_ROOT, "projects", "alderee", "index.html"),
          path.join(STATIC_ROOT, "en", "projects", "alderee", "index.html"),
        ];
        for (const shellPath of shellCandidates) {
          if (fs.existsSync(shellPath)) {
            filePath = shellPath;
            break;
          }
        }
      }
    }

    if (!filePath) {
      serve404();
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    let cacheControl = "no-cache";
    if (pathname.startsWith("/_next/static/")) {
      cacheControl = "public, max-age=31536000, immutable";
    } else if (IMAGE_EXTS.has(ext) || [".woff", ".woff2", ".ttf", ".otf"].includes(ext)) {
      cacheControl = "public, max-age=2592000";
    }

    // Record raw HTML document hits as UNVERIFIED (js: false). They are useful for bot/scanner
    // visibility but never counted as verified human visits; JS beacons confirm humans.
    if (
      req.method === "GET" &&
      ext === ".html" &&
      !isPrefetchRequest(req) &&
      !isAdminPath &&
      !projectHidden &&
      isTrackedPublicPath(normPathname)
    ) {
      logVisit(req, res, { urlPath: normPathname, eventKind: "visit", verifiedJs: false });
    }

    const overrides = readContentOverrides();
    const indexPersian = overrides.seo?.indexPersian !== false;
    const extraHeaders = isAdminPath
      ? { "X-Robots-Tag": "noindex, nofollow" }
      : {};
    if (!isAdminPath && pathLang === "fa" && !indexPersian) {
      extraHeaders["X-Robots-Tag"] = "noindex, follow";
    }
    if (!isAdminPath && projectHidden && adminReq) {
      extraHeaders["X-Robots-Tag"] = "noindex, nofollow";
    }

    // Inject live server-side SEO, OG/Twitter tags, Search Console verification & JSON-LD for public HTML pages
    if (ext === ".html" && !isAdminPath && path.basename(filePath) !== "404.html") {
      serveHtmlWithSeo(req, res, filePath, {
        urlPath: normPathname,
        status: 200,
        cacheControl: "no-cache",
        extraHeaders,
      });
      return;
    }

    serveFile(req, res, filePath, { cacheControl, extraHeaders });
  } catch (err) {
    const status = err?.status || 500;
    if (!res.headersSent) {
      sendJson(res, status, { error: status === 413 ? "payload_too_large" : "server_error", message: err?.message || "Internal error" });
    } else {
      res.destroy();
    }
  }
});

if (!fs.existsSync(path.join(STATIC_ROOT, "index.html"))) {
  console.error("");
  console.error("No static build found in /out.");
  console.error("Run  npm run build  first.");
  console.error("");
  process.exit(1);
}

server.listen(PORT, HOST, () => {
  console.log("");
  console.log("  AHMAD SAEED — server ready");
  console.log(`  Site:  http://localhost:${PORT}`);
  console.log(`  Admin: http://localhost:${PORT}/admin/`);
  console.log(`  Data:  ${process.env.DATA_DIR || path.join(process.cwd(), "data")}`);
  console.log("");
});

const shutdown = () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

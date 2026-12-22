import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { UPLOADS_DIR } from "./store.mjs";

export const SITE_UPLOADS_DIR = path.join(UPLOADS_DIR, "site");
const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;

const OG_MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
};

const PORTRAIT_MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

function detectRasterMagic(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  // PNG
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: ".png", mime: "image/png" };
  }
  // JPEG
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: ".jpg", mime: "image/jpeg" };
  }
  // WebP
  if (
    buffer.slice(0, 4).toString("ascii") === "RIFF" &&
    buffer.slice(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: ".webp", mime: "image/webp" };
  }
  // AVIF / HEIF ftyp box
  if (buffer.slice(4, 8).toString("ascii") === "ftyp") {
    const brand = buffer.slice(8, 12).toString("ascii").toLowerCase();
    if (["avif", "avis", "mif1", "heic", "heix"].includes(brand)) {
      return { ext: ".avif", mime: "image/avif" };
    }
  }
  return null;
}

export function getImageDimensions(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 24) return null;

  // PNG IHDR
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer.slice(12, 16).toString("ascii") === "IHDR"
  ) {
    const width = buffer.readUInt32BE(16);
    const height = buffer.readUInt32BE(20);
    if (width > 0 && height > 0) return { width, height };
  }

  // JPEG SOF0..SOF3, SOF5..SOF7, SOF9..SOF11, SOF13..SOF15
  if (buffer[0] === 0xff && buffer[1] === 0xd8) {
    let offset = 2;
    while (offset + 4 < buffer.length) {
      if (buffer[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = buffer[offset + 1];
      offset += 2;
      if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
        continue;
      }
      if (offset + 2 > buffer.length) break;
      const segLen = buffer.readUInt16BE(offset);
      if (segLen < 2 || offset + segLen > buffer.length) break;
      const isSof =
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf);
      if (isSof && offset + 7 <= buffer.length) {
        const height = buffer.readUInt16BE(offset + 3);
        const width = buffer.readUInt16BE(offset + 5);
        if (width > 0 && height > 0) return { width, height };
      }
      offset += segLen;
    }
  }

  // WebP
  if (
    buffer.slice(0, 4).toString("ascii") === "RIFF" &&
    buffer.slice(8, 12).toString("ascii") === "WEBP"
  ) {
    const chunkType = buffer.slice(12, 16).toString("ascii");
    if (chunkType === "VP8X" && buffer.length >= 30) {
      const width = 1 + buffer.readUIntLE(24, 3);
      const height = 1 + buffer.readUIntLE(27, 3);
      if (width > 0 && height > 0) return { width, height };
    }
    if (chunkType === "VP8 " && buffer.length >= 30) {
      if (buffer[23] === 0x9d && buffer[24] === 0x01 && buffer[25] === 0x2a) {
        const width = buffer.readUInt16LE(26) & 0x3fff;
        const height = buffer.readUInt16LE(28) & 0x3fff;
        if (width > 0 && height > 0) return { width, height };
      }
    }
    if (chunkType === "VP8L" && buffer.length >= 25 && buffer[20] === 0x2f) {
      const b0 = buffer[21];
      const b1 = buffer[22];
      const b2 = buffer[23];
      const b3 = buffer[24];
      const width = 1 + (((b1 & 0x3f) << 8) | b0);
      const height = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
      if (width > 0 && height > 0) return { width, height };
    }
  }

  return null;
}

function parseDataUrl(dataUrl) {
  const match = String(dataUrl || "").match(/^data:([^;]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) {
    throw new Error("فرمت تصویر ارسالی نامعتبر است.");
  }
  const mime = match[1].toLowerCase().trim();
  const base64 = match[2].replace(/\s+/g, "");
  const buffer = Buffer.from(base64, "base64");
  if (!buffer.length || buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error("حجم تصویر باید کمتر از ۱۲ مگابایت باشد.");
  }
  return { mime, buffer };
}

export function getLocalImageInfo(publicSrc) {
  const clean = String(publicSrc || "").split("?")[0];
  let filePath = null;
  if (clean.startsWith("/uploads/")) {
    const rel = clean.slice("/uploads/".length);
    const candidate = path.resolve(UPLOADS_DIR, rel);
    if (candidate.startsWith(UPLOADS_DIR + path.sep)) filePath = candidate;
  } else if (clean.startsWith("/")) {
    const staticRoot = path.resolve(process.env.STATIC_DIR || path.join(process.cwd(), "out"));
    const candidate = path.resolve(staticRoot, `.${clean}`);
    if (candidate.startsWith(staticRoot + path.sep)) filePath = candidate;
  }
  if (!filePath || !fs.existsSync(filePath)) return null;
  try {
    const buf = fs.readFileSync(filePath);
    const detected = detectRasterMagic(buf);
    const dims = getImageDimensions(buf);
    const stats = fs.statSync(filePath);
    return {
      mime: detected?.mime || null,
      ext: detected?.ext || path.extname(filePath).toLowerCase(),
      width: dims?.width || null,
      height: dims?.height || null,
      mtimeMs: stats.mtimeMs,
    };
  } catch {
    return null;
  }
}

export function saveOgBannerUpload({ filename, dataUrl }) {
  const { mime, buffer } = parseDataUrl(dataUrl);
  const extFromName = path.extname(String(filename || "")).toLowerCase();
  if (mime === "image/svg+xml" || extFromName === ".svg") {
    throw new Error("برای بنر پیش‌نمایش شبکه‌های اجتماعی (تلگرام/واتساپ)، فایل SVG مجاز نیست. لطفاً JPG یا PNG آپلود کنید.");
  }
  const magic = detectRasterMagic(buffer);
  if (!magic || (magic.ext !== ".jpg" && magic.ext !== ".png")) {
    if (!OG_MIME_TO_EXT[mime]) {
      throw new Error("بنر پیش‌نمایش شبکه‌های اجتماعی باید با فرمت JPG یا PNG باشد (برای سازگاری کامل با تلگرام، واتساپ، بله و لینکدین).");
    }
    throw new Error("محتوای فایل ارسالی با فرمت JPG یا PNG همخوانی ندارد.");
  }
  fs.mkdirSync(SITE_UPLOADS_DIR, { recursive: true });
  // Remove any previous og-banner.* so only one active file exists
  for (const existing of fs.readdirSync(SITE_UPLOADS_DIR)) {
    if (/^og-banner\.(jpg|jpeg|png)$/i.test(existing)) {
      try {
        fs.unlinkSync(path.join(SITE_UPLOADS_DIR, existing));
      } catch {
        // Ignore cleanup failure
      }
    }
  }
  const finalName = `og-banner${magic.ext}`;
  const fullPath = path.join(SITE_UPLOADS_DIR, finalName);
  fs.writeFileSync(fullPath, buffer);
  const dims = getImageDimensions(buffer);
  const updatedAt = new Date().toISOString();
  return {
    src: `/uploads/site/${finalName}`,
    filename: finalName,
    type: magic.mime,
    width: dims?.width || 1200,
    height: dims?.height || 630,
    updatedAt,
  };
}

export function deleteOgBannerFiles() {
  if (!fs.existsSync(SITE_UPLOADS_DIR)) return;
  for (const existing of fs.readdirSync(SITE_UPLOADS_DIR)) {
    if (/^og-banner\.(jpg|jpeg|png)$/i.test(existing)) {
      try {
        fs.unlinkSync(path.join(SITE_UPLOADS_DIR, existing));
      } catch {
        // Ignore
      }
    }
  }
}

export function savePortraitUpload({ filename, dataUrl, widthHint, heightHint }) {
  const { mime, buffer } = parseDataUrl(dataUrl);
  const extFromName = path.extname(String(filename || "")).toLowerCase();
  if (mime === "image/svg+xml" || extFromName === ".svg") {
    throw new Error("برای تصویر پرتره، لطفاً فایل JPG، PNG، WebP یا AVIF آپلود کنید.");
  }
  const magic = detectRasterMagic(buffer);
  if (!magic || !PORTRAIT_MIME_TO_EXT[magic.mime]) {
    throw new Error("فقط فرمت‌های JPG، PNG، WebP و AVIF برای تصویر پرتره مجاز هستند.");
  }
  fs.mkdirSync(SITE_UPLOADS_DIR, { recursive: true });
  // Remove previous portrait-* uploads to avoid orphaned files
  for (const existing of fs.readdirSync(SITE_UPLOADS_DIR)) {
    if (/^portrait-[a-z0-9]+\.(jpg|jpeg|png|webp|avif)$/i.test(existing)) {
      try {
        fs.unlinkSync(path.join(SITE_UPLOADS_DIR, existing));
      } catch {
        // Ignore
      }
    }
  }
  const stamp = crypto.randomBytes(4).toString("hex");
  const finalName = `portrait-${stamp}${magic.ext}`;
  const fullPath = path.join(SITE_UPLOADS_DIR, finalName);
  fs.writeFileSync(fullPath, buffer);
  const dims = getImageDimensions(buffer);
  const w = dims?.width || (Number(widthHint) > 0 ? Math.round(Number(widthHint)) : undefined);
  const h = dims?.height || (Number(heightHint) > 0 ? Math.round(Number(heightHint)) : undefined);
  return {
    src: `/uploads/site/${finalName}`,
    filename: finalName,
    type: magic.mime,
    width: w,
    height: h,
  };
}

export function deletePortraitFiles(currentSrc) {
  if (!fs.existsSync(SITE_UPLOADS_DIR)) return;
  if (currentSrc && String(currentSrc).startsWith("/uploads/site/")) {
    const name = path.basename(String(currentSrc).split("?")[0]);
    if (/^portrait-[a-z0-9]+\.(jpg|jpeg|png|webp|avif)$/i.test(name)) {
      const target = path.join(SITE_UPLOADS_DIR, name);
      if (fs.existsSync(target)) {
        try {
          fs.unlinkSync(target);
        } catch {
          // Ignore
        }
      }
    }
    return;
  }
  for (const existing of fs.readdirSync(SITE_UPLOADS_DIR)) {
    if (/^portrait-[a-z0-9]+\.(jpg|jpeg|png|webp|avif)$/i.test(existing)) {
      try {
        fs.unlinkSync(path.join(SITE_UPLOADS_DIR, existing));
      } catch {
        // Ignore
      }
    }
  }
}

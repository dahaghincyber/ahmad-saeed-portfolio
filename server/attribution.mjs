// First-party traffic attribution ported from arttestbank-web app/services/attribution.py
// Extended with AI assistants and common search/social engines.

export const SOURCE_COOKIE = "as_src";
const SOURCE_RE = /^[a-z0-9][a-z0-9._-]{0,63}$/;

export const SOURCE_LABELS = {
  google: "گوگل",
  bing: "بینگ",
  duckduckgo: "DuckDuckGo",
  yandex: "یاندکس",
  chatgpt: "ChatGPT",
  perplexity: "Perplexity",
  claude: "Claude",
  gemini: "Gemini",
  copilot: "Copilot",
  telegram: "تلگرام",
  bale: "بله",
  eitaa: "ایتا",
  instagram: "اینستاگرام",
  linkedin: "لینکدین",
  twitter: "X / توییتر",
  youtube: "یوتیوب",
  aparat: "آپارات",
  direct: "ورود مستقیم",
};

export const SOURCE_CATEGORY_MAP = {
  google: "search",
  bing: "search",
  duckduckgo: "search",
  yandex: "search",
  chatgpt: "ai",
  perplexity: "ai",
  claude: "ai",
  gemini: "ai",
  copilot: "ai",
  telegram: "social",
  bale: "social",
  eitaa: "social",
  instagram: "social",
  linkedin: "social",
  twitter: "social",
  youtube: "social",
  aparat: "social",
  direct: "direct",
};

export const CATEGORY_LABELS = {
  search: "موتور جستجو",
  ai: "هوش مصنوعی",
  social: "شبکه اجتماعی / پیام‌رسان",
  direct: "ورود مستقیم",
  referral: "ارجاع از سایر سایت‌ها",
};

export function sourceLabel(source) {
  const key = String(source || "direct").trim().toLowerCase();
  return SOURCE_LABELS[key] || key || SOURCE_LABELS.direct;
}

export function sourceCategory(source) {
  const key = String(source || "direct").trim().toLowerCase();
  return SOURCE_CATEGORY_MAP[key] || "referral";
}

function cleanHost(value) {
  let host = String(value || "").trim().toLowerCase().replace(/\.+$/, "");
  if (!host) return "";
  if (host.includes("://")) {
    try {
      host = new URL(host).hostname || "";
    } catch {
      return "";
    }
  } else {
    host = host.split("/", 1)[0].split("?", 1)[0];
  }
  return host.split(":", 1)[0].replace(/^www\./, "").replace(/\.+$/, "");
}

function mapHost(host) {
  if (!host) return null;
  if (host !== "direct" && Object.hasOwn(SOURCE_LABELS, host)) return host;
  const labels = host.split(".");
  if (host === "gemini.google.com") return "gemini";
  if (host === "copilot.microsoft.com") return "copilot";
  if (labels.includes("google")) return "google";
  if (host === "bing.com" || host.endsWith(".bing.com")) return "bing";
  if (host === "duckduckgo.com" || host.endsWith(".duckduckgo.com")) return "duckduckgo";
  if (host === "yandex.com" || host === "yandex.ru" || host.endsWith(".yandex.com") || host.endsWith(".yandex.ru")) {
    return "yandex";
  }
  if (host === "chatgpt.com" || host === "chat.openai.com" || host.endsWith(".chatgpt.com")) {
    return "chatgpt";
  }
  if (host === "perplexity.ai" || host.endsWith(".perplexity.ai")) return "perplexity";
  if (host === "claude.ai" || host.endsWith(".claude.ai")) return "claude";
  if (host === "t.me" || host === "telegram.org" || host === "telegram.me" || host.endsWith(".telegram.org")) {
    return "telegram";
  }
  if (host === "ble.ir" || host === "bale.ai" || host.endsWith(".bale.ai")) return "bale";
  if (host === "eitaa.com" || host.endsWith(".eitaa.com")) return "eitaa";
  if (host === "instagram.com" || host.endsWith(".instagram.com")) return "instagram";
  if (host === "linkedin.com" || host === "lnkd.in" || host.endsWith(".linkedin.com")) return "linkedin";
  if (host === "x.com" || host === "twitter.com" || host === "t.co" || host.endsWith(".twitter.com")) {
    return "twitter";
  }
  if (host === "youtube.com" || host === "youtu.be" || host.endsWith(".youtube.com")) return "youtube";
  if (host === "aparat.com" || host.endsWith(".aparat.com")) return "aparat";
  return null;
}

export function normalizeTrafficSource(raw) {
  const value = String(raw || "").trim().toLowerCase();
  if (!value) return "direct";
  const host = cleanHost(value);
  const mapped = mapHost(host);
  if (mapped) return mapped;
  const cleaned = host.replace(/[^a-z0-9._-]+/g, "-").replace(/^[-._]+|[-._]+$/g, "");
  return (cleaned || "direct").slice(0, 64);
}

export function classifyReferrer(referer, requestHost) {
  const cleaned = String(referer || "").trim();
  if (!cleaned) return "direct";
  let parsed;
  try {
    parsed = new URL(cleaned);
  } catch {
    return "direct";
  }
  const host = cleanHost(parsed.hostname || "");
  if (!host) return "direct";
  const current = cleanHost(requestHost || "");
  if (current && host === current) return "direct";
  return mapHost(host) || normalizeTrafficSource(host);
}

export function resolveAttribution({ referer, requestHost, cookieSource, utmSource }) {
  let stored = String(cookieSource || "").trim().toLowerCase();
  if (!SOURCE_RE.test(stored)) stored = "";

  const cleanUtm = String(utmSource || "").trim();
  if (cleanUtm) {
    const src = normalizeTrafficSource(cleanUtm);
    return { source: src, shouldSetCookie: src !== stored || !stored };
  }
  if (stored) {
    return { source: stored, shouldSetCookie: false };
  }
  const src = classifyReferrer(referer, requestHost);
  return { source: src, shouldSetCookie: src !== "direct" };
}

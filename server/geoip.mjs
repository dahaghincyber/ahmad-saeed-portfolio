import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DATA_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "data");

export const LOCAL = "LOCAL";
export const UNKNOWN = "UNKNOWN";

export const COUNTRY_LABELS = {
  IR: "ایران",
  DE: "آلمان",
  NL: "هلند",
  US: "آمریکا",
  GB: "بریتانیا",
  TR: "ترکیه",
  AE: "امارات",
  FR: "فرانسه",
  CA: "کانادا",
  FI: "فنلاند",
  SE: "سوئد",
  SG: "سنگاپور",
  RU: "روسیه",
  IT: "ایتالیا",
  ES: "اسپانیا",
  AT: "اتریش",
  CH: "سوئیس",
  PL: "لهستان",
  IN: "هند",
  CN: "چین",
  JP: "ژاپن",
  KR: "کره جنوبی",
  AU: "استرالیا",
  BR: "برزیل",
  SA: "عربستان سعودی",
  QA: "قطر",
  KW: "کویت",
  IQ: "عراق",
  EG: "مصر",
  LB: "لبنان",
  JO: "اردن",
  OM: "عمان",
  BH: "بحرین",
  AM: "ارمنستان",
  GE: "گرجستان",
  AZ: "آذربایجان",
  NO: "نروژ",
  DK: "دانمارک",
  BE: "بلژیک",
  IE: "ایرلند",
  PT: "پرتغال",
  GR: "یونان",
  RO: "رومانی",
  UA: "اوکراین",
  LOCAL: "شبکهٔ محلی",
  UNKNOWN: "نامشخص",
};

export const IRAN_PROVINCES = [
  "تهران",
  "اصفهان",
  "خراسان رضوی",
  "فارس",
  "آذربایجان شرقی",
  "خوزستان",
  "مازندران",
  "البرز",
  "قم",
  "گیلان",
  "کرمان",
  "آذربایجان غربی",
  "کرمانشاه",
  "یزد",
  "همدان",
  "مرکزی",
  "قزوین",
  "گلستان",
  "لرستان",
  "هرمزگان",
  "کردستان",
  "سیستان و بلوچستان",
  "اردبیل",
  "زنجان",
  "بوشهر",
  "سمنان",
  "چهارمحال و بختیاری",
  "خراسان شمالی",
  "خراسان جنوبی",
  "کهگیلویه و بویراحمد",
  "ایلام",
];

// Major Iranian ISP blocks -> province hints (ported from arttestbank-web geoip.py)
const PROVINCE_HINTS_RAW = [
  ["5.112.0.0/12", "تهران"],
  ["5.120.0.0/13", "تهران"],
  ["5.232.0.0/13", "تهران"],
  ["2.176.0.0/12", "تهران"],
  ["2.144.0.0/14", "تهران"],
  ["5.125.0.0/16", "تهران"],
  ["37.255.0.0/16", "تهران"],
  ["188.210.0.0/15", "تهران"],
  ["185.141.0.0/16", "تهران"],
  ["94.182.0.0/15", "تهران"],
  ["37.156.0.0/14", "تهران"],
  ["91.98.0.0/15", "تهران"],
  ["217.218.0.0/15", "تهران"],
  ["78.38.0.0/15", "تهران"],
  ["31.7.0.0/16", "تهران"],
  ["5.22.0.0/16", "البرز"],
  ["5.34.0.0/16", "اصفهان"],
  ["87.107.0.0/16", "اصفهان"],
  ["5.52.0.0/16", "خراسان رضوی"],
  ["5.53.0.0/16", "فارس"],
  ["5.57.0.0/16", "خوزستان"],
  ["5.62.0.0/16", "مازندران"],
  ["5.63.0.0/16", "گیلان"],
  ["37.32.0.0/16", "کرمان"],
  ["37.98.0.0/16", "آذربایجان شرقی"],
  ["46.100.0.0/16", "قم"],
  ["62.220.0.0/16", "یزد"],
  ["80.191.0.0/16", "هرمزگان"],
  ["81.12.0.0/16", "کرمانشاه"],
  ["82.99.0.0/16", "گلستان"],
  ["85.185.0.0/16", "آذربایجان غربی"],
  ["86.55.0.0/16", "همدان"],
];

const IR_OVERRIDES = [
  "5.120.0.0/13",
  "5.232.0.0/13",
  "5.125.0.0/16",
  "37.255.0.0/16",
  "188.210.0.0/15",
  "185.141.0.0/16",
  "2.176.0.0/12",
  "5.112.0.0/12",
];

const FOREIGN_OVERRIDES = [
  ["185.220.101.0/24", "DE"],
  ["1.1.1.0/24", "AU"],
];

const PRIVATE_CIDRS = [
  "10.0.0.0/8",
  "172.16.0.0/12",
  "192.168.0.0/16",
  "127.0.0.0/8",
  "169.254.0.0/16",
  "100.64.0.0/10",
];

function ipv4ToInt(ip) {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let result = 0;
  for (let i = 0; i < 4; i += 1) {
    const num = Number(parts[i]);
    if (!Number.isInteger(num) || num < 0 || num > 255 || parts[i] === "") return null;
    result = ((result << 8) | num) >>> 0;
  }
  return result;
}

function cidrToRange(cidr) {
  const [rawIp, rawPrefix] = String(cidr || "").trim().split("/");
  const ipInt = ipv4ToInt(rawIp);
  if (ipInt === null) return null;
  const prefix = rawPrefix === undefined ? 32 : Number(rawPrefix);
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const start = (ipInt & mask) >>> 0;
  const end = (start | (~mask >>> 0)) >>> 0;
  return [start, end];
}

const PRIVATE_RANGES = PRIVATE_CIDRS.map(cidrToRange).filter(Boolean);
const PROVINCE_HINTS = PROVINCE_HINTS_RAW.map(([cidr, province]) => {
  const range = cidrToRange(cidr);
  return range ? { start: range[0], end: range[1], province } : null;
})
  .filter(Boolean)
  .sort((a, b) => a.start - b.start);

let cachedTable = null;
let cachedIranCount = 0;

function readJsonSafe(filename, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA_DIR, filename), "utf8"));
  } catch {
    return fallback;
  }
}

function getTable() {
  if (cachedTable) return cachedTable;
  const entries = [];
  const iranList = readJsonSafe("iran_ipv4_cidrs.json", []);
  if (Array.isArray(iranList)) {
    cachedIranCount = iranList.length;
    for (const cidr of iranList) {
      const range = cidrToRange(cidr);
      if (range) entries.push({ start: range[0], end: range[1], code: "IR" });
    }
  }
  for (const cidr of IR_OVERRIDES) {
    const range = cidrToRange(cidr);
    if (range) entries.push({ start: range[0], end: range[1], code: "IR" });
  }
  for (const [cidr, code] of FOREIGN_OVERRIDES) {
    const range = cidrToRange(cidr);
    if (range) entries.push({ start: range[0], end: range[1], code });
  }
  const world = readJsonSafe("world_ipv4_cidrs.json", {});
  if (world && typeof world === "object") {
    for (const [code, values] of Object.entries(world)) {
      if (!Array.isArray(values)) continue;
      for (const cidr of values) {
        const range = cidrToRange(cidr);
        if (range) entries.push({ start: range[0], end: range[1], code: code.toUpperCase() });
      }
    }
  }
  entries.sort((a, b) => a.start - b.start || (a.end - b.end));
  cachedTable = {
    starts: entries.map((item) => item.start),
    entries,
  };
  return cachedTable;
}

function bisectRight(arr, value) {
  let lo = 0;
  let hi = arr.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (arr[mid] <= value) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function isPrivateV4(value) {
  return PRIVATE_RANGES.some(([start, end]) => value >= start && value <= end);
}

function provinceFor(value) {
  let best = null;
  for (const hint of PROVINCE_HINTS) {
    if (value >= hint.start && value <= hint.end) best = hint.province;
  }
  return best;
}

export function countryLabel(code) {
  const key = String(code || UNKNOWN).trim().toUpperCase();
  return COUNTRY_LABELS[key] || key || COUNTRY_LABELS.UNKNOWN;
}

export function normalizeProvince(raw) {
  if (!raw) return null;
  const clean = String(raw)
    .trim()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک");
  if (!clean) return null;
  if (IRAN_PROVINCES.includes(clean)) return clean;
  // Common English subdivision names from CDN/MaxMind headers
  const lower = clean.toLowerCase();
  const map = {
    tehran: "تهران",
    isfahan: "اصفهان",
    esfahan: "اصفهان",
    "razavi khorasan": "خراسان رضوی",
    fars: "فارس",
    shiraz: "فارس",
    "east azerbaijan": "آذربایجان شرقی",
    khuzestan: "خوزستان",
    mazandaran: "مازندران",
    alborz: "البرز",
    qom: "قم",
    gilan: "گیلان",
    kerman: "کرمان",
    "west azerbaijan": "آذربایجان غربی",
    kermanshah: "کرمانشاه",
    yazd: "یزد",
    hamadan: "همدان",
    hamedan: "همدان",
    markazi: "مرکزی",
    qazvin: "قزوین",
    golestan: "گلستان",
    lorestan: "لرستان",
    hormozgan: "هرمزگان",
    kurdistan: "کردستان",
    "sistan and baluchestan": "سیستان و بلوچستان",
    ardabil: "اردبیل",
    zanjan: "زنجان",
    bushehr: "بوشهر",
    semnan: "سمنان",
    "chaharmahal and bakhtiari": "چهارمحال و بختیاری",
    "north khorasan": "خراسان شمالی",
    "south khorasan": "خراسان جنوبی",
    "kohgiluyeh and boyer-ahmad": "کهگیلویه و بویراحمد",
    ilam: "ایلام",
  };
  return map[lower] || null;
}

export function extractClientIp(request) {
  const headers = request.headers || {};
  const candidates = [
    headers["cf-connecting-ip"],
    headers["ar-real-ip"],
    headers["x-real-ip"],
    typeof headers["x-forwarded-for"] === "string"
      ? headers["x-forwarded-for"].split(",")[0]
      : "",
    request.socket?.remoteAddress,
  ];
  for (const raw of candidates) {
    let value = String(raw || "").trim();
    if (!value) continue;
    if (value.startsWith("::ffff:")) value = value.slice(7);
    if (value.startsWith("[") && value.includes("]")) {
      value = value.slice(1, value.indexOf("]"));
    }
    if (value) return value;
  }
  return "";
}

export function resolveIp(rawIp) {
  let value = String(rawIp || "").trim();
  if (!value) {
    return { countryCode: UNKNOWN, province: null, isIran: false, isLocal: false, source: "unknown" };
  }
  if (value.startsWith("::ffff:")) value = value.slice(7);
  if (value.startsWith("[") && value.includes("]")) {
    value = value.slice(1, value.indexOf("]"));
  }
  if (value === "::1" || value === "localhost") {
    return { countryCode: LOCAL, province: null, isIran: true, isLocal: true, source: "local" };
  }
  const lower = value.toLowerCase();
  if (lower.includes(":")) {
    if (lower.startsWith("fc") || lower.startsWith("fd") || lower.startsWith("fe80")) {
      return { countryCode: LOCAL, province: null, isIran: true, isLocal: true, source: "local" };
    }
    return { countryCode: UNKNOWN, province: null, isIran: false, isLocal: false, source: "unknown" };
  }
  const ipInt = ipv4ToInt(value);
  if (ipInt === null) {
    return { countryCode: UNKNOWN, province: null, isIran: false, isLocal: false, source: "unknown" };
  }
  if (isPrivateV4(ipInt)) {
    return { countryCode: LOCAL, province: null, isIran: true, isLocal: true, source: "local" };
  }
  const { starts, entries } = getTable();
  const idx = bisectRight(starts, ipInt) - 1;
  // Walk backwards briefly in case of nested/overlapping overrides
  for (let i = idx; i >= 0 && i >= idx - 4; i -= 1) {
    const item = entries[i];
    if (ipInt <= item.end) {
      if (item.code === "IR") {
        return {
          countryCode: "IR",
          province: provinceFor(ipInt),
          isIran: true,
          isLocal: false,
          source: "dataset",
        };
      }
      return {
        countryCode: item.code,
        province: null,
        isIran: false,
        isLocal: false,
        source: "dataset",
      };
    }
  }
  return { countryCode: UNKNOWN, province: null, isIran: false, isLocal: false, source: "unknown" };
}

const HEADER_COUNTRY_KEYS = ["cf-ipcountry", "x-arvan-country", "x-geo-country", "x-country-code"];
const HEADER_REGION_KEYS = ["x-geo-region", "x-geo-province", "cf-region"];

export function resolveRequestGeo(request, rawIp = null) {
  const ip = rawIp || extractClientIp(request);
  const base = resolveIp(ip);
  if (base.isLocal) return base;
  const headers = request.headers || {};
  for (const key of HEADER_COUNTRY_KEYS) {
    const val = String(headers[key] || "").trim().toUpperCase();
    if (val && val !== "XX" && val !== "T1" && /^[A-Z]{2}$/.test(val)) {
      let province = null;
      for (const rKey of HEADER_REGION_KEYS) {
        const reg = normalizeProvince(headers[rKey]);
        if (reg) {
          province = reg;
          break;
        }
      }
      if (!province && val === "IR" && base.province) province = base.province;
      return {
        countryCode: val,
        province,
        isIran: val === "IR",
        isLocal: false,
        source: "header",
      };
    }
  }
  return base;
}

export function iranCidrCount() {
  getTable();
  return cachedIranCount;
}

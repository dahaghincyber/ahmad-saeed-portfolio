// Zero-dependency User-Agent parser ported from arttestbank-web app/services/ua_parser.py

export const DEVICE_LABELS = {
  desktop: "کامپیوتر / لپ‌تاپ",
  mobile: "گوشی موبایل",
  tablet: "تبلت",
  smart_tv: "تلویزیون هوشمند",
  other: "سایر دستگاه‌ها",
  bot: "ربات",
  unknown: "نامشخص",
};

export const BROWSER_LABELS = {
  Chrome: "Chrome",
  Safari: "Safari",
  Firefox: "Firefox",
  Edge: "Edge",
  "Samsung Internet": "Samsung Internet",
  Opera: "Opera",
  MiuiBrowser: "مرورگر شیائومی",
  UCBrowser: "مرورگر UC",
  "Telegram WebView": "تلگرام (مرورگر داخلی)",
  "Instagram WebView": "اینستاگرام (مرورگر داخلی)",
  "Bale WebView": "بله (مرورگر داخلی)",
  "Eitaa WebView": "ایتا (مرورگر داخلی)",
  Googlebot: "Googlebot",
  Bingbot: "Bingbot",
  YandexBot: "YandexBot",
  DuckDuckBot: "DuckDuckBot",
  Applebot: "Applebot",
  AhrefsBot: "AhrefsBot",
  SemrushBot: "SemrushBot",
  Baiduspider: "Baiduspider",
  Amazonbot: "Amazonbot",
  "Meta-ExternalAgent": "Meta-ExternalAgent",
  FacebookBot: "FacebookBot",
  DataForSeo: "DataForSeo",
  MJ12bot: "MJ12bot",
  BLEXBot: "BLEXBot",
  Seekport: "Seekport",
  Barkrowler: "Barkrowler",
  DotBot: "DotBot",
  Sogou: "Sogou",
  SeznamBot: "SeznamBot",
  Qwantify: "Qwantify",
  Rogerbot: "Rogerbot",
  "ربات/اسکنر زیرساخت": "ربات/اسکنر زیرساخت",
  "اسکنر امنیتی": "اسکنر امنیتی",
  "کتابخانه HTTP": "کتابخانه HTTP",
  "AI Crawler": "خزندهٔ هوش مصنوعی",
  "ربات پیام‌رسان": "ربات پیام‌رسان",
  "اسکریپت خودکار": "اسکریپت خودکار",
  "خزندهٔ عمومی": "خزندهٔ عمومی",
  سایر: "سایر",
};

const BOT_PATTERNS = [
  ["Googlebot", /Googlebot/i],
  ["Bingbot", /bingbot/i],
  ["YandexBot", /YandexBot/i],
  ["DuckDuckBot", /DuckDuckBot/i],
  ["Applebot", /Applebot/i],
  ["AhrefsBot", /AhrefsBot/i],
  ["SemrushBot", /SemrushBot/i],
  ["Baiduspider", /Baiduspider|PetalBot|Sogou|SeznamBot|Qwantify|Rogerbot/i],
  [
    "ربات/اسکنر زیرساخت",
    /kube-probe|Uptime|HealthChecker|StatusCake|Pingdom|Prometheus|BlackboxExporter|ELB-HealthChecker/i,
  ],
  [
    "اسکنر امنیتی",
    /ZGrab|Censys|Shodan|Nmap|Nuclei|Nikto|Masscan/i,
  ],
  [
    "ربات پیام‌رسان",
    /TelegramBot|WhatsApp|Discordbot|Twitterbot|facebookexternalhit|FacebookBot|LinkedInBot|Slackbot/i,
  ],
  [
    "AI Crawler",
    /GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-Web|PerplexityBot|Anthropic|Google-Extended|Bytespider|CCBot|Amazonbot|Meta-ExternalAgent/i,
  ],
  [
    "ربات/اسکنر سئو",
    /AhrefsBot|SemrushBot|DataForSeo|MJ12bot|BLEXBot|Seekport|Barkrowler|DotBot|Majestic|Linkfluence/i,
  ],
  [
    "کتابخانه HTTP",
    /python|go-http|java\/|ruby|php\/|libwww|okhttp|scrapy|httpx|aiohttp|axios|node-fetch|Undici|curl|wget/i,
  ],
  [
    "اسکریپت خودکار",
    /HeadlessChrome|Playwright|Puppeteer|Selenium|PhantomJS/i,
  ],
  ["خزندهٔ عمومی", /bot|crawler|spider|scraper|slurp/i],
];

function cleanVersion(val) {
  return String(val || "").replace(/_/g, ".").replace(/^\.+|\.+$/g, "") || null;
}

function osDetails(ua) {
  let m = ua.match(/(?:CPU (?:iPhone )?OS|iPhone OS) ([\d_]+)/);
  if (m || ua.includes("iPhone") || ua.includes("iPad")) {
    return ["iOS", m ? cleanVersion(m[1]) : null];
  }
  m = ua.match(/Android\s+([\d.]+)/);
  if (m) return ["Android", cleanVersion(m[1])];
  m = ua.match(/Windows NT\s+([\d.]+)/);
  if (m) {
    const mapped = { "10.0": "10/11", "6.3": "8.1", "6.2": "8", "6.1": "7" }[m[1]] || m[1];
    return ["Windows", mapped];
  }
  m = ua.match(/Mac OS X\s+([\d_]+)/);
  if (m) return ["macOS", cleanVersion(m[1])];
  m = ua.match(/CrOS \S+\s+([\d.]+)/);
  if (m) return ["ChromeOS", cleanVersion(m[1])];
  if (ua.includes("Linux")) return ["Linux", null];
  return [null, null];
}

function botDetails(ua) {
  for (const [label, pattern] of BOT_PATTERNS) {
    if (pattern.test(ua)) {
      const ver = ua.match(/\/([\d.]+)/);
      return [label, ver ? ver[1] : null];
    }
  }
  return [null, null];
}

function browserDetails(ua) {
  const webviews = [
    ["Telegram WebView", /Telegram(?:-Android|-iOS)?\//i],
    ["Instagram WebView", /Instagram/i],
    ["Bale WebView", /\bBale\b/i],
    ["Eitaa WebView", /\bEitaa\b/i],
  ];
  for (const [name, pattern] of webviews) {
    if (pattern.test(ua)) {
      const ver = ua.match(/\/([\d.]+)/);
      return [name, ver ? ver[1] : null];
    }
  }
  const patterns = [
    ["Edge", /(?:EdgA|EdgiOS|Edg)\/([\d.]+)/],
    ["Opera", /(?:OPR|Opera)\/([\d.]+)/],
    ["Samsung Internet", /SamsungBrowser\/([\d.]+)/],
    ["MiuiBrowser", /MiuiBrowser\/([\d.]+)/],
    ["UCBrowser", /UCBrowser\/([\d.]+)/],
    ["Firefox", /(?:Firefox|FxiOS)\/([\d.]+)/],
    ["Chrome", /(?:Chrome|CriOS)\/([\d.]+)/],
    ["Safari", /Version\/([\d.]+)[^)]*Safari\//],
  ];
  for (const [name, pattern] of patterns) {
    const m = ua.match(pattern);
    if (m) return [name, m[1]];
  }
  return [null, null];
}

function detectDeviceType(ua, osName, lower, botLabel) {
  if (botLabel) return "bot";
  if (
    /tizen|web0s|webos|smart[- ]?tv|android tv|appletv|crkey|hbbtv|bravia|roku|googletv|firetv|aft[bmst]/.test(
      lower,
    )
  ) {
    return "smart_tv";
  }
  if (ua.includes("iPad") || ua.includes("Tablet") || (ua.includes("Android") && !ua.includes("Mobile"))) {
    return "tablet";
  }
  if (ua.includes("iPhone") || ua.includes("Mobile") || ua.includes("iPod")) {
    return "mobile";
  }
  if (["Windows", "macOS", "Linux", "ChromeOS", "Android"].includes(osName)) {
    return "desktop";
  }
  return "other";
}

export function parseUserAgent(rawUa) {
  const raw = String(rawUa || "").trim();
  if (!raw) {
    return {
      deviceType: "bot",
      deviceLabel: DEVICE_LABELS.bot,
      osName: null,
      osVersion: null,
      browserName: "اسکریپت خودکار",
      browserVersion: null,
      isBot: true,
    };
  }
  const [botLabel, botVersion] = botDetails(raw);
  const [osName, osVersion] = osDetails(raw);
  const [browserName, browserVersion] = botLabel ? [botLabel, botVersion] : browserDetails(raw);
  const deviceType = detectDeviceType(raw, osName, raw.toLowerCase(), botLabel);
  return {
    deviceType,
    deviceLabel: DEVICE_LABELS[deviceType] || DEVICE_LABELS.other,
    osName,
    osVersion,
    browserName: browserName || "سایر",
    browserVersion,
    isBot: deviceType === "bot",
  };
}

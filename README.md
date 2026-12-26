<div dir="rtl">

# پورتفولیو دوزبانه — احمد سعید (Ahmad Saeed)

**فارسی (اصلی)** · [English](#english) · [تاریخچهٔ نسخه‌ها](CHANGELOG.md)

یک وب‌سایت پورتفولیو مینیمال و آمادهٔ استقرار برای **Ahmad Saeed / أحمد سعيد** (تهیه‌کننده اجرایی و طراح فرمت‌های تلویزیونی)، ساخته‌شده با **Next.js 15 (App Router)**، **TypeScript**، **Tailwind CSS**، **GSAP**، **Lenis** و یک **سرور سبک و بدون وابستگی با Node.js** برای پنل مدیریت، گالری زنده و آمار بازدیدها.

### ویژگی‌های اصلی
- تغییر آنی زبان **انگلیسی / عربی** (به‌همراه پیش‌نمایش موقت **فارسی** با کنترل `ENABLE_PERSIAN_PREVIEW`) و چیدمان کامل `LTR ↔ RTL` + حالت **روشن / تیره**.
- صفحهٔ اصلی تعاملی با چرخش عمودی و افقی (`Vertical / Horizontal`)، افکت پارالاکس، کراس‌هر مرکزی، پریلودر، صفحات جزئیات پروژه، مینی‌مپ شناور و لایت‌باکس.
- صفحهٔ **فیلموگرافی** با فیلتر دسته‌بندی و اوورلی‌های **درباره** و **تماس**.
- **پنل مدیریت و CMS سه‌زبانه (`/admin/`)** بدون نمایش هیچ لینکی در سایت عمومی و همراه با `noindex, nofollow` (بدون نیاز به دیپلوی مجدد برای تغییرات محتوا):
  - **مدیریت گالری پروژه‌ها:** آپلود عکس‌های جدید، انتخاب کاور، کپشن‌های سه‌زبانه (`FA / EN / AR`)، مرتب‌سازی با **Drag & Drop** و **پیش‌نمایش زندهٔ صفحهٔ پروژه**.
  - **مدیریت پروژه‌ها و چیدمان صفحهٔ اصلی (`Projects CMS`):** ویرایش همهٔ فیلدهای پروژه‌ها در سه زبان، لینک تریلر زنده (`MP4 / WebM / YouTube / Vimeo / Aparat`)، **تیک `نمایش در صفحه اصلی` و مرتب‌سازی `↑`/`↓`** (امکان نمایش کمتر یا بیشتر از ۱۰ پروژه با محافظ حداقل ۱ پروژه)، و **افزودن پروژهٔ جدید** بدون نیاز به دیپلوی مجدد (همراه با `/projects/<slug>/` پویا و تبدیل تک‌کلیکی از فیلموگرافی).
  - **مدیریت فیلموگرافی (`Filmography CMS`):** افزودن، ویرایش، مرتب‌سازی، حذف و تبدیل تک‌کلیکی آثار به صفحهٔ پروژه.
  - **درباره، تماس و تنظیمات سایت و سئو (`Site, About & SEO CMS`):** آپلود **تصویر پرترهٔ تطبیقی** برای صفحهٔ درباره، آپلود **بنر اشتراک‌گذاری تلگرام/واتساپ (`1200×630` JPG/PNG)** با پیش‌نمایش زنده، توکن‌های تأیید **Google Search Console** و **Bing Webmaster**، نقشهٔ سایت پویای `/sitemap.xml`، تغییر آنی نام برند فارسی («احمد شفیعی» ↔ «احمد سعید»)، کلید نمایش زبان فارسی و بکاپ/بازیابی JSON.
  - **آمار و تحلیل بازدیدها:** بازه‌های **۲۴ ساعت / ۷ / ۳۰ / ۹۰ روز اخیر**، **تفکیک ربات‌ها و ترافیک ادمین**، نمودار زمانی، مرورگرها، منابع ترافیک (شامل هوش مصنوعی) و **نقشهٔ جغرافیایی آفلاین** (کشورهای جهان + ۳۱ استان ایران).
- **حریم خصوصی:** آی‌پی خام بازدیدکنندگان هرگز ذخیره نمی‌شود (فقط هش روزانه با HMAC) و تشخیص کشور/استان کاملاً آفلاین انجام می‌شود.

---

## ۱. پشتهٔ فنی (Stack)

| لایه | فناوری |
| --- | --- |
| فرانت‌اند | Next.js 15 (App Router, `output: "export"`) + React 19 |
| زبان | TypeScript (strict) |
| استایل | Tailwind CSS 3.4 + ویژگی‌های منطقی (`ms-`, `me-`, `start-`, `end-`) |
| انیمیشن و اسکرول | GSAP + Lenis |
| فونت‌ها | Inter، JetBrains Mono، IBM Plex Sans Arabic، Vazirmatn (محلی / آفلاین با `next/font/local` در `src/app/fonts/`) |
| سرور و API | Node.js بدون وابستگی خارجی (`server/index.mjs`) |
| GeoIP و نقشه‌ها | آفلاین (`server/data/iran_ipv4_cidrs.json`، `world_ipv4_cidrs.json`، `src/data/geoMaps.json`) |

---

## ۲. توسعهٔ محلی و بیلد

```bash
npm install
npm run dev
```

سپس آدرس `http://localhost:3000` را باز کنید.

### بیلد و اجرای نسخهٔ نهایی

```bash
npm run build
npm start
```

- سایت اصلی: `http://localhost:3456`
- پنل مدیریت: `http://localhost:3456/admin/`

### اجرای آفلاین تک‌کلیک (ویندوز)

روی فایل **`start-offline.bat`** دابل‌کلیک کنید:
- در صورت نبود `node_modules` وابستگی‌ها را نصب می‌کند.
- در صورت نبود `out/index.html` سایت را بیلد می‌کند.
- سرور Node (`server/index.mjs`) را روی `http://localhost:3456` بالا می‌آورد و مرورگر را باز می‌کند.

---

## ۳. دیپلوی روی پاستاکلود (Docker — پلن Basic 256 MiB)

`Dockerfile` دومرحله‌ای پروژه ابتدا خروجی `out/` را با `node:20-alpine` می‌سازد و سپس با یک سرور سبک Node.js روی پورت **`80`** سرو می‌کند (مصرف حافظه بسیار پایین و سازگار با پلن 256 MiB).

### تنظیمات پیشنهادی در PastaCloud
| تنظیم | مقدار |
| --- | --- |
| نوع دیپلوی | **Dockerfile** |
| پورت کانتینر | `80` |
| مسیر Health Check | `/health` (پاسخ `200 OK`) |
| Volume دائمی | `/data` (برای حفظ آمار، تنظیمات گالری و عکس‌های آپلودی بین دیپلوی‌ها) |
| متغیر محیطی پیشنهادی | `ADMIN_PASSWORD` (رمز ورود به پنل `/admin/`) |
| متغیر اختیاری | `SESSION_SECRET` (کلید امضای سشن؛ در صورت نبود، خودکار ساخته و در `/data/config.json` ذخیره می‌شود) |

> اگر متغیر `ADMIN_PASSWORD` تعریف نشود، در اولین ورود به `/admin/` صفحهٔ تنظیم رمز امن (با هش `scrypt`) نمایش داده می‌شود.

### تست محلی با Docker

```bash
docker build -t ahmad-saeed-portfolio .
docker run --rm -p 8080:80 \
  -e ADMIN_PASSWORD="change-me-strong-password" \
  -v $(pwd)/data:/data \
  ahmad-saeed-portfolio
```

سپس `http://localhost:8080` و `http://localhost:8080/admin/` را باز کنید.

---

## ۴. ویرایش محتوا و تصاویر

| محتوا | فایل |
| --- | --- |
| نام، نقش، متون رابط کاربری (EN/AR) | `src/data/site.ts` |
| ترجمه‌های پیش‌نمایش فارسی | `src/data/fa.ts` |
| ده پروژهٔ اصلی (EN/AR) | `src/data/projects.ts` |
| جدول فیلموگرافی | `src/data/filmography.ts` |
| تصاویر پیش‌فرض هر پروژه | `public/images/projects/<slug>/` |
| کارت اشتراک شبکه‌های اجتماعی | `public/og.png` (`1200×630`) |
| توکن‌ها و قواعد طراحی | `DESIGN_SYSTEM.md` و `src/app/globals.css` |

- عکس‌های واقعی را می‌توانید **مستقیماً از طریق پنل `/admin/`** آپلود و مرتب کنید، یا به‌صورت دستی با نام‌های `cover.jpg` و `still-01.jpg` … `still-05.jpg` (یا `.png` / `.webp` / `.avif`) در پوشهٔ `public/images/projects/<slug>/` قرار دهید.
- ایمیل پیش‌فرض تماس (`inquiries@ahmadsaeed.tv`) را از `src/data/site.ts` تغییر دهید.
- وضعیت نمایش زبان فارسی با پرچم `ENABLE_PERSIAN_PREVIEW` در `src/data/site.ts` کنترل می‌شود.

---

## ۵. حریم خصوصی و بهداشت مخزن

- فایل‌های خصوصی (`*.pptx`، `*.xlsx`، `*.xls`، `*.docx`، `*.doc`، `source-docs/`، `کتی دال/`)، آرشیوهای دیپلوی (`*-deploy.zip` / `*.zip` در داکر) و داده‌های اجرایی (`/data/`) در `.gitignore` و `.dockerignore` قرار دارند و **هرگز** وارد گیت یا ایمیج داکر نمی‌شوند.
- متادیتای استاتیک، `sitemap.xml`، `robots.txt` و `og.png` فقط به انگلیسی/عربی نگه داشته شده‌اند.
- مسیر `/admin/` در `robots.txt` مسدود است و با هدر `X-Robots-Tag: noindex, nofollow` سرو می‌شود.

---

## ۶. ساختار پروژه

```text
src/
  app/                  # مسیرها: /، /filmography، /projects/[slug]، /admin
  app/fonts/            # فونت‌های محلی آفلاین (.woff2) برای بیلد بدون اینترنت
  components/           # هدر، پریلودر، فیلم‌استریپ، جزئیات پروژه، اوورلی‌ها، تله‌متری
  components/admin/     # پنل مدیریت (آمار و نقشه + مدیریت گالری و پیش‌نمایش زنده)
  context/              # زبان (EN/AR/FA و جهت)، تم و حالت نمایش
  data/                 # متون، پروژه‌ها، فیلموگرافی و geoMaps.json
  lib/                  # ابزارها، مدیریت مدیا و همگام‌سازی گالری زنده
server/
  index.mjs             # سرور HTTP، احراز هویت، APIها، تله‌متری و سرو فایل‌های استاتیک
  store.mjs             # ذخیره‌سازی NDJSON، سشن HMAC و تجمیع آمار
  content.mjs           # CMS سه‌زبانه بدون نیاز به دیپلوی مجدد (content.json + بکاپ/بازیابی)
  gallery.mjs           # مدیریت ترتیب تصاویر، کپشن‌های سه‌زبانه و آپلود امن
  geoip.mjs             # تشخیص آفلاین کشور و استان‌های ایران
  ua-parser.mjs         # تشخیص مرورگر، سیستم‌عامل، دستگاه و ربات‌ها
  attribution.mjs       # تشخیص منابع ترافیک (جستجو، هوش مصنوعی، اجتماعی، مستقیم)
  data/                 # جداول IP ایران/جهان و متادیتای پروژه‌ها
public/
  og.png                # کارت اشتراک‌گذاری ۱۲۰۰×۶۳۰
  images/projects/      # تصاویر پیش‌فرض هر پروژه
scripts/
  generate-artwork.mjs  # بازتولید SVGهای پیش‌فرض
  serve-offline.mjs     # راه‌انداز سرور محلی (سازگار با start-offline.bat)
Dockerfile              # بیلد دومرحله‌ای Node 20 برای پاستاکلود (پورت پویا + Volume /data)
start-offline.bat       # اجرای تک‌کلیک روی ویندوز
DESIGN_SYSTEM.md
CHANGELOG.md
```

</div>

---

<a id="english"></a>

# Ahmad Saeed — Bilingual Portfolio

[فارسی (اصلی)](#پورتفولیو-دوزبانه--احمد-سعید-ahmad-saeed) · **English** · [Changelog](CHANGELOG.md#english)

A production-ready portfolio for **Ahmad Saeed (أحمد سعيد)**, executive producer and format creator. Built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **GSAP**, **Lenis**, and a lightweight **zero-dependency Node.js server** for the admin panel, live project gallery, and privacy-first analytics.

### Key Features
- Instant **English / Arabic** switching (plus optional **Persian** preview via `ENABLE_PERSIAN_PREVIEW`) with full `LTR ↔ RTL` layout and **light / dark** theme support.
- Interactive home filmstrip (`Vertical / Horizontal`), parallax motion, center pixel crosshair, preloader, case studies, floating minimap, and fullscreen lightbox.
- Filterable **Filmography** table and frosted **About / Contact** overlays.
- **Zero-Redeploy Trilingual Admin CMS (`/admin/`):** unlinked (`noindex, nofollow`) panel with **Gallery Manager** (trilingual captions + drag-and-drop + live preview), **Projects & Trailer CMS** (`fa/en/ar` + live video/embed trailers), **Filmography CMS**, **Site & About CMS** (live `enablePersian` toggle, Persian brand switch, JSON backup/restore via `/data/content.json`), and **Privacy-First Analytics** with offline World + 31 Iran province SVG maps.
- **Privacy:** raw visitor IPs are never persisted (only daily HMAC hashes); GeoIP resolution is completely offline.

---

## 1. Stack

| Layer | Choice |
| --- | --- |
| Frontend | Next.js 15 (App Router, `output: "export"`) + React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 3.4 + logical properties (`ms-`, `me-`, `start-`, `end-`) |
| Motion | GSAP + Lenis |
| Fonts | Inter, JetBrains Mono, IBM Plex Sans Arabic, Vazirmatn (self-hosted offline `.woff2` via `next/font/local` in `src/app/fonts/`) |
| Server & API | Zero-dependency Node.js (`server/index.mjs`) |
| GeoIP & Maps | Offline (`server/data/iran_ipv4_cidrs.json`, `world_ipv4_cidrs.json`, `src/data/geoMaps.json`) |

---

## 2. Local Development & Preview

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production Build & Local Server

```bash
npm run build
npm start
```

- Site: `http://localhost:3456`
- Admin panel: `http://localhost:3456/admin/`

On Windows, you can also double-click **`start-offline.bat`** (auto-installs dependencies if missing, builds `out/` if missing, starts `server/index.mjs`, and opens the browser).

---

## 3. PastaCloud Deployment (Docker — Basic 256 MiB)

The two-stage `Dockerfile` builds `out/` with `node:20-alpine` and serves everything (static bundle, `/uploads/*`, `/api/*`, and `/admin/`) on port **`80`** using only Node built-ins.

| Setting | Value |
| --- | --- |
| Runtime | **Dockerfile** |
| Container Port | `80` |
| Health Probe | `GET /health` (`200 OK`) |
| Persistent Volume | `/data` (persists analytics logs, gallery config, and uploaded images) |
| Recommended Env | `ADMIN_PASSWORD` (admin panel password) |
| Optional Env | `SESSION_SECRET` (auto-generated and stored in `/data/config.json` if omitted) |

If `ADMIN_PASSWORD` is omitted, visiting `/admin/` displays a first-run password setup screen (hashed with `scrypt`).

```bash
docker build -t ahmad-saeed-portfolio .
docker run --rm -p 8080:80 \
  -e ADMIN_PASSWORD="change-me-strong-password" \
  -v $(pwd)/data:/data \
  ahmad-saeed-portfolio
```

---

## 4. Content & Media

| Content | File |
| --- | --- |
| Name, role, UI copy (EN/AR) | `src/data/site.ts` |
| Persian preview copy | `src/data/fa.ts` |
| Flagship projects (EN/AR) | `src/data/projects.ts` |
| Filmography table | `src/data/filmography.ts` |
| Default project stills | `public/images/projects/<slug>/` |
| Social share card | `public/og.png` (`1200×630`) |
| Design system | `DESIGN_SYSTEM.md` & `src/app/globals.css` |

You can upload and reorder project images directly in `/admin/`, or drop static files into `public/images/projects/<slug>/` as `cover.jpg` and `still-01.jpg` … `still-05.jpg`.

---

## 5. Privacy & Repository Hygiene

- Private documents (`*.pptx`, `*.xlsx`, `*.xls`, `*.docx`, `*.doc`, `source-docs/`, `کتی دال/`), deploy archives (`*-deploy.zip` / `*.zip` in Docker), and runtime data (`/data/`) are excluded in `.gitignore` and `.dockerignore`.
- Static metadata, `sitemap.xml`, `robots.txt`, and `og.png` remain English/Arabic only.
- `/admin/` is disallowed in `robots.txt` and tagged `X-Robots-Tag: noindex, nofollow`.

---

## 6. V7.0.0 Highlights

- **Localized static routes:** `/en/`, `/ar/`, `/fa/` for Home, Filmography and every Project, with server-injected language-correct `<html lang dir>`, localized title/description/OG tags, self-referencing canonical, `hreflang` alternates (including `x-default`), and localized JSON-LD. Root `/` serves English with canonical `/en/`; legacy `/filmography/` and `/projects/<slug>/` redirect to `/en/...`.
- **Dynamic localized sitemap:** `/sitemap.xml` includes all published localized URLs with `xhtml:link` alternates, excludes hidden projects and `/admin/`, and honors the admin Persian-indexing toggle (`X-Robots-Tag: noindex, follow` on `/fa/*` when disabled).
- **Accurate analytics:** JS visit beacon on initial load + SPA transitions (`verified_js: true`), deduplicated per session/pageview; raw server HTML hits and expanded bot/scanner/probe/HTTP-library user agents are classified under bots/scanners and excluded by default. Admin includes confirmed «پاکسازی آمار قدیمی/تست».
- **CMS controls:** hide/draft projects without deleting (public 404, admin still editable/previewable), empty default still captions, explicit empty Persian values preserved, and a live `/data` persistence status check (`/api/admin/storage-status`).
- **Redesigned `/admin/`:** tonal sidebar workspace, contextual save bar, unified projects + gallery master-detail with three sub-tabs, filmography table with slide-over drawer, grouped site/SEO cards with live previews.
- **Motion/theme:** straight preloader alignment, progress-synchronized Vertical ↔ Horizontal morph with mobile clip-path title wipe, and OS-aware light-first theme with Sun/Moon toggle.

### New admin endpoints
- `POST /api/admin/analytics/clear` (confirmed reset of analytics events)
- `GET /api/admin/storage-status` (writable `/data` check, file count, last save time)

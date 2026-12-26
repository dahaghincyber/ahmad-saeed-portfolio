<div dir="rtl">

# تاریخچهٔ نسخه‌ها (Changelog)

**فارسی (اصلی)** · [English](#english)

تمامی تغییرات مهم پروژهٔ **Ahmad Saeed / أحمد سعيد** به ترتیب نسخه‌ها در این فایل ثبت شده است.

---

## [v7.0.0] — ۲۰۲۶-۱۲-۲۶
**موتور حرکتی، مسیرهای چندزبانه سئو، آمار تأییدشده انسانی، CMS پیشرفته و بازطراحی کامل پنل مدیریت**

### تغییرات
- **حرکت و پرلودر:** تراز دقیق عمودی کارت‌ها در مرحله ۴ پرلودر (`rotate: 0`) پیش از باز شدن به ابعاد نهایی؛ مورف همگام عمودی ↔ افقی با محوریت کارت فعال در مرکز و حذف کامل تأخیر CSS؛ مخفی‌شدن عنوان‌های ستون کناری در ۲۲٪ ابتدایی مورف و انیمیشن هم‌زمان چرخ افقی با همان مقدار progress؛ وایپ دقیق عنوان روی موبایل با `clip-path: inset()` قفل‌شده به لبه واقعی اسلایدها و پنهان‌شدن کامل کراس‌هر در حالت افقی موبایل.
- **تم:** راه‌اندازی روشن‌محور با احترام به انتخاب ذخیره‌شده و تشخیص خودکار ترجیح سیستم‌عامل بدون پرش؛ دکمه آیکونی خورشید/ماه ۳۲×۳۲ هم‌اندازه آیکون کره زمین با برچسب‌های دسترس‌پذیر سه‌زبانه.
- **مسیرهای URL و سئو:** تولید مسیرهای استاتیک `/en/`، `/ar/`، `/fa/` برای خانه، فیلموگرافی و پروژه‌ها؛ ریدایرکت ۳۰۱ مسیرهای قدیمی به `/en/...`؛ canonical و `hreflang` کامل خودارجاع؛ عنوان/توضیح/OG/JSON-LD محلی و `<html lang dir>` درست از داده زنده `/data/content.json`؛ `sitemap.xml` پویا با همه آدرس‌های منتشرشده محلی و `xhtml:link`؛ کلید مدیریتی «اجازه ایندکس زبان فارسی در گوگل (Index /fa/)» با `X-Robots-Tag: noindex, follow` و حذف از نقشه سایت.
- **آمار:** ارسال beacon تأییدشده JS در بارگذاری اولیه و همه ناوبری‌های SPA با توکن صفحه‌نمایش؛ عدم شمارش بازدیدهای خام HTML به‌عنوان انسان تأییدشده؛ گسترش فیلتر ربات‌ها/اسکنرها/پروب‌ها/کتابخانه‌های HTTP؛ دسته‌بندی «ربات‌ها و اسکنرها (بدون اجرای JS)»؛ دکمه پاکسازی آمار قدیمی/تستی.
- **CMS:** فیلد `hidden` برای پروژه‌ها با حذف خودکار از خانه، فیلموگرافی، سئو، API عمومی و نقشه سایت و پاسخ ۴۰۴ عمومی؛ کپشن‌های پیش‌فرض تصاویر خالی؛ حفظ دقیق رشته‌های خالی سه‌زبانه و رفع بازگشت متن فارسی پاک‌شده.
- **پنل `/admin/`:** بازطراحی کامل با سایدبار ۲۲۰ پیکسلی، سه لایه سطح رنگی، نوار ذخیره چسبان، ورک‌اسپیس یکپارچه پروژه‌ها و گالری با سه زیرتب، جدول فیلموگرافی + کشوی ویرایش، کارت‌های گروه‌بندی‌شده سایت/سئو و نشانگر زنده وضعیت ذخیره‌سازی `/data`.

---

## [v6.2.0] — ۲۰۲۶-۱۲-۲۲
**جایگزینی کامل متون تأییدشدهٔ سه‌زبانه (انگلیسی/عربی/فارسی)، همگام‌سازی پیش‌فرض‌های CMS و پاک‌سازی نهایی فیلموگرافی**

### تغییرات
- **بازنویسی و تأیید محتوای سایت و صفحهٔ درباره (`src/data/site.ts`, `src/data/fa.ts`):**
  - جایگزینی بیوگرافی ۲پاراگرافی، بیانیهٔ فلسفی، ۴ شاخص کلیدی (`+10` سال، `200+` ساعت پخش، `800K+` میانگین بازدید دیجیتال، `5` انتخاب جشنواره بین‌المللی) و ۵ جشنوارهٔ بین‌المللی تأییدشده با هویت دقیق `Ahmad Saeed / أحمد سعيد / احمد شفیعی`.
- **۱۰ پروژهٔ شاخص با متون بومی سه‌زبانه (`src/data/projects.ts`, `server/data/projects-meta.json`):**
  - جایگزینی کامل خلاصه‌ها، تگ‌لاین‌ها، توضیحات، ساختار/رویکرد، مدت‌زمان، تعداد قسمت‌ها، سال‌ها، آمار کلیدی، جشنواره‌ها و کپشن تصاویر برای هر ۱۰ اثر (`الدرع`، `ضیافت`، `آقای قاضی`، `خانه ما`، `بریم بسازیم`، `بدسفر`، `کارساز و کارویا`، `عروس سیل`، `ماهر`، `پرواز بی‌بازگشت`).
- **فیلموگرافی ۱۸ اثری تأییدشده (`src/data/filmography.ts`):**
  - بازنویسی کامل با ۱۸ اثر واقعی و غیرسیاسی از رزومهٔ رسمی تهیه‌کننده و لینک‌دهی دقیق به صفحات پروژه (`projectSlug`).
- **نمایش مستقیم متون بومی فارسی و همگام‌سازی سرور (`ProjectDetail.tsx`, `FilmographyPage.tsx`, `AdminGallery.tsx`, `server/gallery.mjs`, `server/content.mjs`):**
  - اطمینان از رندر مستقیم مقادیر بومی `.fa` در رابط عمومی و پیش‌نمایش گالری پنل مدیریت، حفظ خودکار مقادیر `.fa` و `.ar` در `server/gallery.mjs`، و بهبود تایپوگرافی RTL فهرست جشنواره‌ها در صفحهٔ پروژه.
  - حفظ کامل هدرهای استاتیک HTML، `sitemap.xml`، `robots.txt` و `og.png` در قالب بین‌المللی EN/AR بدون هیچ نام سازمانی یا اطلاعات تماس شخصی.

---

## [v6.1.0] — ۲۰۲۶-۱۲-۲۲
**آمادگی ایندکس گوگل/بینگ، بنر پیش‌نمایش شبکه‌های اجتماعی، پرترهٔ تطبیقی درباره و انتخاب انعطاف‌پذیر پروژه‌های صفحهٔ اصلی**

### ویژگی‌ها و بهبودها
- **تزریق سمت سرور متاتگ‌های سئو و پیش‌نمایش پیام‌رسان‌ها (`server/seo.mjs`, `server/media-utils.mjs`):**
  - تزریق پویای `google-site-verification`، `msvalidate.01`، تگ‌های کامل Open Graph / Twitter Card با آدرس مطلق HTTPS و `?v=<updatedAt>`، و داده‌های ساختاریافتهٔ Schema.org JSON-LD (`WebSite` + `Person` صرفاً با هویت بین‌المللی) در HTML خام پیش از ارسال به ربات‌ها (`TelegramBot`, `WhatsApp`, `Twitterbot`, `LinkedInBot`, `Bale`, `Eitaa`, `Googlebot`).
  - آپلود بنر اختصاصی اشتراک‌گذاری (`JPG/PNG` فقط — رد `SVG` برای سازگاری ۱۰۰٪ پیام‌رسان‌ها) در `/data/uploads/site/og-banner.<ext>` همراه با پیش‌نمایش زندهٔ کارت تلگرام و راهنمای فارسی تأیید گوگل و بینگ در `/admin/`.
  - تولید پویای `/sitemap.xml` توسط سرور شامل `/`، `/filmography/` و همهٔ پروژه‌های فعال (از جمله پروژه‌های ساخته‌شده از پنل ادمین) با `<lastmod>` و حذف کامل `/admin/`.
- **تصویر پرترهٔ تطبیقی در صفحهٔ درباره (`AboutOverlay.tsx`):**
  - آپلود/جایگزینی/حذف تصویر پرتره در `/admin/` (JPG/PNG/WebP/AVIF تا ۱۲ مگابایت) همراه با متن جایگزین سه‌زبانه.
  - چیدمان هوشمند ۴ حالته بدون برش سر یا اعوجاج نسبت تصویر: بدون عکس (۲ ستونه متنی)، عمودی (`ratio < 0.88` کنار متن)، مربعی (`0.88–1.15` کنار متن) و افقی (`ratio > 1.15` بالای متن).
- **انتخاب و ترتیب انعطاف‌پذیر پروژه‌های صفحهٔ اصلی (`N` پروژه — کمتر یا بیشتر از ۱۰):**
  - افزودن چک‌باکس `نمایش در صفحه اصلی` و دکمه‌های تغییر ترتیب (`↑` / `↓`) در تب‌های پروژه‌ها و گالری `/admin/` با محافظ حداقل ۱ پروژهٔ فعال.
  - امکان **«+ افزودن پروژه جدید»** و تبدیل تک‌کلیکی ردیف‌های فیلموگرافی به صفحهٔ پروژهٔ مستقل (`/projects/<new-slug>/`) همراه با Fallback پویای سرور و خواندن زندهٔ `usePathname()` در `ProjectDetail.tsx`.
  - بازنویسی `HomeFilmstrip.tsx` و `Preloader.tsx` بدون هیچ فرض ثابت ۱۰تایی: تقسیم پویای ستون‌های ایندکس (`ceil(N/2)` و باقی‌مانده)، شماره‌گذاری `01/` تا `NN/`، و تکرار مجازی اسلات‌های بصری برای حلقهٔ بی‌نهایت بدون فضای خالی در `N`های کوچک (۱ تا ۵ پروژه).

---

## [v6.0.0] — ۲۰۲۶-۱۲-۲۲
**بازطراحی ناوبری چهارگوشه، اصلاح حرکت و پارالاکس، بازنویسی فارسی، اصلاح فیلموگرافی و CMS سه‌زبانهٔ بدون نیاز به دیپلوی مجدد**

### ویژگی‌ها و تغییرات اصلی
- **اصلاح فیزیک حرکت، پریلودر و پارالاکس عمیق‌تر:**
  - تنظیم Lenis در صفحات داخلی (`duration: 1.45`، منحنی نمایی نرم، `wheelMultiplier: 0.9`، `touchMultiplier: 1.3`).
  - نرم‌ترکردن اینرسی اسکرول صفحهٔ اصلی (`LERP: 0.058`، `SNAP_IDLE_MS: 220`) و آرام‌ترکردن پریلودر (~`2.4s–2.6s` با منحنی‌های `power2.inOut` / `expo.inOut`).
  - افزایش مقیاس داخلی تصاویر (`1.34`) و عمق حرکت پارالاکس (`-normalized * 24%`) با همگام‌سازی کامل بین `Preloader.tsx` و `HomeFilmstrip.tsx`.
- **رفتار هوشمند کراس‌هر در دسکتاپ و موبایل:**
  - دسکتاپ: مربع `10×10px` و برچسب `OPEN PROJECT` تنها هنگام هاور روی کارت مرکزی نمایش داده می‌شوند.
  - موبایل / لمسی: در حالت عمودی مربع مرکزی همراه با **عنوان پروژهٔ فعال** با کنتراست خودکار سیاه/سفید نمایش داده می‌شود؛ در حالت افقی کراس‌هر کاملاً پنهان است.
- **ناوبری دقیق چهارگوشه، ادغام About/Contact و منوی زبان Globe:**
  - ادغام کامل اطلاعات تماس در `AboutOverlay.tsx` و حذف `ContactOverlay.tsx`.
  - چیدمان آینه‌ای چهارگوشه (`LTR ↔ RTL`): نام برند در بالا-شروع، خوشهٔ کنترل‌ها (حالت نمایش + تم + آیکون کره زمین 🌐 با منوی بدون حاشیه) در بالا-پایان، `فیلموگرافی` در پایین-شروع، `درباره` در پایین-پایان و درصد اسکرول در پایین-وسط.
  - پس‌زمینهٔ شیشه‌ای ظریف هدر در موبایل روی **همهٔ صفحات از جمله خانه** بدون شکست خط یا هم‌پوشانی.
- **صفحهٔ پروژه، بلور لطیف‌تر و بستن با کلیک در هر نقطه:**
  - تراز RTL دکمهٔ «پروژه بعدی» (پایین-راست در انگلیسی، پایین-چپ در فارسی/عربی) با فلش هم‌جهت خواندن.
  - کاهش بلور اوورلی‌ها و لایت‌باکس به `blur(6px)` با پس‌زمینهٔ ملایم‌تر و امکان بستن با کلیک در هر نقطهٔ غیرتعاملی (با حفظ انتخاب متن و کلیک روی لینک/دکمه/ویدیو).
  - پشتیبانی از **پخش زندهٔ تریلر** (MP4/WebM یا YouTube/Vimeo/Aparat) با پیام NDA به‌عنوان حالت جایگزین.
- **حذف ۷ اثر ساختگی از فیلموگرافی و بازنویسی طبیعی متون فارسی:**
  - حذف کامل ۷ عنوان ساختگی قبلی از `src/data/filmography.ts` و جایگزینی با ۸ اثر واقعی غیرسیاسی از کارنامهٔ تهیه‌کننده (`القائد`، `ماریان`، `مسیر نو`، `آن روز که سنگ بارید`، `محرمانه خانوادگی`، `نادرشو`، `زندگی دیگران`، `من یک کاتولیک هستم`).
  - اصلاح مدت‌زمان و تعداد قسمت‌های ۱۰ پروژهٔ شاخص (`پرواز بی‌بازگشت` ۱×۴۵′، `ماهر` ۱×۴۵′، `عروس سیل` ۱×۴۵′، `خانه ما` فصل‌های ۹–۱۴ و …).
  - بازنویسی کامل و روان `src/data/fa.ts` با لحن حرفه‌ای سینمایی/تلویزیونی.
- **ارتقای `/admin/` به CMS سه‌زبانهٔ کامل (Zero-Redeploy):**
  - افزودن `server/content.mjs` با ذخیره‌سازی اتمیک `/data/content.json` و APIهای `/api/content`، `/api/admin/content`، `/api/admin/content/reset`، `/api/admin/backup` و `/api/admin/backup/restore`.
  - افزودن تب‌های **متن و تریلر پروژه‌ها**، **فیلموگرافی** و **درباره، تماس و تنظیمات** (شامل کلید تغییر آنی نام فارسی بین «احمد شفیعی» و «احمد سعید»، کلید نمایش زبان فارسی و بکاپ/بازیابی JSON) به‌همراه کپشن‌های سه‌زبانه در **گالری پروژه‌ها**.

---

## [v5.1.0] — ۲۰۲۶-۱۲-۲۲
**پاک‌سازی پیش از دیپلوی، میزبانی محلی فونت‌ها و مقاوم‌سازی داکر پاستاکلود**

### بهبودها و مقاوم‌سازی
- **حذف فایل‌های قدیمی و اضافه:** حذف `nginx.conf` (بدون استفاده پس از انتقال به `server/index.mjs`)، حذف `ahmad_saeed_design_system.md` (نسخهٔ منسوخ V1) و پاک‌سازی خط تکراری `color-scheme: dark;` در `src/app/globals.css`.
- **میزبانی محلی همهٔ فونت‌ها (۱۰۰٪ آفلاین):** جایگزینی `next/font/google` با `next/font/local` در `src/app/layout.tsx` و قرار دادن فایل‌های بهینهٔ `.woff2` (`Inter`، `JetBrains Mono`، `IBM Plex Sans Arabic` 400/500 و `Vazirmatn` 300/400/500) در `src/app/fonts/` با حفظ دقیق متغیرهای CSS و `display: "swap"` — بدون هیچ درخواست خارجی به Google Fonts هنگام بیلد داکر پاستاکلود.
- **مقاوم‌سازی `Dockerfile` و فایل‌های نادیده‌گرفتن:** حذف دستورات اضافی `addgroup`/`adduser`/`chown` در مرحلهٔ `runner` (حفظ `mkdir -p /data/uploads` برای سازگاری با پورت `80` و Volume پاستاکلود)، به‌روزرسانی `HEALTHCHECK` برای پشتیبانی از `PORT` پویا (`${PORT:-80}`)، افزودن `CHANGELOG.md`، `*.zip` و `کتی دال/` به `.dockerignore` (و حذف `ahmad_saeed_design_system.md`) و افزودن `*-deploy.zip` و `کتی دال/` به `.gitignore`.
- **همگام‌سازی نسخه و مستندات:** ارتقای `version` در `package.json` به `5.1.0`، به‌روزرسانی `DESIGN_SYSTEM.md` از V3 به معماری فعلی V5 و هم‌ترازکردن `README.md` با فونت‌های محلی و ساختار پاک‌سازی‌شده.

---

## [v5.0.0] — ۲۰۲۶-۱۲-۲۲ (`933caab`)
**پنل مدیریت، گالری زنده، آمار بازدید و سرور سبک پاستاکلود**

### ویژگی‌های جدید
- افزودن **پنل مدیریت اختصاصی (`/admin/`)** هم‌راستا با زبان طراحی مینیمال سایت، بدون لینک در صفحهٔ عمومی و با محافظت `noindex, nofollow` و `robots.txt`.
- **مدیریت گالری پروژه‌ها:** آپلود مستقیم تصاویر (JPG / PNG / WebP / AVIF / SVG امن)، انتخاب تصویر کاور، فعال/غیرفعال‌کردن تصاویر، ویرایش کپشن فارسی، جابه‌جایی ترتیب با **Drag & Drop** یا دکمه‌های `↑` / `↓` / `اول` و **پیش‌نمایش زندهٔ صفحهٔ پروژه** (کاور ۱۶:۹، ردیف‌های متناوب و مینی‌مپ کناری). اعمال فوری تغییرات روی سایت از طریق `/api/gallery`.
- **آمار و تحلیل بازدیدها:** انتخاب بازهٔ **۲۴ ساعت (ساعتی)، ۷، ۳۰ و ۹۰ روز اخیر (روزانه شمسی)**، **تفکیک ربات‌ها و ترافیک ادمین** (پیش‌فرض حذف‌شده با چک‌باکس اختیاری نمایش آمار خام)، کل بازدیدها، کاربران یکتا، میانگین ماندگاری در سایت، صفحات در هر نشست، تفکیک مرورگرها (شامل WebViewهای تلگرام/اینستاگرام/بله/ایتا)، نوع دستگاه، منابع ترافیک (موتور جستجو، هوش مصنوعی مانند ChatGPT / Perplexity / Claude / Gemini، اجتماعی، مستقیم و ارجاع) و صفحات پربازدید.
- **نقشهٔ جغرافیایی آفلاین:** افزودن نقشه‌های SVG کشورهای جهان (۱۷۸ کشور) و ۳۱ استان ایران با پایگاه دادهٔ آفلاین IP (`iran_ipv4_cidrs.json` و `world_ipv4_cidrs.json`) بدون ذخیرهٔ IP خام کاربران.
- **سرور سبک بدون وابستگی (`server/index.mjs`):** جایگزینی Nginx در `Dockerfile` با سرور Node.js روی پورت `80` (مناسب پلن Basic 256 MiB پاستاکلود)، احراز هویت `scrypt` + سشن HMAC، Volume دائمی `/data` و پشتیبانی از `ADMIN_PASSWORD`.

### بهبودها
- ارتقای صفحهٔ جزئیات پروژه و مینی‌مپ برای پشتیبانی از تعداد پویای تصاویر گالری و ردیف‌های متناوب.
- بازطراحی جزئی `HomeFilmstrip`، `Overlay`، `Preloader`، `ProjectDetail` و `SiteShell` برای هم‌راستایی با ناوبری `Vertical / Horizontal` و لینک پروژهٔ قبلی/بعدی.
- اصلاح `.gitignore` و `.dockerignore` برای محدودکردن `/data/` به ریشه و حفظ فایل‌های دادهٔ پروژه (`src/data/geoMaps.json` و `server/data/*.json`).
- به‌روزرسانی `README.md` به‌صورت دوزبانه (فارسی به‌عنوان زبان اصلی).

---

## [v4.0.0] — ۲۰۲۶-۱۲-۱۲ (`be9a628`)
**پارالاکس بی‌نهایت، کراس‌هر پیکسلی، ترانزیشن پرده‌ای و تم روشن/تیره**

- پیاده‌سازی چرخش حلقهٔ بی‌نهایت مجازی (`Virtual Infinite Loop`) با افکت پارالاکس و تغییر جهت `Vertical / Horizontal` در صفحهٔ اصلی (`HomeFilmstrip.tsx`).
- افزودن نشانگر مرکزی (`Pixel Crosshair`) با کنتراست خودکار سیاه/سفید روی تصاویر.
- افزودن ترانزیشن‌های پرده‌ای صفحه‌ها با View Transitions API (`src/lib/viewTransition.ts`).
- افزودن حالت **روشن / تیره** (`ThemeContext.tsx`) با ذخیره در `localStorage` و اعمال فوری پیش از رندر.
- کنترل هوشمند پخش پریلودر در بارگذاری اولیه و حذف در ناوبری داخلی (`preloaderState.ts`).

---

## [v3.0.0] — ۲۰۲۶-۱۲-۰۹ (`909edc0`)
**صیقل ادیتوریال V3، رفع خطاهای UX و پیش‌نمایش فارسی**

- افزودن پیش‌نمایش موقت زبان **فارسی** با فونت Vazirmatn و دیکشنری متمرکز (`src/data/fa.ts`) تحت کنترل پرچم `ENABLE_PERSIAN_PREVIEW`.
- به‌روزرسانی `DESIGN_SYSTEM.md` و بازتولید ۵۰ تصویر SVG ادیتوریال برای گالری ۱۰ پروژه (`scripts/generate-artwork.mjs`).
- بهبود چیدمان و تایپوگرافی RTL، جدول فیلموگرافی، پریلودر، هدر و اوورلی‌ها برای جلوگیری از لرزش یا اسکرول افقی.

---

## [v2.0.0] — ۲۰۲۶-۱۲-۰۹ (`177353f`)
**بازطراحی کامل به مینیمالیسم ادیتوریال**

- بازطراحی بنیادین رابط کاربری به سبک گالری/ادیتوریال مینیمال (حذف کارت‌های اضافی، پس‌زمینهٔ خالص، خطوط مویی و سلسله‌مراتب تایپوگرافی دقیق).
- معرفی `ViewModeContext.tsx` و بازنویسی صفحهٔ اصلی (`HomeFilmstrip.tsx`)، صفحات پروژه (`ProjectDetail.tsx`)، اوورلی‌های About/Contact و `SiteShell.tsx`.
- به‌روزرسانی کامل مستندات طراحی (`DESIGN_SYSTEM.md` و `tailwind.config.ts`).

---

## [v1.0.0] — ۲۰۲۶-۱۲-۰۹ (`89760b8` … `c2198f1`)
**انتشار نخست پورتفولیو دوزبانه و آماده‌سازی دیپلوی پاستاکلود**

- **`89760b8`:** راه‌اندازی اولیهٔ پورتفولیو دوزبانهٔ انگلیسی/عربی (`LTR ↔ RTL`) با Next.js 15، TypeScript، Tailwind CSS، GSAP، Lenis، ۱۰ پروژهٔ شاخص، فیلموگرافی و اجرای آفلاین ویندوز (`start-offline.bat`).
- **`df91471`:** تکمیل صفحهٔ `404` دوزبانه، متادیتای SEO و لینک‌های فیلموگرافی.
- **`c2198f1`:** افزودن ایمیج داکر و تنظیمات پاستاکلود و به‌روزرسانی دامنهٔ اصلی (`ahmadsaeid.ir`).

</div>

---

<a id="english"></a>

# Changelog

[فارسی (اصلی)](#تاریخچهٔ-نسخه‌ها-changelog) · **English**

All notable changes to the **Ahmad Saeed / أحمد سعيد** portfolio are documented below.

## [v6.2.0] — 2026-12-22
**Verified Trilingual Resume Content, Synced CMS Defaults & Clean 18-Entry Filmography**
- Replaced site bio, philosophy manifesto, 4 key metrics (`+10`, `200+`, `800K+`, `5`), and 5 international festival selections in `src/data/site.ts` and `src/data/fa.ts` using strict identity `Ahmad Saeed` (`en`), `أحمد سعيد` (`ar`), and `احمد شفیعی` (`fa`).
- Replaced all 10 flagship project records (`src/data/projects.ts` and `server/data/projects-meta.json`) with verified trilingual `{ en, ar, fa }` synopses, taglines, descriptions, mechanics, runtimes, episodes, years, impact metrics, festivals, and still captions.
- Replaced `src/data/filmography.ts` with 18 verified, non-political resume entries linked directly via `projectSlug` (including both `Karsaz` and `Karouya` → `karsaz`).
- Updated `ProjectDetail.tsx`, `FilmographyPage.tsx`, `AdminGallery.tsx`, and `server/gallery.mjs` so native `fa` strings render directly from `Localized` objects and persist cleanly across CMS resets and gallery previews, with RTL-aware festival typography on project pages.
- Kept static HTML `<head>`, `sitemap.xml`, `robots.txt`, and `og.png` strictly in EN/AR with zero organizational names, addresses, phone numbers, or personal emails in data files.
- Bumped backup/export schema version in `server/content.mjs` and `package.json` to `6.2.0`.

## [v6.1.0] — 2026-12-22
**Google/Bing Indexing Readiness, Configurable Social Preview Banner, Adaptive About Portrait & Flexible Home Featured Projects**
- Added server-side dynamic `<head>` injection (`server/seo.mjs`, `server/media-utils.mjs`) for all public HTML pages: `google-site-verification`, `msvalidate.01`, full Open Graph & Twitter Card tags (absolute HTTPS URLs with cache-busting `?v=<updatedAt>`), and strict international Schema.org JSON-LD (`WebSite` + `Person`).
- Added Admin **OG Social Share Banner** uploader (strictly JPG/PNG, SVG rejected, saved to `/data/uploads/site/og-banner.<ext>` with real pixel dimension detection), editable default `og:title`/`og:description`, Google/Bing verification inputs with Persian guide, and a **live Telegram-style link preview card**.
- Switched `/sitemap.xml` to dynamic server generation including `/`, `/filmography/`, and all active/custom projects with valid `<lastmod>` timestamps while strictly excluding `/admin/`.
- Added Admin **Producer Portrait Photo** uploader (`JPG/PNG/WebP/AVIF`, up to 12 MB, trilingual alt text) persisted as `about.portrait` and an intelligent **4-state orientation-adaptive layout** in `AboutOverlay.tsx` (no photo, portrait `< 0.88`, square `0.88–1.15`, landscape `> 1.15`) with sharp editorial edges and natural aspect ratios preserved.
- Added flexible Home featured-project controls (`featuredOnHome` checkbox, `↑`/`↓` reorder, `>= 1` safe guard) across Projects and Gallery admin tabs, **`+ افزودن پروژه جدید`** dynamic project creator, one-click Filmography-to-Project conversion, dynamic-slug HTTP 200 shell fallback in `server/index.mjs` + `usePathname()` live lookup in `ProjectDetail.tsx`, and fully dynamic `N`-item `HomeFilmstrip.tsx` & `Preloader.tsx` (dynamic split side indices and seamless virtual repetition for small `N`).

## [v6.0.0] — 2026-12-22
**4-Corner Navigation, Motion/Parallax Refinement, Natural Persian Copy, Verified Filmography & Zero-Redeploy Multilingual CMS**
- Tuned Lenis smooth scroll (`duration: 1.45`, exponential easing, `wheelMultiplier: 0.9`, `touchMultiplier: 1.3`), softened `HomeFilmstrip` inertia (`LERP = 0.058`, `SNAP_IDLE_MS = 220`), slowed preloader choreography (~`2.4s–2.6s` with `power2.inOut` / `expo.inOut`), and deepened aperture parallax (`scale: 1.34`, travel `-normalized * 24%`) synced seamlessly across `Preloader.tsx` and `HomeFilmstrip.tsx`.
- Fixed crosshair UX: hidden on desktop until hovering the active center card; on mobile/touch, Vertical mode displays the square + active project title with pure B&W pixel-contrast mask while Horizontal mode hides the crosshair completely.
- Enforced strict 4-corner logical navigation (`LTR ↔ RTL`), replaced inline language text buttons with a minimalist Globe popover, moved scroll progress to bottom-center, added frosted mobile header backing across all pages including Home, and merged `ContactOverlay` into `AboutOverlay`.
- Aligned `Next Project` to the logical end (bottom-right LTR, bottom-left RTL), refined overlay/lightbox blur to `blur(6px)`, enabled click-anywhere close (ignoring interactive elements and text selection), and added real trailer playback (MP4/WebM/YouTube/Vimeo/Aparat) with editable NDA fallback.
- Removed 7 fabricated titles from `src/data/filmography.ts`, replaced them with 8 verified non-political resume credits (EN/AR/FA), verified flagship runtimes/episodes (`1×45′` docs, `Our Home` Seasons 9–14, etc.), and rewrote `src/data/fa.ts` in natural Persian prose.
- Upgraded `/admin/` into a zero-redeploy trilingual CMS backed by `/data/content.json` (`server/content.mjs`, `ContentContext.tsx`), adding **Projects & Trailer CMS**, **Filmography CMS**, **Site & About CMS** (live Persian brand switch, `enablePersian` toggle, JSON backup export/import, reset-to-defaults), and trilingual gallery captions.

## [v5.1.0] — 2026-12-22
**Pre-Deployment Cleanup, Offline Self-Hosted Fonts & PastaCloud Docker Hardening**
- Removed legacy `nginx.conf`, obsolete V1 `ahmad_saeed_design_system.md`, and the duplicate `color-scheme: dark;` declaration in `src/app/globals.css`.
- Replaced `next/font/google` with `next/font/local` using bundled `.woff2` subsets in `src/app/fonts/` (`Inter`, `JetBrains Mono`, `IBM Plex Sans Arabic` 400/500, `Vazirmatn` 300/400/500), eliminating all outbound Google Fonts requests during offline PastaCloud Docker builds while preserving `--font-inter`, `--font-mono`, `--font-arabic`, `--font-fa`, and `display: "swap"`.
- Hardened `Dockerfile` (removed unused `addgroup`/`adduser`/`chown` in `runner`, kept `mkdir -p /data/uploads`, updated `HEALTHCHECK` to respect `${PORT:-80}`), `.dockerignore` (removed `ahmad_saeed_design_system.md`, added `CHANGELOG.md`, `*.zip`, `کتی دال/`), and `.gitignore` (added `*-deploy.zip`, `کتی دال/`).
- Bumped `package.json` version to `5.1.0`, updated `DESIGN_SYSTEM.md` from V3 to current V5 architecture, and synced `README.md`.

## [v5.0.0] — 2026-12-22 (`933caab`)
**Admin Panel, Live Gallery Manager, Privacy-First Analytics & PastaCloud Node Server**
- Added unlinked `/admin/` panel (`noindex, nofollow`, disallowed in `robots.txt`) matching the editorial design system.
- Added **Project Gallery Manager** with secure image upload, cover selection, drag-and-drop & arrow reordering, caption editing, and live project page preview synced via `/api/gallery`.
- Added **Analytics Dashboard** with 24h / 7d / 30d / 90d ranges, default bot & admin exclusion (with opt-in raw view toggles), KPIs (views, unique visitors, avg dwell time), browser/device/source breakdowns (including AI referrers), time-series chart, and **offline World + 31 Iran province SVG maps**.
- Replaced Nginx with a zero-dependency Node.js server (`server/index.mjs`) on port `80` with `scrypt`/HMAC auth and `/data` persistent volume support for PastaCloud Basic (256 MiB).

## [v4.0.0] — 2026-12-12 (`be9a628`)
**Infinite-Loop Parallax, Pixel Crosshair, Curtain Transitions & Dark/Light Theme**
- Implemented virtual infinite-loop aperture parallax (`Vertical / Horizontal`) in `HomeFilmstrip.tsx`.
- Added center pixel crosshair, View Transitions curtain animations (`viewTransition.ts`), light/dark theme toggle (`ThemeContext.tsx`), and SPA preloader state control (`preloaderState.ts`).

## [v3.0.0] — 2026-12-09 (`909edc0`)
**V3 Editorial Polish, UX Bugfixes & Temporary Persian Preview**
- Added centralized Persian preview (`src/data/fa.ts`) gated by `ENABLE_PERSIAN_PREVIEW`.
- Updated `DESIGN_SYSTEM.md`, regenerated 50 editorial SVG stills via `scripts/generate-artwork.mjs`, and polished RTL layout stability.

## [v2.0.0] — 2026-12-09 (`177353f`)
**Stark Editorial Minimalism Overhaul**
- Rebuilt UI tokens and layouts around stark editorial minimalism across home, project detail, overlays, and `SiteShell`.
- Added `ViewModeContext.tsx` and updated `DESIGN_SYSTEM.md`.

## [v1.0.0] — 2026-12-09 (`89760b8` … `c2198f1`)
**Initial Bilingual Portfolio & PastaCloud Docker Setup**
- Initial EN/AR `LTR ↔ RTL` Next.js 15 static portfolio with 10 projects, filmography, and offline Windows preview (`89760b8`).
- Completed bilingual 404, SEO metadata, and filmography links (`df91471`).
- Added PastaCloud Dockerfile and canonical domain `ahmadsaeid.ir` (`c2198f1`).

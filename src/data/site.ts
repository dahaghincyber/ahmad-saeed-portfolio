import type { Localized, AboutContent, SeoSettingsContent, SiteSettingsContent } from "./types";

export const ENABLE_PERSIAN_PREVIEW = true;

export const defaultSiteSettings: SiteSettingsContent = {
  email: "inquiries@ahmadsaeed.tv",
  url: "https://ahmadsaeid.ir",
  name: { en: "Ahmad Saeed", ar: "أحمد سعيد", fa: "احمد شفیعی" },
  role: {
    en: "Executive Producer & Format Creator",
    ar: "منتج تنفيذي ومبتكر فورمات",
    fa: "تهیه‌کننده و طراح فرمت",
  },
  years: "2014—2025",
  enablePersian: ENABLE_PERSIAN_PREVIEW,
  trailerNote: {
    en: "The full trailer and broadcast-quality screener are available on request. Screeners can be shared under NDA for commissioning and festival consideration.",
    ar: "الإعلان الكامل والنسخة عالية الجودة متاحان عند الطلب. يمكن مشاركة نسخ المشاهدة بموجب اتفاقية سرية لأغراض التكليف والمهرجانات.",
    fa: "تیزر کامل و نسخه باکیفیت پخش با هماهنگی قبلی ارائه می‌شود. نسخه بازبینی ویژه سفارش‌دهندگان و جشنواره‌ها در چارچوب توافق محرمانگی در دسترس است.",
  },
};

export const site = defaultSiteSettings;

export const defaultSeoSettings: SeoSettingsContent = {
  googleVerification: "",
  bingVerification: "",
  indexPersian: true,
  ogTitle: "Ahmad Saeed — Executive Producer & Format Creator",
  ogDescription:
    "The bilingual portfolio of Ahmad Saeed, executive producer and format creator working across reality formats, scripted drama and international documentaries.",
  ogImage: null,
  ogImageAlt: "Ahmad Saeed — Executive Producer & Format Creator",
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageType: "image/png",
  ogImageUpdatedAt: null,
};

export const defaultAboutContent: AboutContent = {
  eyebrow: { en: "Profile", ar: "الملف", fa: "معرفی" },
  title: { en: "About", ar: "نبذة", fa: "درباره" },
  portrait: null,
  bio: [
    {
      en: "Ahmad Saeed is an executive producer and format creator working across reality television, scripted drama, and long-form documentary. Trained in architecture, he approaches media production as structural design—building resilient narrative frameworks that turn real human stakes into compelling television.",
      ar: "أحمد سعيد منتج تنفيذي ومبتكر فورمات يعمل عبر برامج الواقع التلفزيونية والدراما والأفلام الوثائقية الطويلة. بخلفيته الأكاديمية في الهندسة المعمارية، يتعامل مع الإنتاج الإعلامي بوصفه تصميماً بنيوياً يصوغ أُطراً سردية متماسكة تحوّل التجارب الإنسانية الحقيقية إلى تجربة بصرية مؤثرة.",
      fa: "احمد شفیعی تهیه‌کننده و طراح فرمت در حوزه برنامه‌های واقع‌نما (ریلیتی‌شو)، سریال و سینمای مستند است. او با پیشینه تحصیلی معماری، به تولید رسانه همچون طراحی سازه نگاه می‌کند؛ بنا کردن چارچوب‌های روایی مستحکمی که چالش‌های واقعی انسان را به تجربه‌ای ماندگار برای مخاطب تبدیل می‌کند.",
    },
    {
      en: "Over more than a decade, he has led over 200 hours of broadcast programming—from large-scale tactical and travel reality formats and returning lifestyle franchises to observational documentaries selected at international festivals. His work rests on a clear conviction: lasting formats are built where structural innovation meets authentic human truth.",
      ar: "على مدى أكثر من عقد، قاد إنتاج أكثر من 200 ساعة من البث التلفزيوني، بدءاً من فورمات المنافسات الميدانية والسفر وبرامج أسلوب الحياة المتجددة، وصولاً إلى الأفلام الوثائقية الرصدية المختارة في المهرجانات الدولية. ويرتكز عمله على قناعة راسخة: الفورمات الناجح يولد حيث يلتقي الابتكار البنيوي بصدق التجربة الإنسانية.",
      fa: "او در بیش از یک دهه فعالیت حرفه‌ای، تولید بیش از ۲۰۰ ساعت برنامه تلویزیونی و مستند را راهبری کرده است؛ از مستندمسابقه‌های میدانی و گردشگری در مقیاس بزرگ و مجموعه‌های پرمخاطب سبک زندگی تا مستندهایی که در جشنواره‌های معتبر بین‌المللی پذیرفته شده‌اند. خط مشترک همه این آثار یک باور روشن است: هیچ فرمتی از حقیقت انسانیِ درونش قوی‌تر نیست.",
    },
  ],
  metrics: [
    {
      value: { en: "+10", ar: "+10", fa: "+۱۰" },
      label: { en: "Years in Production", ar: "سنوات في الإنتاج", fa: "سال سابقه تولید" },
    },
    {
      value: { en: "200+", ar: "+200", fa: "+۲۰۰" },
      label: { en: "Broadcast Hours", ar: "ساعة بث تلفزيوني", fa: "ساعت پخش تلویزیونی" },
    },
    {
      value: { en: "800K+", ar: "+800 ألف", fa: "+۸۰۰ هزار" },
      label: {
        en: "Avg. Digital Views (Mr. Judge)",
        ar: "متوسط المشاهدات الرقمية",
        fa: "میانگین بازدید دیجیتال هر قسمت",
      },
    },
    {
      value: { en: "5", ar: "5", fa: "۵" },
      label: {
        en: "Intl. Festival Selections",
        ar: "مشاركات في مهرجانات دولية",
        fa: "حضور در جشنواره‌های بین‌المللی",
      },
    },
  ],
  festivalsTitle: {
    en: "Festivals & Recognition",
    ar: "المهرجانات والتقدير",
    fa: "جشنواره‌ها و افتخارات",
  },
  festivals: [
    {
      name: "Visions du Réel",
      place: {
        en: "Official Selection · Nyon, Switzerland",
        ar: "اختيار رسمي · نيون، سويسرا",
        fa: "انتخاب رسمی · نیون، سوئیس",
      },
      year: "2019",
    },
    {
      name: "Ischia Global Film & Music Festival",
      place: {
        en: "Official Selection · Ischia, Italy",
        ar: "اختيار رسمي · إيشيا، إيطاليا",
        fa: "منتخب نوزدهمین دوره · ایسکیا، ایتالیا",
      },
      year: "2019",
    },
    {
      name: "London Online Film Festival (LOFF)",
      place: {
        en: "Official Selection · London, United Kingdom",
        ar: "اختيار رسمي · لندن، المملكة المتحدة",
        fa: "منتخب جشنواره · لندن، بریتانیا",
      },
      year: "2020",
    },
    {
      name: "Écrans des Mondes (Regard d'Iran)",
      place: {
        en: "Official Screening · Paris, France",
        ar: "عرض رسمي · باريس، فرنسا",
        fa: "اکران در بخش نگاه به ایران · پاریس، فرانسه",
      },
      year: "2020",
    },
    {
      name: "Cinema Vérité International Documentary Festival",
      place: {
        en: "Multiple Official Selections",
        ar: "اختيارات رسمية متعددة",
        fa: "منتخب چندین دوره جشنواره بین‌المللی حقیقت",
      },
      year: "2019—2024",
    },
  ],
  philosophy: {
    en: "Structure first—then let real human truth fill the frame.",
    ar: "البنية أولاً، ثم نترك للحقيقة الإنسانية أن تملأ الكادر.",
    fa: "اول معماریِ ساختار؛ و بعد سپردن قاب به حقیقتِ زندگی.",
  },
  contactTitle: {
    en: "Inquiries & Collaboration",
    ar: "التواصل والتعاون",
    fa: "همکاری و تماس",
  },
  contactBody: {
    en: "For format licensing, co-production, commissions and press. Briefs are welcome in English, Arabic or Persian.",
    ar: "لترخيص الفورمات والإنتاج المشترك والتكليفات والصحافة. نرحّب بالموجزات بالعربية أو الإنجليزية أو الفارسية.",
    fa: "برای دریافت مجوز فرمت، تولید مشترک، سفارش ساخت و گفت‌وگوهای رسانه‌ای می‌توانید مستقیماً ایمیل بزنید.",
  },
  inquiryLabel: { en: "Inquiry types", ar: "أنواع الاستفسارات", fa: "حوزه‌های همکاری" },
  inquiryTypes: [
    { en: "Format licensing", ar: "ترخيص الفورمات", fa: "فروش و اعطای مجوز فرمت" },
    { en: "Co-production", ar: "إنتاج مشترك", fa: "تولید مشترک" },
    { en: "Commissions", ar: "تكليفات", fa: "سفارش طراحی و تولید" },
  ],
  emailLabel: { en: "Email", ar: "البريد الإلكتروني", fa: "ایمیل" },
  response: {
    en: "Response within two business days.",
    ar: "الرد خلال يومَي عمل.",
    fa: "پاسخگویی حداکثر ظرف دو روز کاری.",
  },
};

export const ui = {
  theme: {
    dark: { en: "DARK", ar: "داكن", fa: "تیره" } as Localized,
    light: { en: "LIGHT", ar: "فاتح", fa: "روشن" } as Localized,
    label: { en: "Color theme", ar: "سمة الألوان", fa: "حالت رنگ" } as Localized,
    toLight: {
      en: "Switch to light mode",
      ar: "التبديل إلى الوضع الفاتح",
      fa: "تغییر به حالت روشن",
    } as Localized,
    toDark: {
      en: "Switch to dark mode",
      ar: "التبديل إلى الوضع الداكن",
      fa: "تغییر به حالت تیره",
    } as Localized,
  },
  nav: {
    filmography: { en: "Filmography", ar: "الأعمال", fa: "فیلموگرافی" } as Localized,
    about: { en: "About", ar: "نبذة", fa: "درباره" } as Localized,
  },
  home: {
    indexLabel: { en: "Selected Works", ar: "أعمال مختارة", fa: "آثار برگزیده" } as Localized,
    list: { en: "Vertical", ar: "عمودي", fa: "عمودی" } as Localized,
    slider: { en: "Horizontal", ar: "أفقي", fa: "افقی" } as Localized,
    openProject: { en: "Open Project", ar: "عرض المشروع", fa: "مشاهده پروژه" } as Localized,
    scroll: { en: "Scroll to explore", ar: "مرِّر للاستكشاف", fa: "برای مرور ورق بزنید" } as Localized,
    formats: { en: "Reality Formats & Drama", ar: "فورمات الواقع والدراما", fa: "برنامه‌های واقع‌نما و سریال" } as Localized,
    international: {
      en: "Formats & Intl. Documentaries",
      ar: "فورمات وأفلام وثائقية دولية",
      fa: "فرمت‌ها و مستندهای بین‌المللی",
    } as Localized,
    of: { en: "of", ar: "من", fa: "از" } as Localized,
    view: { en: "View mode", ar: "طريقة العرض", fa: "حالت نمایش" } as Localized,
  },
  detail: {
    back: { en: "Index", ar: "الأعمال", fa: "فهرست آثار" } as Localized,
    watchTrailer: { en: "Watch Trailer", ar: "مشاهدة الإعلان", fa: "تماشای تیزر" } as Localized,
    role: { en: "Role", ar: "الدور", fa: "سمت" } as Localized,
    format: { en: "Format", ar: "الفورمات", fa: "فرمت" } as Localized,
    episodes: { en: "Episodes", ar: "الحلقات", fa: "تعداد قسمت" } as Localized,
    duration: { en: "Duration", ar: "المدة", fa: "مدت زمان" } as Localized,
    genre: { en: "Genre", ar: "النوع", fa: "ژانر" } as Localized,
    year: { en: "Year", ar: "السنة", fa: "سال تولید" } as Localized,
    broadcast: { en: "Broadcast / Status", ar: "البث / الحالة", fa: "پخش / وضعیت" } as Localized,
    logline: { en: "Logline", ar: "الفكرة", fa: "خلاصه" } as Localized,
    mechanics: { en: "Format Mechanics", ar: "آليات الفورمات", fa: "ساختار فرمت" } as Localized,
    approach: { en: "Approach", ar: "المعالجة", fa: "رویکرد کارگردانی و تولید" } as Localized,
    impact: { en: "Key Figures", ar: "الأرقام البارزة", fa: "دستاورد و آمار" } as Localized,
    gallery: { en: "Stills", ar: "لقطات", fa: "تصاویر" } as Localized,
    festivals: { en: "Festivals & Recognition", ar: "المهرجانات والتقدير", fa: "جشنواره‌ها و افتخارات" } as Localized,
    next: { en: "Next Project", ar: "المشروع التالي", fa: "پروژه بعدی" } as Localized,
    scrollDownNext: {
      en: "Next Project",
      ar: "المشروع التالي",
      fa: "پروژه بعدی",
    } as Localized,
    scrollUpPrev: {
      en: "Previous Project",
      ar: "المشروع السابق",
      fa: "پروژه قبلی",
    } as Localized,
    watch: { en: "Watch", ar: "مشاهدة", fa: "پخش" } as Localized,
    trailerTitle: { en: "Trailer", ar: "الإعلان", fa: "تیزر" } as Localized,
    trailerNote: defaultSiteSettings.trailerNote,
    close: { en: "Close", ar: "إغلاق", fa: "بستن" } as Localized,
    scrollProgress: { en: "Reading progress", ar: "نسبة التصفح", fa: "پیشرفت مطالعه" } as Localized,
  },
  filmography: {
    eyebrow: { en: "Complete Works", ar: "الأعمال الكاملة", fa: "کارنامه کامل" } as Localized,
    title: { en: "Filmography", ar: "قائمة الأعمال", fa: "فیلموگرافی" } as Localized,
    intro: {
      en: "A curated record of formats, drama and documentaries produced between 2014 and 2025. Non-political work only.",
      ar: "سجل مختار للفورمات والدراما والأفلام الوثائقية المنتجة بين 2014 و2025، بأعمال غير سياسية.",
      fa: "گزیده‌ای از برنامه‌های واقع‌نما، سریال‌ها و آثار مستند تولیدشده میان سال‌های ۱۳۹۳ تا ۱۴۰۴.",
    } as Localized,
    filters: {
      all: { en: "All", ar: "الكل", fa: "همه" },
      reality: { en: "Reality", ar: "الواقع", fa: "واقع‌نما" },
      drama: { en: "Drama", ar: "الدراما", fa: "سریال" },
      documentary: { en: "Documentary", ar: "الوثائقي", fa: "مستند" },
    },
    columns: {
      year: { en: "Year", ar: "السنة", fa: "سال" },
      title: { en: "Title", ar: "العنوان", fa: "عنوان اثر" },
      role: { en: "Role", ar: "الدور", fa: "سمت" },
      format: { en: "Format", ar: "الفورمات", fa: "قالب" },
      episodes: { en: "Eps", ar: "الحلقات", fa: "قسمت / مدت" },
      notes: { en: "Notes", ar: "ملاحظات", fa: "توضیحات" },
    },
    count: { en: "entries", ar: "عمل", fa: "عنوان" } as Localized,
    empty: {
      en: "No works in this category.",
      ar: "لا توجد أعمال في هذا التصنيف.",
      fa: "اثری در این دسته‌بندی ثبت نشده است.",
    } as Localized,
  },
  about: defaultAboutContent,
  notFound: {
    eyebrow: { en: "404 — Page not found", ar: "404 — الصفحة غير موجودة", fa: "۴۰۴ — صفحه پیدا نشد" } as Localized,
    title: { en: "Out of frame.", ar: "خارج الإطار.", fa: "خارج از کادر." } as Localized,
    body: {
      en: "The page you are looking for does not exist. Return to the index to browse the selected works.",
      ar: "الصفحة التي تبحث عنها غير موجودة. عُد إلى الأعمال لتصفح المشاريع المختارة.",
      fa: "نشانی مورد نظر در دسترس نیست. برای مرور آثار برگزیده به صفحه اصلی برگردید.",
    } as Localized,
    cta: { en: "Back to index", ar: "الأعمال", fa: "بازگشت به خانه" } as Localized,
  },
  footer: {
    rights: { en: "All rights reserved.", ar: "جميع الحقوق محفوظة.", fa: "تمامی حقوق محفوظ است." } as Localized,
    madeFor: {
      en: "Formats, drama and documentaries.",
      ar: "فورمات ودراما وأفلام وثائقية.",
      fa: "برنامه‌های واقع‌نما، سریال و مستند.",
    } as Localized,
  },
  a11y: {
    language: { en: "Language", ar: "اللغة", fa: "انتخاب زبان" } as Localized,
    switchLang: { en: "Switch language", ar: "تغيير اللغة", fa: "تغییر زبان" } as Localized,
    openMenu: { en: "Open navigation", ar: "فتح القائمة", fa: "باز کردن منو" } as Localized,
    closeOverlay: { en: "Close overlay", ar: "إغلاق النافذة", fa: "بستن پنجره" } as Localized,
    prev: { en: "Previous project", ar: "المشروع السابق", fa: "پروژه قبلی" } as Localized,
    next: { en: "Next project", ar: "المشروع التالي", fa: "پروژه بعدی" } as Localized,
    jumpTo: { en: "Jump to image", ar: "الانتقال إلى الصورة", fa: "پرش به تصویر" } as Localized,
    pause: { en: "Pause", ar: "إيقاف", fa: "توقف" } as Localized,
  },
};

export type SiteUI = typeof ui;

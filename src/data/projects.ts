import type { Project } from "./types";

export const projects: Project[] = [
  {
    slug: "alderee",
    order: 1,
    category: "reality",
    collection: "formats",
    title: { en: "Alderee", ar: "الدرع", fa: "الدرع" },
    subtitle: {
      en: "Tactical Reality Competition · الدرع",
      ar: "منافسة تكتيكية ميدانية",
      fa: "مستندمسابقه تاکتیکی",
    },
    tagline: {
      en: "Where tactical discipline becomes human drama.",
      ar: "حيث يتحول الانضباط التكتيكي إلى دراما إنسانية.",
      fa: "جایی که نظم میدانی به درام انسانی تبدیل می‌شود.",
    },
    logline: {
      en: "A large-scale Arabic tactical competition format equipping civilian squads with realistic digital field gear to test physical endurance, emotional intelligence, and decision-making under pressure.",
      ar: "فورمات منافسة تكتيكية عربي واسع النطاق يزوّد فرقاً من المدنيين بمعدات ميدانية رقمية تحاكي الواقع لاختبار الجاهزية البدنية والذكاء العاطفي واتخاذ القرار تحت الضغط.",
      fa: "مستندمسابقه‌ای پرتحرک به زبان عربی که گروه‌های شرکت‌کننده را با تجهیزات دیجیتال و شبیه‌سازی واقعی شرایط سخت میدانی به چالش می‌کشد تا آمادگی جسمانی، هوش هیجانی و تصمیم‌گیری در لحظه را محک بزند.",
    },
    description: [
      {
        en: "Designed for Arabic-language broadcast, Alderee places teams inside high-stakes field simulations where physical capability alone is never enough. Every mission tests communication, composure, and collective trust.",
        ar: "صُمم «الدرع» للبث التلفزيوني العربي ليضع الفرق داخل محاكاة ميدانية عالية التوتر حيث لا تكفي القوة البدنية وحدها؛ فكل مهمة تختبر التواصل ورباطة الجأش والثقة الجماعية.",
        fa: "«الدرع» برای مخاطب عرب‌زبان طراحی شده و شرکت‌کنندگان را در موقعیت‌های شبیه‌سازی‌شده‌ای قرار می‌دهد که در آن توان بدنی به‌تنهایی کافی نیست؛ هر مرحله آزمونِ کار تیمی، خونسردی و تصمیم‌گیری درست است.",
      },
      {
        en: "Produced across 45 to 60 episodes with a modular challenge architecture, the format balances cinematic action coverage with intimate character arcs.",
        ar: "أُنتج البرنامج في 45 إلى 60 حلقة بهندسة تحديات مرنة تجمع بين التصوير الحركي السينمائي والمسارات الإنسانية للمتسابقين.",
        fa: "این مجموعه در قالب ۴۵ تا ۶۰ قسمت با طراحی مرحله‌ای چالش‌ها تولید شده و ریتم پرتنش میدانی را با روایت‌های انسانی و شخصیت‌محور پیوند می‌زند.",
      },
    ],
    year: "2020—2022",
    role: {
      en: "Format Creator · Executive Producer",
      ar: "مبتكر فورمات · منتج تنفيذي",
      fa: "طراح فرمت و تهیه‌کننده",
    },
    episodes: { en: "45–60", ar: "45–60", fa: "۴۵ تا ۶۰ قسمت" },
    duration: { en: "50 min", ar: "50 دقيقة", fa: "۵۰ دقیقه" },
    format: {
      en: "Tactical Reality Competition",
      ar: "منافسة تكتيكية واقع-نما",
      fa: "مستندمسابقه میدانی",
    },
    broadcast: {
      en: "Arabic Regional Broadcast & Streaming",
      ar: "البث والمنصات العربية",
      fa: "پخش منطقه‌ای و پلتفرم‌های عربی",
    },
    mechanics: [
      {
        label: {
          en: "Digital Field Simulation",
          ar: "المحاكاة الرقمية",
          fa: "شبیه‌سازی دیجیتال",
        },
        text: {
          en: "Professional tactical gear and live telemetry create authentic combat-style tension safely.",
          ar: "تجهيزات تكتيكية رقمية متكاملة توفر محاكاة واقعية للظروف الميدانية الصعبة.",
          fa: "بهره‌گیری از تجهیزات دیجیتال حرفه‌ای برای بازسازی دقیق شرایط سخت میدانی.",
        },
      },
      {
        label: {
          en: "Squad Leadership",
          ar: "قيادة الفريق",
          fa: "رهبری و کار تیمی",
        },
        text: {
          en: "Success depends on emotional intelligence, role coordination, and split-second judgment.",
          ar: "النجاح يعتمد على الذكاء العاطفي وتنسيق الأدوار وسرعة اتخاذ القرار الصائب.",
          fa: "موفقیت هر تیم به هوش هیجانی، تقسیم نقش و تصمیم‌گیری به‌موقع گره خورده است.",
        },
      },
      {
        label: {
          en: "Episodic Escalation",
          ar: "تصاعد التحديات",
          fa: "طراحی مرحله‌ای",
        },
        text: {
          en: "Each episode introduces a self-contained tactical mission with escalating physical and mental stakes.",
          ar: "تقدم كل حلقة تحدياً ميدانياً مستقلاً تتصاعد فيه الرهانات البدنية والذهنية.",
          fa: "در هر قسمت چالشی تازه با پیچیدگی جسمی و ذهنی فزاینده پیش روی تیم‌ها قرار می‌گیرد.",
        },
      },
    ],
    impact: [
      {
        value: { en: "45–60", ar: "45–60", fa: "۴۵–۶۰" },
        label: { en: "Episodes", ar: "حلقة", fa: "قسمت" },
      },
      {
        value: { en: "50′", ar: "50′", fa: "۵۰ دقیقه" },
        label: { en: "Per Episode", ar: "مدة الحلقة", fa: "مدت هر قسمت" },
      },
      {
        value: { en: "Arabic", ar: "عربي", fa: "عربی" },
        label: { en: "Original Production", ar: "إنتاج أصلي", fa: "تولید منطقه‌ای" },
      },
    ],
    festivals: [],
    stills: [
      {
        en: "Command perimeter at dawn",
        ar: "محيط القيادة عند الفجر",
        fa: "خط مقدم تمرین در سپیده‌دم",
      },
      {
        en: "Tactical briefing before deployment",
        ar: "الإحاطة التكتيكية قبل المهمة",
        fa: "توجیه عملیاتی پیش از شروع مرحله",
      },
      {
        en: "Field communication under pressure",
        ar: "التواصل الميداني تحت الضغط",
        fa: "هماهنگی تیمی در میانه چالش",
      },
      {
        en: "Obstacle breach sequence",
        ar: "اجتياز العوائق الميدانية",
        fa: "عبور از موانع میدانی",
      },
      {
        en: "Squad debrief after mission",
        ar: "تقييم الفريق بعد المهمة",
        fa: "جمع‌بندی و ارزیابی پایان مرحله",
      },
    ],
  },
  {
    slug: "ziyafet",
    order: 2,
    category: "reality",
    collection: "formats",
    title: { en: "Ziyafet", ar: "ضیافت", fa: "ضیافت" },
    subtitle: {
      en: "Cross-Border Cultural Reality · ضیافت",
      ar: "واقع ثقافي عابر للحدود",
      fa: "مستند واقع‌نمای سفر و دیپلماسی فرهنگی",
    },
    tagline: {
      en: "Travel dissolves prejudice when a neighbour opens their door.",
      ar: "السفر يبدّد الصور النمطية حين يفتح الجار بابه.",
      fa: "سفر، حلال ذهنیت‌های غلط است وقتی میهمانِ خانه همسایه می‌شوی.",
    },
    logline: {
      en: "Two socially and culturally active families from one country travel as guests of a prominent public figure in a neighboring nation, experiencing everyday life through host-designed cultural challenges.",
      ar: "عائلتان فاعلتان ثقافياً واجتماعياً من بلد واحد تحلّان ضيفتين على شخصية بارزة في بلد مجاور، في رحلة تجريبية يصمم فيها المضيف تحديات ومنافسات ممتعة للتعريف ببلده.",
      fa: "دو خانواده فعال فرهنگی و اجتماعی از یک کشور، میهمان یک چهره شاخص در کشور همسایه می‌شوند؛ سفری تجربی که میزبان با طراحی چالش‌ها و رقابت‌های سرگرم‌کننده، لایه‌های واقعی فرهنگ و جامعه خود را معرفی می‌کند.",
    },
    description: [
      {
        en: "Ziyafet takes viewers beyond tourist postcards into the living rooms, neighborhoods, and traditions of neighboring countries that rarely receive fair cultural coverage.",
        ar: "يأخذ «ضيافت» المشاهدين بعيداً عن البطاقات السياحية التقليدية إلى قلب البيوت والأحياء والتقاليد في بلدان مجاورة قلّما تُرى من الداخل.",
        fa: "«ضیافت» مخاطب را از ویترین‌های توریستی فراتر می‌برد و به بطن زندگی روزمره، محله‌ها و فرهنگ کشورهایی می‌برد که کمتر فرصت تجربه بی‌واسطه آن‌ها وجود دارد.",
      },
      {
        en: "Guided by a well-known local host and supported by the production crew, the visiting families compete in playful, immersive tasks that turn cultural discovery into warm, unscripted television.",
        ar: "بمرافقة مضيف محلي بارز ودعم فريق الإنتاج، تخوض العائلتان تحديات تفاعلية تحوّل الاكتشاف الثقافي إلى تجربة تلفزيونية دافئة وعفوية.",
        fa: "میزبان سرشناس با همراهی گروه سازنده، مسابقه‌ها و تجربه‌هایی بومی طراحی می‌کند تا دو خانواده میهمان در زمانی محدود، زیست واقعی مردم آن سرزمین را لمس کنند.",
      },
    ],
    year: "2022—2024",
    role: { en: "Executive Producer", ar: "منتج تنفيذي", fa: "تهیه‌کننده" },
    episodes: { en: "10", ar: "10", fa: "۱۰ قسمت" },
    duration: { en: "48 min", ar: "48 دقيقة", fa: "۴۸ دقیقه" },
    format: {
      en: "Cross-Border Cultural Reality",
      ar: "واقع سفر وتبادل ثقافي",
      fa: "مستند واقع‌نما",
    },
    broadcast: {
      en: "Regional Networks · 2022—2024",
      ar: "شبكات إقليمية · 2022—2024",
      fa: "آماده پخش از شبکه‌های منطقه",
    },
    mechanics: [
      {
        label: {
          en: "The Celebrity Host",
          ar: "المضيف البارز",
          fa: "میزبان شاخص",
        },
        text: {
          en: "A respected cultural figure welcomes two visiting families and curates their journey from the inside.",
          ar: "شخصية ثقافية معروفة تستقبل العائلتين وتقود رحلتهما من قلب المجتمع المحلي.",
          fa: "یک چهره شناخته‌شده از کشور مقصد، میزبانی و روایت بومی سفر را بر عهده می‌گیرد.",
        },
      },
      {
        label: {
          en: "Two-Family Dynamic",
          ar: "تفاعل العائلتين",
          fa: "رقابت دو خانواده",
        },
        text: {
          en: "Two culturally active households share discoveries while competing in lighthearted local challenges.",
          ar: "عائلتان نشطتان تتشاركان الاكتشاف وتتنافسان في تحديات ثقافية خفيفة وممتعة.",
          fa: "دو خانواده فعال اجتماعی هم‌زمان با هم‌سفری، در چالش‌های فرهنگی با یکدیگر رقابت می‌کنند.",
        },
      },
      {
        label: {
          en: "Beyond Stereotypes",
          ar: "كسر الصور النمطية",
          fa: "تجربه زیست بطنی",
        },
        text: {
          en: "Every task immerses guests in authentic neighborhoods, crafts, and everyday hospitality.",
          ar: "كل مهمة تضع الضيوف في قلب الأحياء الحقيقية والحِرف وكرم الضيافة اليومي.",
          fa: "طراحی چالش‌ها بر پایه معاشرت واقعی با مردم محلی و تجربه فضاهای کمتر دیده‌شده جامعه است.",
        },
      },
    ],
    impact: [
      {
        value: { en: "10", ar: "10", fa: "۱۰" },
        label: { en: "Episodes", ar: "حلقات", fa: "قسمت" },
      },
      {
        value: { en: "480′", ar: "480′", fa: "۴۸۰ دقیقه" },
        label: { en: "Total Runtime", ar: "إجمالي المدة", fa: "مجموع زمان تولید" },
      },
      {
        value: { en: "Cross-Border", ar: "عابر للحدود", fa: "میان‌فرهنگی" },
        label: {
          en: "Cultural Format",
          ar: "فورمات ثقافي",
          fa: "سفر و دیپلماسی فرهنگی",
        },
      },
    ],
    festivals: [],
    stills: [
      {
        en: "Arrival in the host city",
        ar: "الوصول إلى المدينة المضيفة",
        fa: "ورود دو خانواده به شهر میزبان",
      },
      {
        en: "The host's first cultural challenge",
        ar: "أول تحدٍّ ثقافي من المضيف",
        fa: "نخستین چالش طراحی‌شده توسط میزبان",
      },
      {
        en: "In the heart of the old bazaar",
        ar: "في قلب السوق القديم",
        fa: "گشت‌وگذار و رقابت در بافت سنتی شهر",
      },
      {
        en: "Shared evening table",
        ar: "مائدة المساء المشتركة",
        fa: "ضیافت شام و گفت‌وگوی صمیمی",
      },
      {
        en: "Farewell across borders",
        ar: "وداع عابر للحدود",
        fa: "جمع‌بندی سفر و خداحافظی",
      },
    ],
  },
  {
    slug: "mr-judge",
    order: 3,
    category: "drama",
    collection: "formats",
    title: { en: "Mr. Judge", ar: "السيد القاضي", fa: "آقای قاضی" },
    subtitle: {
      en: "Courtroom Drama Series · آقای قاضی",
      ar: "مسلسل دراما قضائية",
      fa: "سریال درام دادگاهی",
    },
    tagline: {
      en: "Two real-life disputes per episode. One bench where truth is weighed.",
      ar: "قضيتان واقعيتان في كل حلقة، ومنصة واحدة يُوزن فيها الحق.",
      fa: "دو پرونده واقعی در هر قسمت؛ روایتی بی‌واسطه از عدالت و قضاوت.",
    },
    logline: {
      en: "A 42-episode courtroom drama presenting two distinct civil or criminal disputes in every episode—from theft and breach of trust to verbal abuse—as plaintiffs and defendants argue their case before the judge.",
      ar: "دراما قضائية من 42 حلقة تعرض في كل حلقة قضيتين منفصلتين تماماً، مدنية أو جنائية، حيث يعرض المدعي والمدعى عليه حججهما أمام القاضي قبل صدور الحكم.",
      fa: "مجموعه‌ای ۴۲ قسمتی در ژانر درام دادگاهی که در هر قسمت دو پرونده کاملاً مجزای حقوقی یا کیفری—از سرقت و خیانت در امانت تا نزاع و آزار کلامی—را پیش روی قاضی به تصویر می‌کشد.",
    },
    description: [
      {
        en: "Shot with documentary-like immediacy inside a realistic courtroom setting, Mr. Judge avoids theatrical melodrama in favor of sharp dialogue, legal clarity, and recognizable human conflict.",
        ar: "صُوّر «السيد القاضي» بواقعية تقترب من الوثائقي داخل قاعة محكمة حقيقية، مبتعداً عن الميلودراما لصالح حوار حاد ووضوح قانوني وصراعات إنسانية مألوفة.",
        fa: "«آقای قاضی» با پرهیز از اغراق‌های مرسوم تلویزیونی و با تکیه بر دیالوگ‌های دقیق و فضای واقعی دادگاه، مخاطب را در جایگاه ناظر و داور پرونده‌های ملموس اجتماعی قرار می‌دهد.",
      },
      {
        en: "The series became a breakout broadcast and digital phenomenon, averaging over 800,000 views per episode online and becoming a widely shared educational reference among practicing lawyers.",
        ar: "حقق المسلسل نجاحاً جماهيرياً ورقمياً لافتاً بمتوسط يتجاوز 800 ألف مشاهدة لكل حلقة، وأصبح مرجعاً يتداوله المحامون للتوعية القانونية.",
        fa: "این سریال علاوه بر استقبال گسترده در پخش تلویزیونی، در فضای مجازی و یوتیوب به میانگین بیش از ۸۰۰ هزار بازدید برای هر ویدیو دست یافت و بارها توسط وکلای دادگستری برای آموزش نکات حقوقی بازنشر شد.",
      },
    ],
    year: "2020—2022",
    role: { en: "Executive Producer", ar: "منتج تنفيذي", fa: "تهیه‌کننده" },
    episodes: { en: "42", ar: "42", fa: "۴۲ قسمت" },
    duration: { en: "45 min", ar: "45 دقيقة", fa: "۴۵ دقیقه" },
    format: {
      en: "Scripted Courtroom Drama",
      ar: "دراما محاكم",
      fa: "سریال داستانی",
    },
    broadcast: {
      en: "National Primetime & Digital (800K+ Avg. Views)",
      ar: "البث الرئيسي والمنصات الرقمية (+800 ألف مشاهدة)",
      fa: "پخش سراسری و یوتیوب (میانگین +۸۰۰ هزار بازدید)",
    },
    mechanics: [
      {
        label: {
          en: "Dual-Case Structure",
          ar: "بنية القضيتين",
          fa: "ساختار دوپرونده‌ای",
        },
        text: {
          en: "Every 45-minute episode resolves two completely independent civil or criminal cases.",
          ar: "تتناول كل حلقة قضيتين مستقلتين تماماً بين الشكاوى الجنائية والدعاوى المدنية.",
          fa: "در هر قسمت ۴۵ دقیقه‌ای دو پرونده کاملاً مستقل حقوقی و کیفری بررسی و مختومه می‌شود.",
        },
      },
      {
        label: {
          en: "Legal Realism",
          ar: "الواقعية القانونية",
          fa: "مستندنگاری حقوقی",
        },
        text: {
          en: "Cases reflect everyday disputes—breach of trust, property, assault, and defamation—grounded in real procedure.",
          ar: "تعكس القضايا نزاعات الحياة اليومية كخيانة الأمانة والاعتداء والسبّ وفق إجراءات قضائية دقيقة.",
          fa: "موضوع پرونده‌ها برگرفته از دعاوی واقعی مردم و منطبق بر آیین دادرسی و زبان دقیق حقوقی است.",
        },
      },
      {
        label: {
          en: "Viral Digital Reach",
          ar: "الانتشار الرقمي",
          fa: "جریان‌سازی دیجیتال",
        },
        text: {
          en: "Self-contained case segments drove 800K+ average views per video and organic legal commentary.",
          ar: "ساهمت المقاطع المستقلة لكل قضية في تحقيق أكثر من 800 ألف مشاهدة وسطياً لكل فيديو.",
          fa: "برش‌های مستقل هر دادگاه باعث شد ویدیوهای برنامه میانگین بالای ۸۰۰ هزار بازدید ثبت کنند.",
        },
      },
    ],
    impact: [
      {
        value: { en: "42", ar: "42", fa: "۴۲" },
        label: { en: "Episodes", ar: "حلقة", fa: "قسمت" },
      },
      {
        value: { en: "800K+", ar: "+800 ألف", fa: "+۸۰۰ هزار" },
        label: {
          en: "Avg. Views per Video",
          ar: "متوسط المشاهدات",
          fa: "میانگین بازدید هر ویدیو",
        },
      },
      {
        value: { en: "1,890′", ar: "1,890′", fa: "۱۸۹۰ دقیقه" },
        label: { en: "Total Broadcast", ar: "إجمالي البث", fa: "مجموع زمان تولید" },
      },
    ],
    festivals: [],
    stills: [
      {
        en: "The judge takes the bench",
        ar: "القاضي يعتلي المنصة",
        fa: "آغاز جلسه دادگاه در حضور قاضی",
      },
      {
        en: "Plaintiff and defendant testimony",
        ar: "شهادة المدعي والمدعى عليه",
        fa: "طرح ادعا و دفاع طرفین پرونده",
      },
      {
        en: "Examining the evidence",
        ar: "فحص الأدلة والوثائق",
        fa: "بررسی مستندات و ادله در دادگاه",
      },
      {
        en: "A tense courtroom cross-examination",
        ar: "مواجهة حادة داخل القاعة",
        fa: "لحظه مواجهه شاکی و متشاکی",
      },
      {
        en: "Delivering the final verdict",
        ar: "النطق بالحكم النهائي",
        fa: "صدور رأی و پایان دادرسی",
      },
    ],
  },
  {
    slug: "our-home",
    order: 4,
    category: "reality",
    collection: "formats",
    title: { en: "Our Home", ar: "بيتنا", fa: "خانه ما" },
    subtitle: {
      en: "Lifestyle & Household Economy Reality · خانه ما",
      ar: "واقع أسلوب الحياة واقتصاد الأسرة",
      fa: "مستندمسابقه سبک زندگی و اقتصاد خانواده",
    },
    tagline: {
      en: "Every household is shaped by the choices it makes.",
      ar: "حياة كل أسرة هي ثمرة اختياراتها اليومية.",
      fa: "شرایط امروز هر خانواده، محصول انتخاب‌های دیروز اوست.",
    },
    logline: {
      en: "A hit returning lifestyle competition (Seasons 9–14) showing how small, practical shifts in household spending and consumption habits transform family satisfaction.",
      ar: "برنامج واقع ناجح (المواسم 9 إلى 14) يكشف كيف تصنع التغييرات الصغيرة في إدارة نفقات الأسرة وأنماط الاستهلاك فارقاً حقيقياً في جودة الحياة.",
      fa: "فصل‌های نهم تا چهاردهم از پرمخاطب‌ترین ریلیتی‌شوی سبک زندگی تلویزیون که نشان می‌دهد اصلاحات کوچک در الگوی مصرف و مدیریت هزینه‌های خانواده چگونه رضایت از زندگی را متحول می‌کند.",
    },
    description: [
      {
        en: "Built around the golden keyword 'Choice', Our Home enters real households across diverse cities—from Bushehr to Zahedan—without scripts or artificial drama.",
        ar: "يرتكز «بيتنا» على كلمة السر الذهبية «الاختيار»، ويدخل بيوتاً حقيقية في مدن متنوعة من بوشهر إلى زاهدان من دون سيناريو مسبق.",
        fa: "«خانه ما» با تکیه بر کلیدواژه «انتخاب»، وارد خانه‌های واقعی در شهرهای مختلف ایران—از بوشهر تا زاهدان—می‌شود تا پیامد مثبت و منفی هر تصمیم اقتصادی را در زندگی روزمره نشان دهد.",
      },
      {
        en: "Producing 50 episodes across six returning seasons (within a 120-episode flagship franchise), the series turned everyday budgeting into warm, relatable primetime viewing.",
        ar: "بإنتاج 50 حلقة عبر ستة مواسم متتالية (ضمن سلسلة كبرى من 120 حلقة)، حوّل البرنامج تدبير ميزانية الأسرة إلى مشاهدة عائلية قريبة من الناس.",
        fa: "تولید ۵۰ قسمت در شش فصل متوالی (در ادامه برند ۱۲۰ قسمتی خانه ما) این مجموعه را به یکی از صمیمی‌ترین و پربیننده‌ترین فرمت‌های خانوادگی تبدیل کرد.",
      },
    ],
    year: "2020—2025",
    role: { en: "Executive Producer", ar: "منتج تنفيذي", fa: "تهیه‌کننده" },
    episodes: {
      en: "50 (Seasons 9–14)",
      ar: "50 (المواسم 9–14)",
      fa: "۵۰ قسمت (فصول ۹ تا ۱۴)",
    },
    duration: { en: "45 min", ar: "45 دقيقة", fa: "۴۵ دقیقه" },
    format: {
      en: "Lifestyle Reality Competition",
      ar: "مسابقة واقع أسلوب حياة",
      fa: "مستندمسابقه سبک زندگی",
    },
    broadcast: {
      en: "National Primetime & VOD",
      ar: "البث الوطني والمنصات الرقمية",
      fa: "پخش از شبکه‌های سراسری و پلتفرم‌ها",
    },
    mechanics: [
      {
        label: {
          en: "The Power of Choice",
          ar: "قوة الاختيار",
          fa: "کلیدواژه انتخاب",
        },
        text: {
          en: "Families track real expenses and see immediately how small spending habits compound over a month.",
          ar: "تراقب العائلات نفقاتها الحقيقية لترى كيف تتراكم القرارات الصغيرة خلال شهر واحد.",
          fa: "خانواده‌ها با ثبت واقعی هزینه‌ها می‌بینند که هر انتخاب کوچک چه اثری بر آرامش خانه دارد.",
        },
      },
      {
        label: {
          en: "Regional Diversity",
          ar: "التنوع الجغرافي",
          fa: "تنوع اقلیمی و شهری",
        },
        text: {
          en: "Each season explores a different city and local culture, keeping the format fresh across 14 seasons.",
          ar: "يستكشف كل موسم مدينة وثقافة محلية مختلفة، ما يجدد روح الفورمات عبر مواسمه.",
          fa: "هر فصل در یکی از شهرهای ایران (مانند بوشهر و زاهدان) با فرهنگ بومی همان منطقه روایت می‌شود.",
        },
      },
      {
        label: {
          en: "Zero-Script Authenticity",
          ar: "عفوية بلا سيناريو",
          fa: "روایت بی‌واسطه",
        },
        text: {
          en: "Real households manage real budgets on camera with warmth, humor, and practical takeaways.",
          ar: "عائلات حقيقية تدير ميزانياتها أمام الكاميرا بعفوية ودفء وحلول عملية قابلة للتطبيق.",
          fa: "بدون هیچ سناریوی از پیش نوشته‌شده، خانواده‌ها در شرایط واقعی با چالش‌ها روبه‌رو می‌شوند.",
        },
      },
    ],
    impact: [
      {
        value: { en: "50", ar: "50", fa: "۵۰" },
        label: {
          en: "Produced Episodes (S9–14)",
          ar: "حلقة منتجة (المواسم 9–14)",
          fa: "قسمت تولیدشده (فصول ۹ تا ۱۴)",
        },
      },
      {
        value: { en: "2,250′", ar: "2,250′", fa: "۲۲۵۰ دقیقه" },
        label: { en: "Broadcast Runtime", ar: "إجمالي البث", fa: "مجموع زمان پخش" },
      },
      {
        value: { en: "14", ar: "14", fa: "۱۴" },
        label: { en: "Franchise Seasons", ar: "موسماً للسلسلة", fa: "فصل پخش موفق" },
      },
    ],
    festivals: [],
    stills: [
      {
        en: "A Bushehr coastal household",
        ar: "عائلة ساحلية في بوشهر",
        fa: "خانواده شرکت‌کننده در فصل بوشهر",
      },
      {
        en: "Planning the monthly family budget",
        ar: "تخطيط ميزانية الأسرة الشهرية",
        fa: "برنامه‌ریزی و گفت‌وگو بر سر هزینه‌های خانه",
      },
      {
        en: "Zahedan season family portrait",
        ar: "لقطة عائلية من موسم زاهدان",
        fa: "قاب خانوادگی در فصل چهاردهم (زاهدان)",
      },
      {
        en: "Everyday shopping choices",
        ar: "اختيارات التسوق اليومية",
        fa: "تصمیم‌گیری‌های روزمره در خرید و مصرف",
      },
      {
        en: "Season finale gathering",
        ar: "لقاء ختام الموسم",
        fa: "جمع‌بندی و اعلام نتایج پایان فصل",
      },
    ],
  },
  {
    slug: "lets-build",
    order: 5,
    category: "reality",
    collection: "formats",
    title: { en: "Let's Build", ar: "لنبنِ معاً", fa: "بریم بسازیم" },
    subtitle: {
      en: "Constructive Reality & Social Entrepreneurship · بریم بسازیم",
      ar: "واقع البناء وريادة الأعمال المجتمعية",
      fa: "مستند واقع‌نمای سازندگی و کارآفرینی",
    },
    tagline: {
      en: "Four builders, one mobile workshop van, and a village ready to rise.",
      ar: "أربعة شباب، وحافلة ورشة متنقلة، وقرية تستعد للنهوض.",
      fa: "بهانه‌ای برای بهتر شدن؛ چهار جوان، یک ونِ کارگاهی و آبادانی یک روستا.",
    },
    logline: {
      en: "A constructive reality series following four core hosts and their custom-built camper van as they travel to underserved rural regions to solve civic, cultural, and entrepreneurial challenges alongside local residents.",
      ar: "برنامج واقع بنّاء يرافق أربعة مقدمين وحافلتهم المجهزة كغرفة عمليات وورشة متنقلة في رحلاتهم إلى المناطق الريفية لحل المشكلات العمرانية والثقافية بمشاركة الأهالي.",
      fa: "مجموعه‌ای واقع‌نما با محوریت کارآفرینی، کار گروهی و مشارکت مردمی که در هر فصل همراه با چهار شخصیت اصلی و خودروی مخصوصشان، برای حل مشکلات عمرانی و فرهنگی به یکی از مناطق کشور سفر می‌کند.",
    },
    description: [
      {
        en: "Starting in Khaveh village near Varamin, Let's Build turns community development into an uplifting, hands-on adventure powered by teamwork, local participation, and creative problem-solving.",
        ar: "انطلاقاً من قرية خاوه قرب ورامين، يحوّل «لنبنِ معاً» تنمية المجتمعات المحلية إلى مغامرة ميدانية ملهمة تقوم على العمل الجماعي والمبادرة.",
        fa: "«بریم بسازیم» از روستای خاوه در شهرستان ورامین آغاز شد و نشان داد چگونه می‌توان با خلاقیت و همراه کردن مردم محلی، گره‌های عمرانی و فرهنگی یک منطقه را باز کرد.",
      },
      {
        en: "A fifth central character is the custom Let's Build van itself—serving simultaneously as the crew's safe haven, tool workshop, and mobile brainstorming studio.",
        ar: "الشخصية الخامسة في البرنامج هي حافلة «لنبنِ معاً» نفسها، التي تعمل كمسكن آمن للفريق ومخزن للأدوات وغرفة عصف ذهني متنقلة.",
        fa: "یکی از شخصیت‌های اصلی برنامه، خودروی مخصوص «بریم بسازیم» است؛ فضایی که هم پناهگاه استراحت گروه است، هم انبار ابزار کار و هم اتاق فکر سیار بچه‌ها.",
      },
    ],
    year: "2019—2021",
    role: { en: "Executive Producer", ar: "منتج تنفيذي", fa: "تهیه‌کننده" },
    episodes: { en: "24", ar: "24", fa: "۲۴ قسمت" },
    duration: { en: "45 min", ar: "45 دقيقة", fa: "۴۵ دقیقه" },
    format: {
      en: "Constructive Reality",
      ar: "برنامج واقع بنّاء",
      fa: "مستند واقع‌نما",
    },
    broadcast: {
      en: "National TV & VOD · 2019—2021",
      ar: "التلفزيون والمنصات الرقمية · 2019—2021",
      fa: "شبکه سه، مستند و پلتفرم‌های نمایشی",
    },
    mechanics: [
      {
        label: {
          en: "The Mobile Studio Van",
          ar: "الحافلة الورشة",
          fa: "خودروی کارگاهی سیار",
        },
        text: {
          en: "A custom-outfitted camper acts as living quarters, tool bay, and strategy room on the road.",
          ar: "حافلة مجهزة بالكامل تجمع بين السكن ومخزن المعدات وغرفة التخطيط الميداني.",
          fa: "ون اختصاصی برنامه نقش هم‌زمان استراحتگاه، انبار ابزار و اتاق جلسات تیم را دارد.",
        },
      },
      {
        label: {
          en: "Grassroots Mobilization",
          ar: "المشاركة المجتمعية",
          fa: "جلب مشارکت مردمی",
        },
        text: {
          en: "Every project succeeds by activating local talent and entrepreneurship rather than top-down aid.",
          ar: "ينجح كل مشروع عبر تفعيل طاقات الأهالي وريادة الأعمال المحلية.",
          fa: "محور اصلی کار، همراه کردن اهالی منطقه و شکوفایی کارآفرینی بومی است.",
        },
      },
      {
        label: {
          en: "Tangible Legacy",
          ar: "أثر ملموس",
          fa: "نتیجه عینی و ماندگار",
        },
        text: {
          en: "Each season leaves behind completed civic and cultural infrastructure used daily by residents.",
          ar: "يترك كل موسم منشآت عمرانية وثقافية مكتملة يلمس الأهالي أثرها يومياً.",
          fa: "در پایان هر فصل، یک پروژه عمرانی یا فرهنگی واقعی به بهره‌برداری می‌رسد.",
        },
      },
    ],
    impact: [
      {
        value: { en: "24", ar: "24", fa: "۲۴" },
        label: { en: "Episodes", ar: "حلقة", fa: "قسمت" },
      },
      {
        value: { en: "990′", ar: "990′", fa: "۹۹۰ دقیقه" },
        label: { en: "Broadcast Runtime", ar: "إجمالي البث", fa: "مجموع زمان تولید" },
      },
      {
        value: { en: "Selected", ar: "مختار", fa: "منتخب" },
        label: {
          en: "6th Jahadgaran Festival",
          ar: "مهرجان جهادغران السادس",
          fa: "ششمین جشنواره جهادگران",
        },
      },
    ],
    festivals: [
      {
        en: "6th Jahadgaran National Festival — Official Selection",
        ar: "مهرجان جهادغران السادس — اختيار رسمي",
        fa: "منتخب ششمین جشنواره جهادگران",
      },
    ],
    stills: [
      {
        en: "The custom Let's Build van on the road",
        ar: "حافلة «لنبنِ معاً» على الطريق",
        fa: "خودروی اختصاصی بریم بسازیم در مسیر روستا",
      },
      {
        en: "Brainstorming inside the mobile studio",
        ar: "جلسة تخطيط داخل الحافلة",
        fa: "جلسه اتاق فکر در خودروی سیار",
      },
      {
        en: "Working side by side with villagers",
        ar: "العمل جنباً إلى جنب مع الأهالي",
        fa: "همدلی و کار گروهی با مردم منطقه",
      },
      {
        en: "Construction milestone in Khaveh",
        ar: "مرحلة البناء في قرية خاوه",
        fa: "پیشرفت پروژه عمرانی در روستای خاوه",
      },
      {
        en: "Community celebration at completion",
        ar: "احتفال الأهالي بإنجاز المشروع",
        fa: "جشن پایان کار و بهره‌برداری با اهالی",
      },
    ],
  },
  {
    slug: "bad-safar",
    order: 6,
    category: "reality",
    collection: "international",
    title: { en: "Bad Safar", ar: "بدسفر", fa: "بدسفر" },
    subtitle: {
      en: "Competitive Travel Reality · بدسفر",
      ar: "مسابقة واقع سفر ومغامرة",
      fa: "ریلیتی‌شوی سفر و مسابقه",
    },
    tagline: {
      en: "No itinerary. Unknown destinations. Your rival writes your challenges.",
      ar: "بلا خطة مسبقة، ووجهات مجهولة، والخصم هو من يصمم تحدياتك.",
      fa: "هیچ چیز از قبل تعیین نشده؛ مقصد مجهول است و رقیب برایت چالش می‌سازد.",
    },
    logline: {
      en: "Two three-person teams from different cities enter an unfamiliar city for five days across five landmarks—with zero advance knowledge of their next stop and every challenge designed by the opposing team.",
      ar: "فريقان من ثلاثـة أشخاص من مدينتين مختلفتين يدخلان مدينة جديدة لخمسة أيام عبر خمس نقاط سياحية، من دون معرفة مسبقة بالوجهة التالية، حيث يصمم كل فريق تحديات الفريق المنافس.",
      fa: "دو گروه سه‌نفره از دو شهر متفاوت وارد شهری جدید می‌شوند تا طی پنج روز در پنج نقطه گردشگری رقابت کنند؛ بدون هیچ اطلاعی از مقصد بعدی و با چالش‌هایی که گروه رقیب طراحی می‌کند.",
    },
    description: [
      {
        en: "Bad Safar merges tourism with high-tempo game mechanics, putting both contestants and viewers inside an unpredictable journey where local culture and improvisation decide the winner.",
        ar: "يدمج «بدسفر» السياحة بآليات اللعب السريعة، ليضع المتسابقين والمشاهدين في قلب رحلة غير متوقعة تحسمها سرعة البديهة واكتشاف الثقافة المحلية.",
        fa: "«بدسفر» بستر گردشگری و شناخت فرهنگ بومی را با طراحی بازی و مسابقه تلفیق کرده تا مخاطب نیز خود را در دل یک سفر مهیج و غیرقابل پیش‌بینی حس کند.",
      },
      {
        en: "Because nothing is pre-scripted and rivals invent each other's tasks on the spot, every episode generates genuine surprise and street-level discovery.",
        ar: "لأن لا شيء محدداً سلفاً ولأن المنافسين يبتكرون المهام لبعضهم في اللحظة نفسها، تولّد كل حلقة مفاجآت حقيقية واكتشافات عفوية.",
        fa: "از آنجا که هیچ مسیری از پیش تعیین نشده و هر گروه در لحظه برای گروه مقابل مسئله طراحی می‌کند، تعلیق و غافلگیری تا آخرین لحظه حفظ می‌شود.",
      },
    ],
    year: "2020—2022",
    role: { en: "Executive Producer", ar: "منتج تنفيذي", fa: "تهیه‌کننده" },
    episodes: { en: "10", ar: "10", fa: "۱۰ قسمت" },
    duration: { en: "51 min", ar: "51 دقيقة", fa: "۵۱ دقیقه" },
    format: {
      en: "Competitive Travel Reality",
      ar: "مسابقة واقع سفر",
      fa: "مستندمسابقه گردشگری",
    },
    broadcast: {
      en: "National TV & YouTube · 2020—2022",
      ar: "التلفزيون واليوتيوب · 2020—2022",
      fa: "شبکه نسیم و یوتیوب",
    },
    mechanics: [
      {
        label: {
          en: "Blind Destinations",
          ar: "وجهات مجهولة",
          fa: "مقصدهای نامعلوم",
        },
        text: {
          en: "Teams never know where they are heading until the moment they arrive at each of the five city stops.",
          ar: "لا يعرف المتسابقون وجهتهم التالية إلا لحظة وصولهم إلى كل نقطة من النقاط الخمس.",
          fa: "شرکت‌کنندگان تا لحظه ورود به هر منطقه، نمی‌دانند مقصد بعدی سفر کجاست.",
        },
      },
      {
        label: {
          en: "Rival-Designed Tasks",
          ar: "تحديات يصممها الخصم",
          fa: "چالش‌سازی گروه مقابل",
        },
        text: {
          en: "Each three-person squad invents the puzzles and cultural tasks their opponents must complete.",
          ar: "يصمم كل فريق التحديات والمسائل التي يتعين على الفريق المنافس إنجازها.",
          fa: "چالش‌ها و معماهای هر گروه را نه مجری، بلکه گروه رقیب طراحی می‌کند.",
        },
      },
      {
        label: {
          en: "5 Days · 5 Landmarks",
          ar: "5 أيام · 5 معالم",
          fa: "۵ روز در ۵ نقطه",
        },
        text: {
          en: "Five consecutive days across five distinct cultural and natural sites test stamina and wit.",
          ar: "خمسة أيام متتالية عبر خمسة معالم سياحية وثقافية تختبر التحمل وسرعة التصرف.",
          fa: "رقابت فشرده در پنج نقطه متفاوت شهری و طبیعی با محوریت فرهنگ و جغرافیای مقصد.",
        },
      },
    ],
    impact: [
      {
        value: { en: "10", ar: "10", fa: "۱۰" },
        label: { en: "Episodes", ar: "حلقات", fa: "قسمت" },
      },
      {
        value: { en: "510′", ar: "510′", fa: "۵۱۰ دقیقه" },
        label: { en: "Total Runtime", ar: "إجمالي المدة", fa: "مجموع زمان تولید" },
      },
      {
        value: { en: "5×5", ar: "5×5", fa: "۵×۵" },
        label: {
          en: "Days & City Stops",
          ar: "أيام ومحطات",
          fa: "روز و نقطه گردشگری",
        },
      },
    ],
    festivals: [],
    stills: [
      {
        en: "Two rival squads arrive in a new city",
        ar: "وصول الفريقين المتنافسين إلى مدينة جديدة",
        fa: "ورود دو گروه سه‌نفره به شهر مقصد",
      },
      {
        en: "Opening the sealed destination clue",
        ar: "فتح ظرف الوجهة المجهولة",
        fa: "باز کردن پاکت مقصد ناشناخته",
      },
      {
        en: "Designing a challenge for the rival team",
        ar: "تصميم تحدٍّ للفريق المنافس",
        fa: "طراحی چالش توسط گروه رقیب",
      },
      {
        en: "Navigating local landmarks on a clock",
        ar: "التنقل بين المعالم تحت ضغط الوقت",
        fa: "تلاش برای عبور از چالش در بافت شهری",
      },
      {
        en: "Final checkpoint showdown",
        ar: "المواجهة عند نقطة الوصول الأخيرة",
        fa: "رقابت نهایی در ایستگاه پنجم",
      },
    ],
  },
  {
    slug: "karsaz",
    order: 7,
    category: "reality",
    collection: "international",
    title: {
      en: "Karsaz & Karouya",
      ar: "كار ساز وكارويا",
      fa: "کارساز و کارویا",
    },
    subtitle: {
      en: "Entrepreneurship & Elevator-Pitch Formats · کارساز و کارویا",
      ar: "فورمات ريادة الأعمال وعروض المصعد",
      fa: "دو فرمت تلویزیونی کارآفرینی و استارتاپ",
    },
    tagline: {
      en: "From grassroots workshops to a 60-second elevator pitch.",
      ar: "من المشاريع الناشئة الصغيرة إلى عرض الفكرة خلال رحلة مصعد.",
      fa: "از شکوفایی کسب‌وکارهای کوچک تا ارائه ایده دانش‌بنیان در زمان حرکت آسانسور.",
    },
    logline: {
      en: "Two complementary entrepreneurship formats: Karsaz (10 episodes) mentors talented everyday founders lacking capital, while Karouya (20 episodes) challenges knowledge-based startups to pitch their venture in the duration of a single elevator ride.",
      ar: "فورماتان متكاملان لريادة الأعمال: «كار ساز» (10 حلقات) يحتضن أصحاب الأفكار والمواهب العملية، و«كارويا» (20 حلقة) يتحدى الشركات المعرفية لعرض مشروعها خلال مدة ركوب المصعد.",
      fa: "دو فرمت مکمل در حوزه کسب‌وکار: «کارساز» (۱۰ قسمت) برای کشف و هدایت استعدادهای معمولی در راه‌اندازی کسب‌وکارهای کوچک، و «کارویا» (۲۰ قسمت) مسابقه ارائه ایده استارتاپ‌های دانش‌بنیان تنها به اندازه یک سفر با آسانسور.",
    },
    description: [
      {
        en: "In Karsaz (2019), educated young founders with practical ideas—from beekeeping and electronics repair to custom software—receive mentorship and a structured launchpad when capital and know-how are missing.",
        ar: "في «كار ساز» (2019)، يحصل الشباب أصحاب الأفكار العملية—من تربية النحل وصيانة الإلكترونيات إلى تطوير البرمجيات—على الإرشاد والمسار الصحيح لإطلاق مشاريعهم.",
        fa: "در «کارساز» (۱۳۹۸) فرصت شکوفایی برای جوانانی فراهم شد که ایده‌هایی عملی—از پرورش زنبور عسل و تعمیر تجهیزات الکترونیکی تا نوشتن نرم‌افزار—دارند اما سرمایه و مسیر اجرا را نمی‌شناسند.",
      },
      {
        en: "In Karouya (2021), the clock shrinks to an actual elevator ride: founders step in, pitch their knowledge-based business before the doors open, and compete for venture backing.",
        ar: "أما في «كارويا» (2021)، فيُختصر الزمن إلى رحلة مصعد حقيقية: يدخل المؤسس ويعرض مشروعه المعرفي قبل أن تُفتح الأبواب، ليتنافس على الدعم والاستثمار.",
        fa: "در «کارویا» (۱۴۰۰) تمام زمان ارائه به اندازه سوار شدن، حرکت و پیاده شدن از یک آسانسور است؛ مسابقه‌ای پرهیجان برای حمایت از کسب‌وکارهای دانش‌بنیان.",
      },
    ],
    year: "2019—2021",
    role: { en: "Executive Producer", ar: "منتج تنفيذي", fa: "تهیه‌کننده" },
    episodes: {
      en: "30 (10 + 20)",
      ar: "30 (10 + 20)",
      fa: "۳۰ قسمت (۱۰ + ۲۰)",
    },
    duration: { en: "47 min", ar: "47 دقيقة", fa: "۴۷ دقیقه" },
    format: {
      en: "Entrepreneurship & Pitch Competition",
      ar: "منافسة ريادة أعمال وعروض",
      fa: "مستندمسابقه کارآفرینی",
    },
    broadcast: {
      en: "National Primetime · 2019—2021",
      ar: "البث الوطني · 2019—2021",
      fa: "پخش از شبکه‌های یک، مستند و افق",
    },
    mechanics: [
      {
        label: {
          en: "The Elevator Pitch (Karouya)",
          ar: "عرض المصعد (كارويا)",
          fa: "ارائه در آسانسور (کارویا)",
        },
        text: {
          en: "Founders have only the time between entering and exiting a moving elevator to win investor attention.",
          ar: "يملك المؤسس مدة صعود المصعد فقط لإقناع المستثمرين بجدوى مشروعه المعرفي.",
          fa: "زمان ارائه ایده دقیقاً به اندازه سوار شدن و خروج از آسانسور است.",
        },
      },
      {
        label: {
          en: "Hands-On Mentorship (Karsaz)",
          ar: "الإرشاد العملي (كار ساز)",
          fa: "مربی‌گری و استعدادسنجی (کارساز)",
        },
        text: {
          en: "Coaches evaluate real-world skills—from software to craft trades—and guide first-time entrepreneurs.",
          ar: "يقيّم المدربون المهارات العملية ويوجهون رواد الأعمال الجدد خطوة بخطوة.",
          fa: "شناسایی ایده‌های کاربردی و آموزش گام‌به‌گام راه‌اندازی کسب‌وکار به جوانان.",
        },
      },
      {
        label: {
          en: "Dual-Format Ecosystem",
          ar: "منظومة متكاملة",
          fa: "پوشش دو سطح کسب‌وکار",
        },
        text: {
          en: "Together the two shows bridge grassroots small businesses and high-tech knowledge ventures.",
          ar: "يربط البرنامجان معاً بين المشاريع الصغيرة الميدانية والشركات المعرفية الناشئة.",
          fa: "ترکیب مشاغل خرد و مهارت‌محور در کارساز با استارتاپ‌های دانش‌بنیان در کارویا.",
        },
      },
    ],
    impact: [
      {
        value: { en: "30", ar: "30", fa: "۳۰" },
        label: {
          en: "Combined Episodes",
          ar: "حلقة مشتركة",
          fa: "قسمت در دو فرمت",
        },
      },
      {
        value: { en: "2", ar: "2", fa: "۲" },
        label: {
          en: "Original Formats",
          ar: "فورماتان أصليان",
          fa: "فرمت مجزای تلویزیونی",
        },
      },
      {
        value: { en: "60s", ar: "60 ثانية", fa: "۱ آسانسور" },
        label: {
          en: "Elevator Pitch Clock",
          ar: "زمن عرض المصعد",
          fa: "زمان طلایی ارائه",
        },
      },
    ],
    festivals: [],
    stills: [
      {
        en: "Inside the Karouya elevator pitch",
        ar: "داخل مصعد العرض في كارويا",
        fa: "لحظه ارائه ایده داخل آسانسور کارویا",
      },
      {
        en: "Mentors evaluating prototypes in Karsaz",
        ar: "المدربون يقيّمون المشاريع في كار ساز",
        fa: "ارزیابی ایده‌ها توسط مربیان در کارساز",
      },
      {
        en: "Young founders presenting technical skills",
        ar: "رواد أعمال شباب يستعرضون مهاراتهم",
        fa: "معرفی کسب‌وکارهای خرد و مهارتی",
      },
      {
        en: "Investor panel deliberation",
        ar: "مداولات لجنة الاستثمار",
        fa: "داوری و تصمیم‌گیری پنل سرمایه‌گذاران",
      },
      {
        en: "Final pitch stage",
        ar: "منصة العرض النهائي",
        fa: "مرحله نهایی انتخاب طرح‌های برتر",
      },
    ],
  },
  {
    slug: "bride-of-the-flood",
    order: 8,
    category: "documentary",
    collection: "international",
    title: {
      en: "Bride of the Flood",
      ar: "عروس الفيضان",
      fa: "عروس سیل",
    },
    subtitle: {
      en: "Observational Documentary · عروس سیل",
      ar: "فيلم وثائقي رصدي",
      fa: "فیلم مستند",
    },
    tagline: {
      en: "On his wedding day, Alaa leads his village into battle against the flood.",
      ar: "في يوم عرسه، يقود علاء أهل قريته لمواجهة الفيضان.",
      fa: "علاء چنانی در روز مراسم عروسی‌اش، همراه با اهالی روستا به جنگ سیل می‌رود.",
    },
    logline: {
      en: "On the very day of his wedding celebration, Alaa Chanani sets aside his ceremony to join fellow villagers in defending their homes against a devastating flood.",
      ar: "في يوم حفل زفافه تحديداً، يترك علاء چناني مراسم عرسه لينضم إلى أهالي قريته في معركة إنقاذ بيوتهم من الفيضان.",
      fa: "ماجرای واقعی علاء چنانی که درست در روز برگزاری مراسم عروسی‌اش، جشن را رها می‌کند و پا‌به‌پای اهالی روستا به مقابله با سیل می‌رود.",
    },
    description: [
      {
        en: "Directed by Zia Hatami and produced by Ahmad Saeed, Bride of the Flood captures an extraordinary collision between personal celebration and collective survival.",
        ar: "من إخراج ضياء حاتمي وإنتاج أحمد سعيد، يلتقط «عروس الفيضان» لحظة استثنائية يتقاطع فيها الفرح الشخصي مع التضامن الجماعي للبقاء.",
        fa: "مستند «عروس سیل» به کارگردانی ضیاء حاتمی و تهیه‌کنندگی احمد شفیعی، تقاطع کم‌نظیر یک جشن شخصی و همبستگی جمعی در برابر بحران طبیعی را ثبت کرده است.",
      },
      {
        en: "The film earned international acclaim, premiering as an Official Selection at the 19th Ischia Global Film & Music Festival in Italy and Visions du Réel in Switzerland.",
        ar: "حظي الفيلم بتقدير دولي واسع، واختير رسمياً في الدورة التاسعة عشرة لمهرجان إيشيا السينمائي في إيطاليا ومهرجان «رؤى الواقع» في سويسرا.",
        fa: "این اثر با استقبال جشنواره‌های بین‌المللی روبه‌رو شد و به بخش مسابقه نوزدهمین جشنواره جهانی فیلم «ایسکیا» ایتالیا و فستیوال معتبر «ویزیون دو ریل» سوئیس راه یافت.",
      },
    ],
    year: "2019",
    role: { en: "Producer", ar: "منتج", fa: "تهیه‌کننده" },
    episodes: { en: "1", ar: "1", fa: "تک‌قسمتی" },
    duration: { en: "45 min", ar: "45 دقيقة", fa: "۴۵ دقیقه" },
    format: { en: "Documentary", ar: "فيلم وثائقي", fa: "فیلم مستند" },
    broadcast: {
      en: "International Festival Circuit · 2019",
      ar: "المهرجانات الدولية · 2019",
      fa: "اکران در جشنواره‌های بین‌المللی",
    },
    mechanics: [
      {
        label: {
          en: "Unscripted Crisis",
          ar: "أزمة حقيقية",
          fa: "ثبت لحظه بحران",
        },
        text: {
          en: "Filmed directly inside the flood response as a wedding celebration transforms into emergency relief.",
          ar: "صُوّر في قلب الحدث بينما يتحول حفل الزفاف إلى جبهة إنقاذ جماعية.",
          fa: "دوربین در میانه حادثه، تغییر ناگهانی فضای جشن عروسی به عملیات مهار سیل را دنبال می‌کند.",
        },
      },
      {
        label: {
          en: "Human Solidarity",
          ar: "التضامن الإنساني",
          fa: "همبستگی بومی",
        },
        text: {
          en: "Focuses on Alaa and his neighbors holding the embankments together with bare hands and resolve.",
          ar: "يركز على علاء وجيرانه وهم يدافعون عن قريتهم معاً بإرادة صلبة.",
          fa: "روایت صمیمی از ایستادگی علاء و مردم روستا برای حفظ خانه و کاشانه‌شان.",
        },
      },
      {
        label: {
          en: "International Resonance",
          ar: "صدى دولي",
          fa: "بازتاب جهانی",
        },
        text: {
          en: "Selected by Visions du Réel (Switzerland) and Ischia Global Film Festival (Italy).",
          ar: "اختيار رسمي في مهرجان رؤى الواقع بسويسرا ومهرجان إيشيا بإيطاليا.",
          fa: "حضور رسمی در دو جشنواره معتبر اروپایی در سوئیس و ایتالیا.",
        },
      },
    ],
    impact: [
      {
        value: {
          en: "Visions du Réel",
          ar: "رؤى الواقع",
          fa: "ویزیون دو ریل",
        },
        label: {
          en: "Official Selection · Switzerland",
          ar: "اختيار رسمي · سويسرا",
          fa: "حضور در فستیوال سوئیس",
        },
      },
      {
        value: { en: "Ischia", ar: "إيشيا", fa: "ایسکیا" },
        label: {
          en: "19th Global Film Festival · Italy",
          ar: "الدورة 19 · إيطاليا",
          fa: "نوزدهمین جشنواره جهانی ایتالیا",
        },
      },
      {
        value: { en: "45′", ar: "45′", fa: "۴۵ دقیقه" },
        label: { en: "Runtime", ar: "مدة الفيلم", fa: "مدت فیلم" },
      },
    ],
    festivals: [
      {
        en: "Visions du Réel — Official Selection · Nyon, Switzerland",
        ar: "مهرجان رؤى الواقع (Visions du Réel) — سويسرا",
        fa: "حضور در فستیوال ویزیون دو ریل سوئیس (Visions du Réel)",
      },
      {
        en: "19th Ischia Global Film & Music Festival — Official Selection · Italy",
        ar: "مهرجان إيشيا العالمي التاسع عشر — إيطاليا",
        fa: "منتخب نوزدهمین جشنواره جهانی فیلم «ایسکیا» ایتالیا",
      },
    ],
    stills: [
      {
        en: "Wedding morning before the river rises",
        ar: "صباح العرس قبل ارتفاع النهر",
        fa: "صبح روز عروسی پیش از طغیان رودخانه",
      },
      {
        en: "Alaa rallying the village",
        ar: "علاء يحشد أهالي القرية",
        fa: "علاء چنانی در حال فراخواندن اهالی روستا",
      },
      {
        en: "Reinforcing the earthen embankment",
        ar: "تعزيز السواتر الترابية أمام المياه",
        fa: "تلاش شبانه‌روزی روستاییان برای مهار سیلاب",
      },
      {
        en: "Quiet resolve amid flooded fields",
        ar: "ثبات هادئ وسط الحقول المغمورة",
        fa: "چهره مصمم اهالی در میانه زمین‌های آب‌گرفته",
      },
      {
        en: "Celebration reclaimed after the storm",
        ar: "استعادة الفرح بعد انحسار الخطر",
        fa: "بازگشت آرامش و جشن پس از فروکش کردن سیل",
      },
    ],
  },
  {
    slug: "maher",
    order: 9,
    category: "documentary",
    collection: "international",
    title: { en: "Maher", ar: "ماهر", fa: "ماهر" },
    subtitle: {
      en: "Documentary · ماهر",
      ar: "فيلم وثائقي",
      fa: "فیلم مستند",
    },
    tagline: {
      en: "He came home for his sister's wedding—and found himself trapped in the Aq Qala flood.",
      ar: "عاد لحضور زفاف شقيقته، فوجد نفسه محاصراً في فيضان آق قلا.",
      fa: "برای عروسی خواهرش از ترکیه به آق‌قلا آمد، اما در محاصره سیل گرفتار شد.",
    },
    logline: {
      en: "A young man named Maher travels from Turkey to Aq Qala to attend his sister's wedding, only to become stranded in the middle of the historic Aq Qala flood.",
      ar: "قصة الشاب ماهر الذي يسافر من تركيا إلى مدينة آق قلا لحضور حفل زفاف شقيقته، ليجد نفسه عالقاً في قلب فيضان آق قلا.",
      fa: "ماجرای جوانی به نام ماهر که برای شرکت در مراسم عروسی خواهرش از ترکیه به آق‌قلا می‌آید، اما درست در میانه سیل مهیب آق‌قلا گرفتار می‌شود.",
    },
    description: [
      {
        en: "Directed by Masoud Dehnavi and produced by Ahmad Saeed, Maher follows an intimate personal journey abruptly rerouted by disaster—turning a family reunion into a test of endurance and empathy.",
        ar: "من إخراج مسعود دهنوي وإنتاج أحمد سعيد، يتابع «ماهر» رحلة عائلية تحوّلت فجأة إلى مواجهة مع الكارثة، كاشفاً عن معاني الصبر والتعاطف.",
        fa: "مستند «ماهر» به کارگردانی مسعود دهنوی و تهیه‌کنندگی احمد شفیعی، داستان سفری خانوادگی است که با وقوع سیل مسیرش تغییر می‌کند و روایتی انسانی از بحران می‌آفریند.",
      },
      {
        en: "Widely celebrated across domestic and international festivals, Maher was selected at LOFF (UK), screened at Écrans des Mondes (Regard d'Iran) in France, and featured at Cinema Vérité.",
        ar: "حصد الفيلم حضوراً واسعاً في المهرجانات المحلية والدولية، منها مهرجان LOFF في بريطانيا، وعروض «شاشات العالم» في فرنسا، ومهرجان سينما الحقيقة.",
        fa: "این فیلم یکی از پرافتخارترین آثار کارنامه اوست؛ منتخب جشنواره LOFF بریتانیا، اکران‌شده در رویداد فرانسوی Écrans des Mondes در بخش «نگاه به ایران» و منتخب جشنواره بین‌المللی حقیقت.",
      },
    ],
    year: "2019",
    role: { en: "Producer", ar: "منتج", fa: "تهیه‌کننده" },
    episodes: { en: "1", ar: "1", fa: "تک‌قسمتی" },
    duration: { en: "45 min", ar: "45 دقيقة", fa: "۴۵ دقیقه" },
    format: { en: "Documentary", ar: "فيلم وثائقي", fa: "فیلم مستند" },
    broadcast: {
      en: "International Screenings & Festivals · 2019—2020",
      ar: "عروض ومهرجانات دولية · 2019—2020",
      fa: "اکران‌های بین‌المللی و جشنواره‌ها",
    },
    mechanics: [
      {
        label: {
          en: "Personal Lens on Disaster",
          ar: "عدسة شخصية على الكارثة",
          fa: "نگاه شخصی به بحران",
        },
        text: {
          en: "Experiences the scale of the Aq Qala flood through one traveler's eyes rather than abstract news footage.",
          ar: "يرصد حجم فيضان آق قلا عبر عيني مسافر واحد بعيداً عن التغطية الإخبارية الجافة.",
          fa: "روایت ابعاد سیل آق‌قلا از دریچه تجربه فردی یک مسافر به‌جای گزارش‌های خبری مرسوم.",
        },
      },
      {
        label: {
          en: "Family & Displacement",
          ar: "العائلة والانتظار",
          fa: "تعلیق میان جشن و حادثه",
        },
        text: {
          en: "Captures the emotional contrast between a planned wedding and a city underwater.",
          ar: "يلتقط التناقض العاطفي بين التحضير لعرس عائلي ومدينة تغمرها المياه.",
          fa: "تضاد عاطفی میان انتظار برای جشن عروسی خواهر و شهری که زیر آب رفته است.",
        },
      },
      {
        label: {
          en: "European Festival Tour",
          ar: "جولة مهرجانات أوروبية",
          fa: "حضور در رویدادهای اروپایی",
        },
        text: {
          en: "Screened in France (Écrans des Mondes) and selected in the UK (LOFF).",
          ar: "عُرض في فرنسا ضمن «شاشات العالم» واختير في مهرجان LOFF ببريطانيا.",
          fa: "اکران در بخش «نگاه به ایران» فرانسه و حضور در جشنواره LOFF انگلستان.",
        },
      },
    ],
    impact: [
      {
        value: { en: "LOFF", ar: "LOFF", fa: "LOFF" },
        label: {
          en: "Official Selection · UK",
          ar: "اختيار رسمي · بريطانيا",
          fa: "منتخب جشنواره بریتانیا",
        },
      },
      {
        value: { en: "Paris", ar: "باريس", fa: "فرانسه" },
        label: {
          en: "Écrans des Mondes · Regard d'Iran",
          ar: "شاشات العالم · نظرة على إيران",
          fa: "اکران در Écrans des Mondes",
        },
      },
      {
        value: { en: "6+", ar: "+6", fa: "+۶" },
        label: {
          en: "Festival Selections",
          ar: "مشاركات في المهرجانات",
          fa: "حضور در جشنواره‌های ملی و جهانی",
        },
      },
    ],
    festivals: [
      {
        en: "London Online Film Festival (LOFF) — Official Selection · United Kingdom",
        ar: "مهرجان LOFF — اختيار رسمي · بريطانيا",
        fa: "منتخب جشنواره LOFF بریتانیا",
      },
      {
        en: "Écrans des Mondes (Regard d'Iran) — Official Screening · France",
        ar: "رويداد شاشات العالم (نظرة على إيران) — فرنسا",
        fa: "اکران در رویداد Écrans des Mondes (بخش نگاه به ایران)",
      },
      {
        en: "13th Cinema Vérité & 18th Image of the Year — Official Selection",
        ar: "مهرجان سينما الحقيقة الـ13 ومهرجان صورة العام الـ18",
        fa: "منتخب سیزدهمین جشنواره حقیقت و هجدهمین جشنواره تصویر سال",
      },
    ],
    stills: [
      {
        en: "Maher's journey into Aq Qala",
        ar: "رحلة ماهر نحو آق قلا",
        fa: "ورود ماهر به شهر سیل‌زده آق‌قلا",
      },
      {
        en: "Streets turned into waterways",
        ar: "شوارع تحولت إلى مجارٍ مائية",
        fa: "محله‌های محاصره‌شده در آب",
      },
      {
        en: "Waiting out the floodwaters",
        ar: "الانتظار وسط المياه المحاصرة",
        fa: "روزهای انتظار و همراهی با خانواده",
      },
      {
        en: "Boats navigating residential alleys",
        ar: "القوارب تعبر الأزقة السكنية",
        fa: "تردد قایق‌ها در کوچه‌های مسکونی",
      },
      {
        en: "Quiet aftermath in Aq Qala",
        ar: "الهدوء الذي يعقب الفيضان",
        fa: "چشم‌انداز شهر پس از فروکش کردن سیل",
      },
    ],
  },
  {
    slug: "no-return-flight",
    order: 10,
    category: "documentary",
    collection: "international",
    title: {
      en: "No-Return Flight",
      ar: "رحلة بلا عودة",
      fa: "پرواز بی‌بازگشت",
    },
    subtitle: {
      en: "Investigative Environmental Documentary · پرواز بی‌بازگشت",
      ar: "فيلم وثائقي استقصائي بيئي",
      fa: "فیلم مستند زیست‌محیطی",
    },
    tagline: {
      en: "Decoding the ecological tragedy of Miankaleh Wetland.",
      ar: "فكّ شيفرة الكارثة البيئية لنفوق الطيور في محمية ميانكاله.",
      fa: "رمزگشایی فاجعه زیست‌محیطی مرگ دسته‌جمعی پرندگان تالاب میانکاله.",
    },
    logline: {
      en: "An investigative environmental documentary unraveling the causes behind the mass mortality of migratory birds in Miankaleh Wetland.",
      ar: "فيلم وثائقي بيئي يفكّ شيفرة الكارثة البيئية المتمثلة في نفوق أعداد كبيرة من الطيور المهاجرة في أرض ميانكاله الرطبة.",
      fa: "مستند زیست‌محیطی که به رمزگشایی علمی و میدانی از فاجعه مرگ پرندگان مهاجر در تالاب بین‌المللی میانکاله می‌پردازد.",
    },
    description: [
      {
        en: "Directed by Masoud Dehnavi and produced by Ahmad Saeed, No-Return Flight investigates one of the Caspian coast's most alarming ecological crises with patience, field evidence, and scientific rigor.",
        ar: "من إخراج مسعود دهنوي وإنتاج أحمد سعيد، يبحث «رحلة بلا عودة» في واحدة من أخطر الأزمات البيئية على ساحل بحر قزوين بدقة ميدانية وعلمية.",
        fa: "«پرواز بی‌بازگشت» به کارگردانی مسعود دهنوی و تهیه‌کنندگی احمد شفیعی، یکی از تلخ‌ترین بحران‌های زیست‌محیطی شمال ایران را با مستندات میدانی و رویکردی کاوشگرانه بررسی می‌کند.",
      },
      {
        en: "Selected for the 15th Cinema Vérité Documentary Festival and awarded the 3rd Documentary Prize at the Paken Online Short Film Festival.",
        ar: "اختير الفيلم في الدورة الخامسة عشرة لمهرجان سينما الحقيقة، ونال الجائزة الثالثة للأفلام الوثائقية في مهرجان پاكن السينمائي.",
        fa: "این مستند در پانزدهمین دوره جشنواره بین‌المللی «حقیقت» پذیرفته شد و جایزه سوم بخش مستند جشنواره آنلاین فیلم کوتاه «پاکن» را به دست آورد.",
      },
    ],
    year: "2021",
    role: { en: "Producer", ar: "منتج", fa: "تهیه‌کننده" },
    episodes: { en: "1", ar: "1", fa: "تک‌قسمتی" },
    duration: { en: "45 min", ar: "45 دقيقة", fa: "۴۵ دقیقه" },
    format: {
      en: "Environmental Documentary",
      ar: "فيلم وثائقي بيئي",
      fa: "فیلم مستند",
    },
    broadcast: {
      en: "Festival Selection & Award Winner · 2021",
      ar: "اختيار وفوز في المهرجانات · 2021",
      fa: "منتخب جشنواره حقیقت و برگزیده جشنواره پاکن",
    },
    mechanics: [
      {
        label: {
          en: "Field Investigation",
          ar: "التحقيق الميداني",
          fa: "کاوش میدانی",
        },
        text: {
          en: "Follows biologists, rangers, and local witnesses across the wetland to trace the ecological chain.",
          ar: "يتابع الباحثين وحراس المحمية والشهود المحليين لتتبع أسباب الكارثة البيئية.",
          fa: "همراهی با محیط‌بانان، پژوهشگران و شاهدان محلی برای کشف ریشه فاجعه.",
        },
      },
      {
        label: {
          en: "Visual Evidence",
          ar: "الأدلة البصرية",
          fa: "ثبت مستندات تصویری",
        },
        text: {
          en: "Restrained, atmospheric cinematography lets the fragile landscape of Miankaleh speak for itself.",
          ar: "تصوير بصري رصين يترك لطبيعة ميانكاله الهشّة أن تروي مأساتها.",
          fa: "قاب‌بندی‌های دقیق و تأمل‌برانگیز از طبیعت شکننده تالاب و پرندگان مهاجر.",
        },
      },
      {
        label: {
          en: "Ecological Accountability",
          ar: "المسؤولية البيئية",
          fa: "هشدار زیست‌محیطی",
        },
        text: {
          en: "Connects local wetland stewardship to broader regional conservation stakes.",
          ar: "يربط حماية الأراضي الرطبة المحلية برهانات الحفاظ على البيئة في المنطقة.",
          fa: "پیوند دادن سرنوشت تالاب میانکاله به مسئولیت حفاظت از میراث طبیعی.",
        },
      },
    ],
    impact: [
      {
        value: { en: "15th", ar: "الـ15", fa: "پانزدهمین" },
        label: {
          en: "Cinema Vérité Official Selection",
          ar: "اختيار رسمي في سينما الحقيقة",
          fa: "دوره جشنواره بین‌المللی حقیقت",
        },
      },
      {
        value: { en: "3rd Prize", ar: "الجائزة الثالثة", fa: "جایزه سوم" },
        label: {
          en: "Paken Film Festival",
          ar: "مهرجان پاكن السينمائي",
          fa: "مستند جشنواره فیلم کوتاه پاکن",
        },
      },
      {
        value: { en: "45′", ar: "45′", fa: "۴۵ دقیقه" },
        label: { en: "Runtime", ar: "مدة الفيلم", fa: "مدت فیلم" },
      },
    ],
    festivals: [
      {
        en: "15th Cinema Vérité International Documentary Festival — Official Selection",
        ar: "الدورة الـ15 لمهرجان سينما الحقيقة الدولي — اختيار رسمي",
        fa: "منتخب پانزدهمین دوره جشنواره بین‌المللی حقیقت",
      },
      {
        en: "Paken Online Short Film Festival — 3rd Documentary Prize",
        ar: "مهرجان پاكن السينمائي — الجائزة الثالثة للوثائقي",
        fa: "جایزه سوم مستند جشنواره آنلاین فیلم کوتاه پاکن",
      },
    ],
    stills: [
      {
        en: "Morning mist over Miankaleh Wetland",
        ar: "ضباب الصباح فوق أرض ميانكاله الرطبة",
        fa: "مه صبحگاهی بر فراز تالاب میانکاله",
      },
      {
        en: "Field documentation along the shoreline",
        ar: "التوثيق الميداني على طول الساحل",
        fa: "بررسی میدانی در حاشیه تالاب",
      },
      {
        en: "Migratory flocks over the Caspian lagoon",
        ar: "أسراب الطيور المهاجرة فوق البحيرة",
        fa: "پرواز پرندگان مهاجر بر فراز آب‌های میانکاله",
      },
      {
        en: "Examining ecological clues in the reeds",
        ar: "فحص المؤشرات البيئية بين القصب",
        fa: "جست‌وجوی نشانه‌های فاجعه در نیزارهای تالاب",
      },
      {
        en: "Still waters at dusk",
        ar: "مياه ساكنة عند الغروب",
        fa: "غروب آرام و تلخ تالاب میانکاله",
      },
    ],
  },
];

export const formats = projects.filter((project) => project.collection === "formats");
export const international = projects.filter(
  (project) => project.collection === "international",
);

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getNextProject(slug: string): Project {
  const index = projects.findIndex((project) => project.slug === slug);
  return projects[(index + 1) % projects.length];
}

export function getPreviousProject(slug: string): Project {
  const index = projects.findIndex((project) => project.slug === slug);
  return projects[(index - 1 + projects.length) % projects.length];
}

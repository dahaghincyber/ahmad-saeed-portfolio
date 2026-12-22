import type { Project } from "./types";

export const projects: Project[] = [
  {
    slug: "alderee",
    order: 1,
    category: "reality",
    collection: "formats",
    title: { en: "Alderee", ar: "الدرع" },
    subtitle: { en: "The Shield · الدرع", ar: "Alderee — The Shield" },
    tagline: {
      en: "Ten strangers. One command structure. No margin for error.",
      ar: "عشرة غرباء. هيكل قيادة واحد. ولا مجال للخطأ.",
    },
    logline: {
      en: "A tactical competition format in which civilians enter a simulated command environment and find out whether they can lead, follow and hold the line under pressure.",
      ar: "فورمات منافسة تكتيكية يدخل فيها مشاركون مدنيون إلى بيئة قيادة تحاكي الميدان، ليكتشفوا إن كانوا قادرين على القيادة والانضباط والثبات تحت الضغط.",
    },
    description: [
      {
        en: "Built around a purpose-designed field headquarters, Alderee turns leadership into a visible, physical drama. Each episode places a new squad inside a chain of command that is tested by weather, terrain, time and the unpredictable chemistry of strangers.",
        ar: "بُني «الدرع» حول مقر ميداني مصمم خصيصاً، ليحوّل القيادة إلى دراما مرئية وملموسة. في كل حلقة، تدخل مجموعة جديدة سلسلة قيادة تختبرها الأحوال الجوية والتضاريس والوقت وكيمياء الغرباء غير المتوقعة.",
      },
      {
        en: "The format was developed for regional Arabic-language broadcast at scale: 45–60 episodes, a recurring arena, and a casting engine that can be refreshed season after season without losing its core promise.",
        ar: "طُوّر الفورمات للبث الإقليمي العربي على نطاق واسع: من 45 إلى 60 حلقة، وساحة متكررة، ونظام اختيار قادر على التجدد موسماً بعد موسم من دون أن يفقد وعده الأساسي.",
      },
    ],
    year: "2023",
    role: { en: "Format Creator · Executive Producer", ar: "مبتكر فورمات · منتج تنفيذي" },
    episodes: { en: "45–60 per season", ar: "45–60 في الموسم" },
    duration: { en: "45–60 min", ar: "45–60 دقيقة" },
    format: { en: "Tactical competition", ar: "منافسة تكتيكية" },
    broadcast: { en: "Regional primetime · Arabic", ar: "أمسيات إقليمية · بالعربية" },
    mechanics: [
      {
        label: { en: "The Arena", ar: "الساحة" },
        text: {
          en: "A permanent field HQ and rotating outdoor lanes keep production disciplined while every mission feels new.",
          ar: "مقر ميداني دائم ومسارات خارجية متغيرة يحافظان على انضباط الإنتاج، بينما تبدو كل مهمة جديدة.",
        },
      },
      {
        label: { en: "The Chain of Command", ar: "سلسلة القيادة" },
        text: {
          en: "Leadership rotates by performance, not seniority; every decision stays visible to the squad and the audience.",
          ar: "تتغير القيادة وفق الأداء لا الأقدمية؛ ويبقى كل قرار مرئياً للفريق وللجمهور.",
        },
      },
      {
        label: { en: "The Debrief", ar: "الاستخلاص" },
        text: {
          en: "Each episode ends with a structured debrief that turns tactical failure into character.",
          ar: "تنتهي كل حلقة بجلسة استخلاص منظمة تحوّل الفشل التكتيكي إلى شخصية.",
        },
      },
    ],
    impact: [
      {
        value: { en: "45–60", ar: "45–60" },
        label: { en: "Episodes per season", ar: "حلقة في الموسم" },
      },
      {
        value: { en: "2023", ar: "2023" },
        label: { en: "Launch year", ar: "سنة الانطلاق" },
      },
      {
        value: { en: "Regional", ar: "إقليمي" },
        label: { en: "Broadcast footprint", ar: "نطاق البث" },
      },
    ],
    festivals: [],
    stills: [
      { en: "First light over the command yard", ar: "أول الضوء فوق ساحة القيادة" },
      { en: "The shield wall briefing", ar: "إحاطة جدار الدرع" },
      { en: "Between missions", ar: "بين مهمتين" },
      { en: "A night exercise", ar: "تمرين ليلي" },
      { en: "The debrief room", ar: "غرفة الاستخلاص" },
    ],
  },
  {
    slug: "ziyafet",
    order: 2,
    category: "reality",
    collection: "formats",
    title: { en: "Ziyafet — The Feast", ar: "ضيافت" },
    subtitle: { en: "ضيافت", ar: "Ziyafet — The Feast" },
    tagline: {
      en: "The table is the arena.",
      ar: "المائدة هي الساحة.",
    },
    logline: {
      en: "Two households, two borders, one shared table. A cultural travel format where hospitality itself becomes the field of play.",
      ar: "عائلتان، حدودان، ومائدة واحدة. فورمات سفر ثقافي تتحول فيه الضيافة نفسها إلى ساحة اللعب.",
    },
    description: [
      {
        en: "In every episode, a host family invites a rival household across the border into its kitchen. The guests take over the cooking, the routines and the household's weekly ritual — then invite the hosts back on their own terms.",
        ar: "في كل حلقة، تدعو عائلة مضيفة عائلة منافسة عبر الحدود إلى مطبخها. يتولى الضيوف الطبخ والروتين وطقس البيت الأسبوعي، ثم يدعون المضيفين إلى بيوتهم وفق شروطهم.",
      },
      {
        en: "Ziyafet is built for warmth and friction in equal measure: real families, real budgets and a scoring system that rewards generosity without rewarding performance.",
        ar: "بُني «ضيافت» على الدفء والاحتكاك بالقدر نفسه: عائلات حقيقية، وميزانيات حقيقية، ونظام تقييم يكافئ الكرم من دون أن يكافئ التمثيل.",
      },
    ],
    year: "2024",
    role: { en: "Executive Producer", ar: "منتج تنفيذي" },
    episodes: { en: "10", ar: "10" },
    duration: { en: "45 min", ar: "45 دقيقة" },
    format: { en: "Cultural travel reality", ar: "واقع سفر ثقافي" },
    broadcast: { en: "Cross-border release · Arabic", ar: "عرض عابر للحدود · بالعربية" },
    mechanics: [
      {
        label: { en: "The Exchange", ar: "التبادل" },
        text: {
          en: "Families swap kitchens for three days; the hosts stay in the house but surrender control.",
          ar: "تتبادل العائلات المطابخ لثلاثة أيام؛ يبقى المضيفون في البيت لكنهم يتنازلون عن السيطرة.",
        },
      },
      {
        label: { en: "The Table", ar: "المائدة" },
        text: {
          en: "One meal decides the round: welcome, craft, and the story told between courses.",
          ar: "وجبة واحدة تحسم الجولة: الترحيب، والمهارة، والحكاية التي تُروى بين الأطباق.",
        },
      },
      {
        label: { en: "The Return", ar: "الزيارة المقابلة" },
        text: {
          en: "The visiting family hosts next, with the same budget and a point to prove.",
          ar: "تستضيف العائلة الزائرة مضيفيها في الجولة التالية، بالميزانية نفسها وبما تريد إثباته.",
        },
      },
    ],
    impact: [
      { value: { en: "10", ar: "10" }, label: { en: "Episodes", ar: "حلقات" } },
      {
        value: { en: "2", ar: "2" },
        label: { en: "Countries per episode", ar: "دولتان في كل حلقة" },
      },
      {
        value: { en: "2024", ar: "2024" },
        label: { en: "Launch year", ar: "سنة الانطلاق" },
      },
    ],
    festivals: [],
    stills: [
      { en: "The long table, set at dusk", ar: "المائدة الطويلة عند الغروب" },
      { en: "Hands and inherited recipes", ar: "أيدٍ ووصفات موروثة" },
      { en: "The first tasting", ar: "التذوق الأول" },
      { en: "A courtyard welcome", ar: "استقبال في الفناء" },
      { en: "The last cup of tea", ar: "آخر كأس شاي" },
    ],
  },
  {
    slug: "mr-judge",
    order: 3,
    category: "drama",
    collection: "formats",
    title: { en: "Mr. Judge", ar: "السيد القاضي" },
    subtitle: { en: "السيد القاضي", ar: "Mr. Judge" },
    tagline: {
      en: "Every verdict has a household behind it.",
      ar: "خلف كل حكم بيتٌ ينتظر.",
    },
    logline: {
      en: "A prime-time courtroom drama that follows a principled judge through cases drawn from everyday life, where the law and the family story pull in different directions.",
      ar: "دراما محكمة في وقت الذروة تتبع قاضياً صاحب مبدأ عبر قضايا من الحياة اليومية، حيث يتجاذب القانون وحكاية العائلة اتجاهين مختلفين.",
    },
    description: [
      {
        en: "Written and produced as a returning series, Mr. Judge builds each episode around a single case while a serialised family story runs underneath. The courtroom is shot as a workplace, not a stage: corridors, chambers, the quiet minutes before the gavel.",
        ar: "كُتب وأُنتج كمسلسل عائد، إذ تبني كل حلقة قضية واحدة، بينما تسير تحتها حكاية عائلية متسلسلة. صُوّرت المحكمة كمكان عمل لا كمسرح: الممرات، وغرف المداولة، والدقائق الصامتة قبل المطرقة.",
      },
      {
        en: "The series paired a theatrical lead performance with naturalistic supporting roles and became one of the format's strongest digital performers, averaging more than 800,000 views per published video.",
        ar: "جمع المسلسل بين أداء قيادي مسرحي وأدوار مساندة واقعية، وأصبح من أقوى الفورمات أداءً رقمياً، بمتوسط يتجاوز 800 ألف مشاهدة لكل فيديو منشور.",
      },
    ],
    year: "2022",
    role: { en: "Executive Producer", ar: "منتج تنفيذي" },
    episodes: { en: "42", ar: "42" },
    duration: { en: "40 min", ar: "40 دقيقة" },
    format: { en: "Courtroom drama series", ar: "مسلسل دراما محاكم" },
    broadcast: { en: "Prime-time · 800K+ digital views", ar: "وقت الذروة · أكثر من 800 ألف مشاهدة" },
    mechanics: [
      {
        label: { en: "Case of the Week", ar: "قضية الأسبوع" },
        text: {
          en: "Each episode is a complete case, while serialised family stakes run across the season.",
          ar: "كل حلقة قضية مكتملة، بينما تمتد رهانات عائلية متسلسلة عبر الموسم كله.",
        },
      },
      {
        label: { en: "The Bench", ar: "المنصة" },
        text: {
          en: "The court is shot as a workplace, not a stage: corridors, chambers, the minutes before the gavel.",
          ar: "تُصوَّر المحكمة كمكان عمل لا كمسرح: الممرات، وغرف المداولة، والدقائق قبل المطرقة.",
        },
      },
      {
        label: { en: "The Aftermath", ar: "ما بعد الحكم" },
        text: {
          en: "The verdict is not the ending. The episode follows its weight on families and on the judge himself.",
          ar: "الحكم ليس النهاية. تتبع الحلقة أثره على العائلات وعلى القاضي نفسه.",
        },
      },
    ],
    impact: [
      { value: { en: "42", ar: "42" }, label: { en: "Episodes", ar: "حلقة" } },
      {
        value: { en: "800K+", ar: "+800 ألف" },
        label: { en: "Average views per video", ar: "متوسط المشاهدات لكل فيديو" },
      },
      {
        value: { en: "2022", ar: "2022" },
        label: { en: "Release year", ar: "سنة العرض" },
      },
    ],
    festivals: [],
    stills: [
      { en: "Chambers before the hearing", ar: "غرفة القاضي قبل الجلسة" },
      { en: "The public gallery", ar: "قاعة الجمهور" },
      { en: "A recess in the corridor", ar: "استراحة في الممر" },
      { en: "The gavel", ar: "المطرقة" },
      { en: "After the verdict", ar: "بعد الحكم" },
    ],
  },
  {
    slug: "our-home",
    order: 4,
    category: "reality",
    collection: "formats",
    title: { en: "Our Home", ar: "بيتنا" },
    subtitle: { en: "بيتنا", ar: "Our Home" },
    tagline: {
      en: "A household budget is a moral universe.",
      ar: "ميزانية البيت عالم من القيم.",
    },
    logline: {
      en: "A long-running lifestyle format that enters real homes to untangle the economics of family life — bills, habits, dreams and the small decisions that add up.",
      ar: "فورمات لايف ستايل طويل العمر يدخل البيوت الحقيقية ليفكّ اقتصاديات الحياة الأسرية: الفواتير، والعادات، والأحلام، والقرارات الصغيرة التي تتراكم.",
    },
    description: [
      {
        en: "Our Home began as a single-season experiment in financial honesty on camera and grew into a returning franchise across six seasons. Each episode follows one household through an audit, a reset and a thirty-day plan.",
        ar: "بدأ «بيتنا» كتجربة لموسم واحد عن الصدق المالي أمام الكاميرا، ونما إلى سلسلة مستمرة على مدى ستة مواسم. تتبع كل حلقة أسرة واحدة عبر تدقيق وإعادة ضبط وخطة ثلاثين يوماً.",
      },
      {
        en: "The format's strength is its restraint: no demolitions, no grand reveals — only the quiet, difficult work of changing how a family spends, saves and talks about money.",
        ar: "قوة الفورمات في تحفّظه: بلا هدم ولا مفاجآت كبيرة، فقط العمل الهادئ الصعب على طريقة إنفاق الأسرة وادخارها وحديثها عن المال.",
      },
    ],
    year: "2019—2024",
    role: { en: "Executive Producer", ar: "منتج تنفيذي" },
    episodes: { en: "50+ across seasons 9–14", ar: "أكثر من 50 حلقة في المواسم 9–14" },
    duration: { en: "30 min", ar: "30 دقيقة" },
    format: { en: "Lifestyle & family economy", ar: "لايف ستايل واقتصاد الأسرة" },
    broadcast: { en: "Returning franchise · 6 seasons", ar: "سلسلة مستمرة · 6 مواسم" },
    mechanics: [
      {
        label: { en: "The Audit", ar: "التدقيق" },
        text: {
          en: "An honest on-camera examination of money, behaviour and habit, led by the family itself.",
          ar: "فحص صادق للمال والسلوك والعادات أمام الكاميرا، تقوده الأسرة بنفسها.",
        },
      },
      {
        label: { en: "The 30-Day Reset", ar: "إعادة الضبط" },
        text: {
          en: "Thirty days to change, broken into small weekly steps that can actually be kept.",
          ar: "ثلاثون يوماً للتغيير، مقسّمة إلى خطوات أسبوعية صغيرة قابلة للاستمرار فعلاً.",
        },
      },
      {
        label: { en: "The Family Ledger", ar: "دفتر العائلة" },
        text: {
          en: "A shared record of spending and decisions, redesigned so everyone speaks the same language.",
          ar: "سجل مشترك للمصاريف والقرارات، يُعاد تصميمه ليتحدث الجميع اللغة نفسها.",
        },
      },
    ],
    impact: [
      { value: { en: "6", ar: "6" }, label: { en: "Seasons", ar: "مواسم" } },
      { value: { en: "50+", ar: "+50" }, label: { en: "Episodes", ar: "حلقة" } },
      {
        value: { en: "Franchise", ar: "سلسلة" },
        label: { en: "Returning format", ar: "فورمات عائد" },
      },
    ],
    festivals: [],
    stills: [
      { en: "A kitchen that runs the household", ar: "مطبخ يدير شؤون البيت" },
      { en: "The family ledger", ar: "دفتر حسابات العائلة" },
      { en: "A difficult conversation", ar: "حديث صعب" },
      { en: "The thirty-day plan", ar: "خطة الثلاثين يوماً" },
      { en: "Sunday, without the bills", ar: "الأحد، بلا فواتير" },
    ],
  },
  {
    slug: "lets-build",
    order: 5,
    category: "reality",
    collection: "formats",
    title: { en: "Let's Build", ar: "لنبنِ معاً" },
    subtitle: { en: "لنبنِ معاً", ar: "Let's Build" },
    tagline: {
      en: "Change the street, change the story.",
      ar: "غيّر الشارع، تتغيّر الحكاية.",
    },
    logline: {
      en: "Communities nominate a neglected space; a team of builders, designers and neighbours rebuild it in ten days.",
      ar: "ترشّح المجتمعات مكاناً مهملاً؛ ويعيد فريق من البنّائين والمصممين والجيران بناءه في عشرة أيام.",
    },
    description: [
      {
        en: "Let's Build is a social-impact format with a strict clock. Each episode hands a derelict lot, courtyard or community room to the people who use it, then surrounds them with professionals who can turn intention into structure.",
        ar: "«لنبنِ معاً» فورمات أثر اجتماعي بساعة صارمة. في كل حلقة، تُسلّم أرض مهملة أو فناء أو غرفة مجتمعية إلى من يستخدمونها، ثم يُحيط بهم محترفون قادرون على تحويل النية إلى بنية.",
      },
      {
        en: "The series was produced with local partners and a deliberate rule: every build must remain usable after the cameras leave. The result is a format that measures success in footfall, not applause.",
        ar: "أُنتج المسلسل مع شركاء محليين وقاعدة متعمدة: كل بناء يجب أن يظل قابلاً للاستخدام بعد رحيل الكاميرات. النتيجة فورمات يقيس النجاح بالحضور لا بالتصفيق.",
      },
    ],
    year: "2024",
    role: { en: "Format Creator · Executive Producer", ar: "مبتكر فورمات · منتج تنفيذي" },
    episodes: { en: "24", ar: "24" },
    duration: { en: "40 min", ar: "40 دقيقة" },
    format: { en: "Social impact reality", ar: "واقع أثر اجتماعي" },
    broadcast: { en: "Community broadcast · Arabic", ar: "بث مجتمعي · بالعربية" },
    mechanics: [
      {
        label: { en: "The Nomination", ar: "الترشيح" },
        text: {
          en: "Communities pitch a neglected place and tell its story; the most urgent idea wins the build.",
          ar: "تقدم المجتمعات مكاناً مهجوراً وتحكي قصته؛ وتربح الفكرة الأكثر إلحاحاً البناء.",
        },
      },
      {
        label: { en: "The Blueprint", ar: "المخطط" },
        text: {
          en: "Engineers and residents turn a need into a design in one open, on-camera session.",
          ar: "مهندسون وسكان يحولون الاحتياج إلى تصميم في جلسة واحدة مفتوحة أمام الكاميرا.",
        },
      },
      {
        label: { en: "The Ten-Day Build", ar: "البناء في عشرة أيام" },
        text: {
          en: "A strict countdown and one rule: nothing gets built that cannot be used after the cameras leave.",
          ar: "عدّ تنازلي صارم وقاعدة واحدة: لا يُبنى شيء لا يمكن استخدامه بعد رحيل الكاميرا.",
        },
      },
    ],
    impact: [
      { value: { en: "24", ar: "24" }, label: { en: "Episodes", ar: "حلقة" } },
      { value: { en: "12", ar: "12" }, label: { en: "Communities", ar: "مجتمعاً" } },
      { value: { en: "10", ar: "10" }, label: { en: "Days per build", ar: "أيام للبناء" } },
    ],
    festivals: [],
    stills: [
      { en: "The nominated lot", ar: "الأرض المرشحة" },
      { en: "Neighbours with a blueprint", ar: "جيران ومعهم مخطط" },
      { en: "Day one of ten", ar: "اليوم الأول من عشرة" },
      { en: "Hands on the structure", ar: "أيدٍ على الهيكل" },
      { en: "The finished courtyard", ar: "الفناء بعد الإنجاز" },
    ],
  },
  {
    slug: "bad-safar",
    order: 6,
    category: "reality",
    collection: "international",
    title: { en: "Bad Safar — Unplanned Journey", ar: "رحلة غير متوقعة" },
    subtitle: { en: "رحلة غير متوقعة", ar: "Bad Safar — Unplanned Journey" },
    tagline: {
      en: "The itinerary is the enemy.",
      ar: "خطة الرحلة هي الخصم.",
    },
    logline: {
      en: "Pairs are dropped into unfamiliar cities with no plan and a single instruction: get there before the others, and bring back a story worth telling.",
      ar: "يُترك المتسابقون في مدن غريبة بلا خطة وبتعليمات واحدة: اصلوا قبل الآخرين، وعودوا بحكاية تستحق أن تُروى.",
    },
    description: [
      {
        en: "Bad Safar strips travel television back to its essentials — strangers, distance and a deadline. Contestants are given a destination, a small budget and no route; every shortcut has a cost and every detour is content.",
        ar: "يعيد «باد صفر» تلفزيون السفر إلى أساسياته: غرباء ومسافة وموعد نهائي. يُمنح المتسابقون وجهة وميزانية صغيرة وبلا مسار؛ لكل اختصار ثمن، ولكل انحراف محتوى.",
      },
      {
        en: "Shot documentary-style across borders, the format keeps production light and the stakes visible. The journey is scored on arrival, resourcefulness and the quality of the encounters along the way.",
        ar: "صُوّر بأسلوب وثائقي عبر الحدود، ما يُبقي الإنتاج خفيفاً والرهان مرئياً. تُقيَّم الرحلة على الوصول والتدبير وجودة اللقاءات على الطريق.",
      },
    ],
    year: "2025",
    role: { en: "Format Creator", ar: "مبتكر فورمات" },
    episodes: { en: "10", ar: "10" },
    duration: { en: "50 min", ar: "50 دقيقة" },
    format: { en: "Competitive travel reality", ar: "واقع سفر تنافسي" },
    broadcast: { en: "International format · 2025", ar: "فورمات دولي · 2025" },
    mechanics: [
      {
        label: { en: "The Drop", ar: "الإنزال" },
        text: {
          en: "Contestants are left in an unfamiliar city with a small budget, a switched-off phone and one instruction.",
          ar: "يُترك المتسابقون في مدينة غريبة بميزانية صغيرة وهاتف مطفأ وتعليمات واحدة.",
        },
      },
      {
        label: { en: "The Detour", ar: "الانحراف" },
        text: {
          en: "Every shortcut has a price; every detour is content. No route is ever the obvious one.",
          ar: "لكل طريق مختصر ثمن، وكل انحراف عن الخطة محتوى. ولا يكون المسار الواضح هو الأفضل دائماً.",
        },
      },
      {
        label: { en: "The Relay", ar: "التتابع" },
        text: {
          en: "Arrival happens in stages: each stop hands over the next clue, and the fastest team does not always win.",
          ar: "الوصول يحدث على مراحل: كل محطة تسلّم الخيط التالي، والفريق الأسرع لا يفوز دائماً.",
        },
      },
    ],
    impact: [
      { value: { en: "10", ar: "10" }, label: { en: "Episodes", ar: "حلقات" } },
      { value: { en: "0", ar: "0" }, label: { en: "Planned routes", ar: "مسارات مخططة" } },
      {
        value: { en: "2025", ar: "2025" },
        label: { en: "Format launch", ar: "انطلاق الفورمات" },
      },
    ],
    festivals: [],
    stills: [
      { en: "The drop", ar: "الإنزال" },
      { en: "A city without a map", ar: "مدينة بلا خريطة" },
      { en: "The wrong train, the right story", ar: "القطار الخطأ، الحكاية الصحيحة" },
      { en: "A stranger's directions", ar: "إرشادات غريب" },
      { en: "Arrival, barely", ar: "الوصول، بالكاد" },
    ],
  },
  {
    slug: "karsaz",
    order: 7,
    category: "reality",
    collection: "international",
    title: { en: "Karsaz & Karouya", ar: "صانع الأعمال" },
    subtitle: { en: "صانع الأعمال", ar: "Karsaz & Karouya" },
    tagline: {
      en: "Ideas are cheap. Execution is the format.",
      ar: "الأفكار رخيصة. التنفيذ هو الفورمات.",
    },
    logline: {
      en: "Two connected formats that take founders from first pitch to first customer, with mentors, market tests and a live investor room.",
      ar: "فورماتان متصلان يأخذان المؤسسين من العرض الأول إلى أول عميل، مع مرشدين واختبارات سوق وغرفة استثمار مباشرة.",
    },
    description: [
      {
        en: "Karsaz follows first-time founders through a structured build: pitch, prototype, market test, term sheet. Karouya is its companion format — a faster, street-level series where small businesses compete for growth capital and operational support.",
        ar: "يتابع «كرساز» المؤسسين لأول مرة عبر بناء منظم: عرض، نموذج أولي، اختبار سوق، ورقة شروط. «كارويا» فورمات مرافق أسرع وأقرب إلى الشارع، تتنافس فيه الأعمال الصغيرة على رأس مال للنمو ودعم تشغيلي.",
      },
      {
        en: "Together the two shows created a thirty-episode ecosystem for entrepreneurship programming, designed to be produced in parallel and broadcast across a single season.",
        ar: "معاً صنع العرضان منظومة من ثلاثين حلقة لبرامج ريادة الأعمال، مصممة للإنتاج بالتوازي والبث عبر موسم واحد.",
      },
    ],
    year: "2023",
    role: { en: "Format Creator · Executive Producer", ar: "مبتكر فورمات · منتج تنفيذي" },
    episodes: { en: "30 combined", ar: "30 حلقة مشتركة" },
    duration: { en: "45 min", ar: "45 دقيقة" },
    format: { en: "Entrepreneurship & pitch", ar: "ريادة أعمال وعروض" },
    broadcast: { en: "Dual-format season", ar: "موسم بفورماتين" },
    mechanics: [
      {
        label: { en: "The Pitch", ar: "العرض" },
        text: {
          en: "One minute in front of investors, product designers and competitors. No slides, no safety net.",
          ar: "دقيقة واحدة أمام مستثمرين ومصممي منتجات ومنافسين. بلا شرائح ولا شبكة أمان.",
        },
      },
      {
        label: { en: "The Market Test", ar: "اختبار السوق" },
        text: {
          en: "A week of real selling. The numbers, not the narrative, decide who advances.",
          ar: "أسبوع من البيع الحقيقي. الأرقام، لا الحكاية، تحدد من يتقدم.",
        },
      },
      {
        label: { en: "The Term Sheet", ar: "ورقة الشروط" },
        text: {
          en: "A live investor room, a decision in real time and terms read aloud on camera.",
          ar: "غرفة استثمار مباشرة، وقرار في الوقت الفعلي، وشروط تُقرأ بصوت عالٍ أمام الكاميرا.",
        },
      },
    ],
    impact: [
      { value: { en: "30", ar: "30" }, label: { en: "Combined episodes", ar: "حلقة مشتركة" } },
      { value: { en: "2", ar: "2" }, label: { en: "Connected formats", ar: "فورماتان متصلان" } },
      { value: { en: "1", ar: "1" }, label: { en: "Investor room", ar: "غرفة استثمار" } },
    ],
    festivals: [],
    stills: [
      { en: "The first pitch", ar: "العرض الأول" },
      { en: "Prototype week", ar: "أسبوع النموذج" },
      { en: "The market test", ar: "اختبار السوق" },
      { en: "Mentors in the room", ar: "المرشدون في الغرفة" },
      { en: "The term sheet", ar: "ورقة الشروط" },
    ],
  },
  {
    slug: "bride-of-the-flood",
    order: 8,
    category: "documentary",
    collection: "international",
    title: { en: "Bride of the Flood", ar: "عروس الفيضان" },
    subtitle: { en: "عروس الفيضان", ar: "Bride of the Flood" },
    tagline: {
      en: "A wedding dress, a rising river, a village holding its breath.",
      ar: "فستان عرس، ونهر يرتفع، وقرية تحبس أنفاسها.",
    },
    logline: {
      en: "In a riverine village, a young bride prepares for a wedding as the water climbs — a portrait of ceremony, memory and the cost of staying.",
      ar: "في قرية على ضفة نهر، تستعد عروس شابة لعرسها بينما يرتفع الماء: صورة للطقس والذاكرة وثمن البقاء.",
    },
    description: [
      {
        en: "Bride of the Flood was shot over two seasons in a village where the river is both calendar and threat. The film stays close to one family as a wedding is planned, postponed and re-planned against the water.",
        ar: "صُوّر «عروس الفيضان» على مدى موسمين في قرية يكون فيها النهر تقويماً وتهديداً معاً. يبقى الفيلم قريباً من عائلة واحدة بينما يُخطَّط عرس ويُؤجَّل ويُعاد التخطيط له أمام ارتفاع الماء.",
      },
      {
        en: "The result is a documentary about ritual as resistance: the dress, the guest list, the borrowed hall and the quiet negotiations that keep a community in place.",
        ar: "النتيجة فيلم وثائقي عن العرس كفعل مقاومة: الفستان، وقائمة المدعوين، والقاعة المستعارة، والمفاوضات الهادئة التي تُبقي المجتمع في مكانه.",
      },
    ],
    year: "2019",
    role: { en: "Producer", ar: "منتج" },
    episodes: { en: "Feature", ar: "فيلم طويل" },
    duration: { en: "52′ / 74′", ar: "52′ / 74′" },
    format: { en: "Observational documentary", ar: "فيلم وثائقي رصدي" },
    broadcast: { en: "Festival premiere · International", ar: "عرض أول في المهرجانات · دولي" },
    mechanics: [
      {
        label: { en: "Observational Camera", ar: "كاميرا رصدية" },
        text: {
          en: "No direct interviews, no guiding score; the story is caught as it happens.",
          ar: "بلا مقابلات مباشرة ولا موسيقى توجيهية؛ الحكاية تُلتقط وهي تحدث.",
        },
      },
      {
        label: { en: "Sound as Weather", ar: "الصوت كطقس" },
        text: {
          en: "The river, the rain and the sounds of the house carry the film's emotional rhythm.",
          ar: "النهر والمطر والأصوات المنزلية تتولى الإيقاع العاطفي للفيلم.",
        },
      },
      {
        label: { en: "The Long Return", ar: "العودة الطويلة" },
        text: {
          en: "A return to the village the following season, to see what actually changed.",
          ar: "عودة إلى القرية في الموسم التالي لمعرفة ما تغير فعلاً.",
        },
      },
    ],
    impact: [
      {
        value: { en: "Official Selection", ar: "اختيار رسمي" },
        label: { en: "Visions du Réel", ar: "مهرجان رؤى الواقع" },
      },
      {
        value: { en: "Official Selection", ar: "اختيار رسمي" },
        label: { en: "Ischia Film Festival", ar: "مهرجان إيشيا السينمائي" },
      },
      { value: { en: "2", ar: "2" }, label: { en: "Versions · 52′ / 74′", ar: "نسختان · 52′ / 74′" } },
    ],
    festivals: [
      {
        en: "Visions du Réel — Official Selection · Nyon, Switzerland",
        ar: "مهرجان رؤى الواقع — اختيار رسمي · نيون، سويسرا",
      },
      {
        en: "Ischia Film Festival — Official Selection · Ischia, Italy",
        ar: "مهرجان إيشيا السينمائي — اختيار رسمي · إيشيا، إيطاليا",
      },
    ],
    stills: [
      { en: "The dress, before the water", ar: "الفستان، قبل الماء" },
      { en: "The river at the edge of the yard", ar: "النهر على حدود الفناء" },
      { en: "A postponed henna night", ar: "ليلة حنّاء مؤجلة" },
      { en: "Borrowed chairs, borrowed hall", ar: "كراسٍ مستعارة وقاعة مستعارة" },
      { en: "The wedding, anyway", ar: "العرس، رغم كل شيء" },
    ],
  },
  {
    slug: "maher",
    order: 9,
    category: "documentary",
    collection: "international",
    title: { en: "Maher", ar: "ماهر" },
    subtitle: { en: "ماهر", ar: "Maher" },
    tagline: {
      en: "The man who repairs what the city forgets.",
      ar: "الرجل الذي يرمّم ما تنساه المدينة.",
    },
    logline: {
      en: "An intimate portrait of a craftsman whose workshop sits between a motorway and a vanishing neighbourhood — and who refuses to move.",
      ar: "صورة حميمة لحرفي تقع ورشته بين طريق سريع وحيّ يتبدّد، ويرفض أن يرحل.",
    },
    description: [
      {
        en: "Maher is a film about work, patience and the politics of staying put. The camera spends a year in a small workshop as orders slow, the street changes and a craft is passed on — or not.",
        ar: "«ماهر» فيلم عن العمل والصبر وسياسة البقاء في المكان. تمضي الكاميرا سنة كاملة في ورشة صغيرة بينما تتباطأ الطلبات ويتغير الشارع، وتنتقل الحرفة إلى تلميذ جديد أو لا تنتقل.",
      },
      {
        en: "Built from long observational passages and a single recurring soundscape, the film premiered on the international festival circuit before a limited theatrical run.",
        ar: "بُني الفيلم من مقاطع رصدية طويلة ومشهد صوتي واحد متكرر، وعُرض في المهرجانات الدولية قبل عرض سينمائي محدود.",
      },
    ],
    year: "2022",
    role: { en: "Producer", ar: "منتج" },
    episodes: { en: "Feature", ar: "فيلم طويل" },
    duration: { en: "68′", ar: "68′" },
    format: { en: "Observational documentary", ar: "فيلم وثائقي رصدي" },
    broadcast: { en: "International festival circuit", ar: "عرض في المهرجانات الدولية" },
    mechanics: [
      {
        label: { en: "One Room", ar: "غرفة واحدة" },
        text: {
          en: "The camera stays inside the workshop and lets the outside world be seen from the doorway.",
          ar: "تبقى الكاميرا داخل الورشة وتدع العالم الخارجي يُرى من الباب.",
        },
      },
      {
        label: { en: "The Hands", ar: "الأيدي" },
        text: {
          en: "Close, unhurried work shots that give the craft its dignity without narration.",
          ar: "لقطات قريبة غير مستعجلة للعمل تمنح الحرفة كرامتها بلا تعليق صوتي.",
        },
      },
      {
        label: { en: "The Street Outside", ar: "الشارع في الخارج" },
        text: {
          en: "The changing city is measured through the window: noise, orders, time.",
          ar: "يُقاس تغيّر المدينة عبر النافذة: الضجيج والطلبات والزمن.",
        },
      },
    ],
    impact: [
      {
        value: { en: "Official Selection", ar: "اختيار رسمي" },
        label: { en: "LOFF London", ar: "مهرجان لندن" },
      },
      {
        value: { en: "Official Selection", ar: "اختيار رسمي" },
        label: { en: "Écrans des Mondes, Paris", ar: "شاشات العالم، باريس" },
      },
      { value: { en: "68′", ar: "68′" }, label: { en: "Runtime", ar: "مدة العرض" } },
    ],
    festivals: [
      {
        en: "LOFF London — Official Selection · London, United Kingdom",
        ar: "مهرجان لندن — اختيار رسمي · لندن، المملكة المتحدة",
      },
      {
        en: "Écrans des Mondes — Official Selection · Paris, France",
        ar: "شاشات العالم — اختيار رسمي · باريس، فرنسا",
      },
    ],
    stills: [
      { en: "The workshop at seven", ar: "الورشة في السابعة" },
      { en: "Tools older than the street", ar: "أدوات أقدم من الشارع" },
      { en: "The order book", ar: "دفتر الطلبات" },
      { en: "Motorway light", ar: "ضوء الطريق السريع" },
      { en: "The last apprentice", ar: "آخر تلميذ" },
    ],
  },
  {
    slug: "no-return-flight",
    order: 10,
    category: "documentary",
    collection: "international",
    title: { en: "No-Return Flight", ar: "رحلة بلا عودة" },
    subtitle: { en: "رحلة بلا عودة", ar: "No-Return Flight" },
    tagline: {
      en: "The last stop is not on any map.",
      ar: "المحطة الأخيرة ليست على أي خريطة.",
    },
    logline: {
      en: "A field diary from Miankaleh, where migrating birds, shrinking water and a community's future meet at the edge of the Caspian.",
      ar: "يوميات ميدانية من ميانكاله، حيث تلتقي الطيور المهاجرة والمياه المتراجعة ومستقبل مجتمع عند حافة بحر قزوين.",
    },
    description: [
      {
        en: "No-Return Flight follows the wetland through a single migration cycle, recording what arrives, what disappears and what the people who live there choose to do about it.",
        ar: "يتابع «رحلة بلا عودة» الأراضي الرطبة عبر دورة هجرة واحدة، مسجلاً ما يصل وما يختفي وما يختار السكان فعله حيال ذلك.",
      },
      {
        en: "The film is built from field recordings, long-lens observation and interviews with rangers, fishermen and farmers — an ecological portrait that stays human.",
        ar: "بُني الفيلم من تسجيلات ميدانية ومراقبة بعدسات طويلة ومقابلات مع حراس وصيادين ومزارعين: صورة بيئية تبقى إنسانية.",
      },
    ],
    year: "2025",
    role: { en: "Producer", ar: "منتج" },
    episodes: { en: "Feature", ar: "فيلم طويل" },
    duration: { en: "80′", ar: "80′" },
    format: { en: "Environmental documentary", ar: "فيلم وثائقي بيئي" },
    broadcast: { en: "Festival submission · 2025", ar: "تقديم للمهرجانات · 2025" },
    mechanics: [
      {
        label: { en: "Migration Calendar", ar: "تقويم الهجرة" },
        text: {
          en: "The film is built around the birds' arrival and departure, not the production schedule.",
          ar: "بُني الفيلم على وصول الطيور ورحيلها، لا على تقويم الإنتاج.",
        },
      },
      {
        label: { en: "Field Recordings", ar: "تسجيلات ميدانية" },
        text: {
          en: "Wind, water and engines record the ecological condition as it sounds.",
          ar: "الرياح والماء والمحركات تسجل الحالة البيئية كما تُسمع.",
        },
      },
      {
        label: { en: "The Waterline", ar: "خط الماء" },
        text: {
          en: "Simple measurements taken over months tell a story no single image can carry.",
          ar: "قياسات بسيطة على مدى أشهر تحكي قصة لا تستطيع صورة واحدة حملها.",
        },
      },
    ],
    impact: [
      { value: { en: "80′", ar: "80′" }, label: { en: "Runtime", ar: "مدة العرض" } },
      {
        value: { en: "18", ar: "18" },
        label: { en: "Months in the field", ar: "شهراً في الميدان" },
      },
      {
        value: { en: "Miankaleh", ar: "ميانكاله" },
        label: { en: "Caspian wetland", ar: "أرض رطبة على بحر قزوين" },
      },
    ],
    festivals: [],
    stills: [
      { en: "The waterline", ar: "خط الماء" },
      { en: "A migration morning", ar: "صباح الهجرة" },
      { en: "Reed beds and engine noise", ar: "القصب وضجيج المحركات" },
      { en: "The ranger's notebook", ar: "دفتر الحارس" },
      { en: "Where the map ends", ar: "حيث تنتهي الخريطة" },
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

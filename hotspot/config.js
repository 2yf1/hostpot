/*
 * Fikr Soft — إعدادات قالب MikroTik Hotspot
 * ------------------------------------------------------------
 * هذا الملف هو حلقة الوصل بين لوحة التحكم وقالب Hotspot.
 * يُقرأ من المتصفح عبر الوسم:
 *   <script src="config.js"></script>
 *   <script src="hotspot-config.js"></script>
 *
 * الملف مستقل ولا يعتمد على أي مكتبة خارجية.
 * إذا حُذف أو فشل تحميله، يبقى القالب يعمل بالنصوص الافتراضية
 * المكتوبة داخل صفحات HTML.
 *
 * لا تضع هنا أي متغيرات MikroTik بصيغة $(...) لأن هذا الملف
 * يُنفَّذ في المتصفح بعد معالجة الراوتر للصفحة.
 */
window.HOTSPOT_CONFIG = {
  version: 2,

  brand: {
    // اسم الشبكة الظاهر أعلى الصفحات — قابل للتعديل من اللوحة.
    name: "شبكة الإنترنت",
    subtitle: "شبكة إنترنت سريعة وآمنة",
    // «فكر سوفت» تظهر هنا فقط كحقوق نشر.
    copyright: "فكر سوفت © 2026 — جميع الحقوق محفوظة",
    // اتركه فارغاً لعرض أيقونة الشبكة العامة. عند رفع شعار يُستبدل تلقائياً.
    logoUrl: "",
  },

  theme: {
    // dark أو light — يُطبَّق كسمة على وسم html.
    mode: "dark",
    primary: "#22d3ee",
    primaryDark: "#0e7490",
    primaryLight: "#67e8f9",
    secondary: "#0d9488",
    accent: "#f4c56a",
    fontFamily: '"Cairo", Tahoma, Arial, sans-serif',
    titleSize: "19px",
    buttonFontSize: "14px",
    radiusMd: "14px",
    radiusLg: "20px",
    containerWidth: "540px",
    inputHeight: "52px",
    buttonHeight: "50px",
    // خلفية اختيارية للصفحات. اتركها فارغة للاحتفاظ بتدرج القالب.
    backgroundImage: "",
    dark: {
      bgMain: "#070d19",
      bgSecondary: "#0b1628",
      bgSurface: "#0d1a2e",
      card: "#0b182a",
      textPrimary: "#eef6ff",
      textSecondary: "#b8c9e2",
      textMuted: "#7f94b4",
      border: "#1f3a5c",
    },
    light: {
      bgMain: "#f3f7fc",
      bgSecondary: "#e7f0fa",
      bgSurface: "#ffffff",
      card: "#ffffff",
      textPrimary: "#0b1f33",
      textSecondary: "#42566e",
      textMuted: "#7286a0",
      border: "#d9e4f0",
    },
  },

  ads: {
    enabled: true,
    autoplay: true,
    // ثواني الانتقال التلقائي بين الإعلانات.
    interval: 8,
    // يمكن تفعيل الإعلانات لكل صفحة على حدة.
    pages: {
      login: true,
      status: true,
      advert: true,
      logout: false,
    },
    // أضف عدداً غير محدود. تُعرض الصورة داخل إطار عريض 16:9 مدمج في البطاقة.
    items: [
      {
        image: "img/ad-01.svg",
        caption: "إنترنت بسرعة الضوء",
        alt: "إعلان — إنترنت بسرعة الضوء",
        link: "",
        visible: true,
      },
      {
        image: "img/ad-02.svg",
        caption: "كروت وباقات مميزة",
        alt: "إعلان — كروت وباقات مميزة",
        link: "",
        visible: true,
      },
      {
        image: "img/ad-03.svg",
        caption: "دعم فني قريب منك",
        alt: "إعلان — دعم فني قريب منك",
        link: "",
        visible: true,
      },
    ],
  },

  animations: {
    enabled: true,
    // fade | slide | float | glow
    type: "fade",
    duration: 650,
    pages: {
      login: true,
      status: true,
      logout: true,
      error: false,
      advert: false,
      alogin: false,
    },
  },

  // إظهار/إخفاء العناصر بدون حذف أي وظيفة من القالب.
  visibility: {
    login: {
      brand: true,
      ads: true,
      welcome: true,
      ticker: true,
      wallet: true,
      speed: true,
      voucher: true,
      submit: true,
      prices: true,
      stores: true,
      contact: true,
      copyright: true,
    },
    status: {
      brand: true,
      ads: true,
      success: true,
      greeting: true,
      details: true,
      refresh: true,
      rest: true,
      speed: true,
      logout: true,
      footer: true,
    },
    logout: {
      brand: true,
      ads: true,
      details: true,
      actions: true,
      footer: true,
    },
    error: {
      brand: true,
      footer: true,
    },
    advert: {
      brand: true,
      ads: true,
      footer: true,
    },
    alogin: {
      brand: true,
      footer: true,
    },
  },

  login: {
    pageTitle: "تسجيل الدخول",
    welcome: {
      enabled: true,
      text: "أهلاً بك، نتمنى لك تجربة سريعة وآمنة",
    },
    ticker: {
      enabled: true,
      items: [
        { icon: "✦", text: "استخدم الإنترنت فيما يرضي الله، فالله يراك." },
        {
          icon: "◆",
          text: "شبكة الإنترنت تقدم دعماً فنياً سريعاً على مدار اليوم.",
        },
        { icon: "◈", text: "احتفظ برقم الكرت حتى نهاية صلاحيته." },
      ],
    },
    heading: {
      title: "تسجيل الدخول",
      subtitle: "أدخل رقم الكرت للاستمتاع بالإنترنت",
    },
    voucher: {
      label: "رقم كرت الإنترنت",
      placeholder: "أدخل رقم الكرت هنا",
      submitText: "دخول إلى الإنترنت",
      iconUrl: "img/password.svg",
    },
    wallet: {
      enabled: true,
      title: "الشراء عبر محفظة جيب",
      logoUrl: "img/jaib.svg",
      codeLabel: "كود الشبكة — انقر للنسخ",
      code: "21223",
      copyToast: "تم نسخ كود الشبكة بنجاح",
      steps: [
        "شحن المحفظة عبر تطبيق جيب",
        "اختر الإنترنت والهاتف الثابت",
        "ادخل إلى كروت الشبكات",
        "كود الشبكة : {code}",
        "اختر فئة الكرت المطلوبة",
      ],
    },
    prices: {
      enabled: true,
      buttonText: "◈ أسعار الكروت",
      title: "أسعار وفئات الكروت",
      subtitle: "اختر الباقة المناسبة لك",
      closeText: "إغلاق",
      currency: "ريال",
      items: [
        {
          value: "100",
          duration: "4 ساعات",
          quota: "350 ميجا",
          validity: "4 أيام",
          visible: true,
        },
        {
          value: "200",
          duration: "10 ساعات",
          quota: "800 ميجا",
          validity: "10 أيام",
          visible: true,
        },
        {
          value: "250",
          duration: "12 ساعة",
          quota: "1024 ميجا",
          validity: "12 يوم",
          visible: true,
        },
        {
          value: "500",
          duration: "24 ساعة",
          quota: "2200 ميجا",
          validity: "20 يوم",
          visible: true,
        },
      ],
    },
    stores: {
      enabled: true,
      buttonText: "أماكن بيع الكروت",
      title: "أماكن بيع الكروت",
      subtitle: "يمكنك شراء الكروت من هذه الأماكن",
      closeText: "إغلاق",
      items: [
        { name: "بقالة علي", phone: "", address: "", visible: true },
        { name: "بقالة أحمد", phone: "", address: "", visible: true },
        { name: "بقالة محمد", phone: "", address: "", visible: true },
        { name: "بقالة السلام", phone: "", address: "", visible: true },
        { name: "بقالة النور", phone: "", address: "", visible: true },
      ],
    },
    speed: {
      enabled: true,
      label: "سرعة الاتصال",
      modalTitle: "اختر السرعة المطلوبة",
      modalSubtitle: "يمكنك تغيير السرعة قبل تسجيل الدخول",
      default: "normal",
      options: [
        {
          id: "weak",
          name: "السرعة الضعيفة",
          emoji: "🐢",
          rate: "128K/512K",
          visible: true,
        },
        {
          id: "normal",
          name: "السرعة العادية (الافتراضية)",
          emoji: "⭐",
          rate: "256K/1M",
          visible: true,
        },
        {
          id: "medium",
          name: "السرعة المتوسطة",
          emoji: "⚡",
          rate: "512K/2M",
          visible: true,
        },
        {
          id: "high",
          name: "السرعة العالية",
          emoji: "🚀",
          rate: "1M/4M",
          visible: true,
        },
        {
          id: "very_high",
          name: "السرعة العالية جداً",
          emoji: "🔥",
          rate: "1256K/8M",
          visible: true,
        },
      ],
    },
    contact: {
      enabled: true,
      title: "تواصل معنا",
      buttonText: "تواصل معنا",
      modalTitle: "تواصل معنا",
      modalSubtitle: "يمكنك التواصل معنا مباشرة عبر الهاتف أو الواتساب.",
      items: [
        { type: "phone", label: "الهاتف", value: "", visible: true },
        { type: "whatsapp", label: "واتساب", value: "", visible: true },
        { type: "address", label: "العنوان", value: "", visible: true },
      ],
    },
  },

  status: {
    title: "حالة الاتصال",
    subtitle: "متابعة الجلسة والاستخدام",
    successTitle: "تم تسجيل الدخول بنجاح",
    successText: "اتصالك بالإنترنت نشط الآن",
    greetingTrial: "مرحباً بك",
    greetingUserPrefix: "مرحباً بك،",
    detailsTitle: "بيانات الكرت",
    details: [
      { key: "username", label: "اسم المستخدم", visible: true },
      { key: "ip", label: "عنوان IP", visible: true },
      { key: "uptime", label: "الوقت المستخدم", visible: true },
      { key: "remaining", label: "الوقت المتبقي", visible: true },
      { key: "download", label: "التحميل المستخدم", visible: true },
      { key: "upload", label: "الرفع المستخدم", visible: true },
      { key: "balance", label: "الرصيد المتبقي", visible: true },
      { key: "currentSpeed", label: "السرعة الحالية", visible: true },
    ],
    labels: {
      username: "اسم المستخدم",
      ip: "عنوان IP",
      download: "التحميل المستخدم",
      upload: "الرفع المستخدم",
      uptime: "الوقت المستخدم",
      remaining: "الوقت المتبقي",
      balance: "الرصيد المتبقي",
      currentSpeed: "السرعة الحالية",
    },
    refresh: {
      enabled: true,
      showToggle: false,
      label: "التحديث التلقائي",
      onText: "مفعّل",
      offText: "متوقف",
      countdownText: "إعادة التحديث بعد",
      unavailableText: "التحديث التلقائي غير متاح في هذه الجلسة",
    },
    rest: {
      enabled: true,
      showButton: true,
      buttonText: "الدخول للاستراحة",
      link: "http://10.10.10.10",
      autoRedirect: true,
      seconds: 30,
      label: "الدخول للاستراحة",
      unitText: "ث",
      countdownText: "سيتم توجيهك تلقائياً خلال",
    },
    speedChange: {
      enabled: true,
      buttonText: "تغيير السرعة",
      title: "تغيير سرعة الاتصال",
      subtitle: "سيتم إنهاء الجلسة وإعادة تسجيل الدخول لتطبيق السرعة المختارة.",
      currentLabel: "السرعة المختارة",
      confirmText: "تطبيق وإعادة الدخول",
      cancelText: "إلغاء",
      note: "يتطلب وجود ملف تعريف مطابق لمعرّف السرعة في الراوتر.",
    },
    logoutText: "تسجيل الخروج",
    footer: {
      name: "شبكة الإنترنت",
      text: "نتمنى لكم وقتاً ممتعاً",
    },
  },

  logout: {
    title: "تم تسجيل الخروج",
    heading: "تم تسجيل الخروج بنجاح",
    message: "تم إنهاء اتصالك بالشبكة بنجاح. نأمل أن نراك مجدداً.",
    detailsTitle: "بيانات الكرت",
    details: [
      { key: "username", label: "اسم المستخدم", visible: true },
      { key: "ip", label: "عنوان IP", visible: true },
      { key: "mac", label: "عنوان MAC", visible: true },
      { key: "uptime", label: "الوقت المستخدم", visible: true },
      { key: "remaining", label: "الوقت المتبقي", visible: true },
      { key: "download", label: "التحميل المستخدم", visible: true },
      { key: "upload", label: "الرفع المستخدم", visible: true },
      { key: "balance", label: "الرصيد المتبقي", visible: true },
    ],
    labels: {
      username: "اسم المستخدم",
      ip: "عنوان IP",
      mac: "عنوان MAC",
      uptime: "الوقت المستخدم",
      remaining: "الوقت المتبقي",
      download: "التحميل المستخدم",
      upload: "الرفع المستخدم",
      balance: "الرصيد المتبقي",
    },
    currentLoginText: "الدخول بالكرت الحالي",
    newLoginText: "تسجيل خروج / دخول بكرت آخر",
    footer: {
      name: "شبكة الإنترنت",
      text: "نسعد بزيارتكم دائماً",
    },
  },

  error: {
    title: "خطأ في الاتصال",
    heading: "حدث خطأ أثناء الاتصال",
    descriptionLine1: "تعذر إكمال عملية تسجيل الدخول.",
    descriptionLine2: "يرجى مراجعة سبب الخطأ والمحاولة مرة أخرى.",
    backText: "العودة إلى تسجيل الدخول",
    footer: "فكر سوفت © 2026 — جميع الحقوق محفوظة",
  },

  advert: {
    title: "إعلان الشبكة",
    heading: "إعلان الشبكة",
    message: "يرجى الانتظار، جارٍ فتح الإعلان وإعادتك إلى الصفحة المطلوبة.",
    manualText: "فتح الإعلان يدوياً",
    footer: "فكر سوفت © 2026 — جميع الحقوق محفوظة",
  },

  alogin: {
    title: "تم تسجيل الدخول",
    heading: "تم تسجيل الدخول بنجاح",
    messageLine1: "مرحباً بك، جارٍ تحويلك الآن.",
    messageLine2: "جارٍ تحويلك إلى الصفحة المطلوبة...",
    linkText: "إذا لم يتم تحويلك تلقائياً، اضغط هنا",
    footer: "نتمنى لك تصفحاً ممتعاً",
  },
};

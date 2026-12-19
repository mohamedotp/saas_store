export const TRUSTED_MERCHANTS = [
  { name: 'أزياء النيل', category: 'ملابس وأزياء', city: 'القاهرة' },
  { name: 'كايرو هوم', category: 'أثاث ومفروشات', city: 'الجيزة' },
  { name: 'بيوتي هاوس', category: 'تجميل وعناية', city: 'الإسكندرية' },
  { name: 'إلكترو بلس', category: 'إلكترونيات', city: 'المنصورة' },
  { name: 'مطبخ الشيف', category: 'مأكولات ومنتجات غذائية', city: 'طنطا' },
  { name: 'خطوة للأحذية', category: 'أحذية وحقائب', city: 'القاهرة الجديدة' },
];

export const PLATFORM_FEATURES = [
  {
    id: 'products',
    title: 'إدارة المنتجات والكتالوج',
    shortDesc: 'أضف منتجات غير محدودة مع متغيرات المقاسات والألوان والصور عالية الدقة.',
    fullDesc:
      'نظّم كتالوج متجرك بمرونة كاملة: دعم كامل للمنتجات متعددة المتغيرات (مقاس، لون، خامة)، إدارة التصنيفات والعلامات التجارية، ورفع صور متعددة مع تحسين تلقائي لسرعة التصفح.',
    iconName: 'Package',
    badge: 'أساسي',
    highlights: [
      'متغيرات غير محدودة (ألوان ومقاسات)',
      'باركود وSKU مخصص لكل صنف',
      'استيراد وتصدير جماعي عبر Excel',
    ],
  },
  {
    id: 'orders',
    title: 'إدارة الطلبات لحظياً',
    shortDesc: 'تابع كل طلب من لحظة الشراء حتى التسليم مع إشعارات فورية للعملاء.',
    fullDesc:
      'لوحة طلبات مركزية تتيح لك مراجعة الطلبات الجديدة، تأكيدها بضغطة زر، طباعة بوالص الشحن، وتحديث حالة التوصيل مع إرسال تنبيهات تلقائية للعميل.',
    iconName: 'ShoppingBag',
    badge: 'ذكي',
    highlights: [
      'تتبع مراحل الطلب خطوة بخطوة',
      'تأكيد تلقائي للطلبات عبر واتساب (تجريبي)',
      'إدارة المرتجعات والاستبدال بسهولة',
    ],
  },
  {
    id: 'inventory',
    title: 'مراقبة المخزون والفروع',
    shortDesc: 'تنبيهات ذكية قبل نفاد الكمية ومزامنة فورية بين المتجر الإلكتروني والفرع.',
    fullDesc:
      'لا تخسر مبيعاتك بسبب نفاد المخزون المفاجئ. نظام جرد دقيق يسجل كل حركة دخول وخروج، ويربط مستودعاتك أو فروعك الفعلية مع متجرك الإلكتروني لحظياً.',
    iconName: 'Boxes',
    badge: 'متقدم',
    highlights: [
      'تنبيهات الحد الأدنى للمخزون',
      'جرد متعدد المستودعات والفروع',
      'سجل كامل لحركات المخزون والموظفين',
    ],
  },
  {
    id: 'customization',
    title: 'تخصيص مظهر المتجر',
    shortDesc: 'قوالب عربية عصرية قابلة للتعديل بالكامل لتعكس هوية علامتك التجارية.',
    fullDesc:
      'اختر من مكتبة قوالب مصممة خصيصاً للسوق المصري، وعدّل الألوان والخطوط والبانرات وترتيب الأقسام بسهولة تامة دون كتابة سطر كود واحد.',
    iconName: 'Palette',
    badge: 'مرن',
    highlights: [
      'تخصيص الألوان والشعار والبانرات',
      'متوافق 100% مع الموبايل والتابلت',
      'ربط دومين خاص (yourstore.com)',
    ],
  },
  {
    id: 'payments',
    title: 'بوابات الدفع المصرية',
    shortDesc: 'استقبل مدفوعاتك عبر فودافون كاش، إنستاباي، البطاقات البنكية، والدفع عند الاستلام.',
    fullDesc:
      'وفر لعملائك طرق الدفع التي يثقون بها في مصر لتقليل نسبة إلغاء الطلبات. يدعم النظام الدفع عند الاستلام وربط المحافظ الإلكترونية والبطاقات البنكية.',
    iconName: 'CreditCard',
    badge: 'تكامل تجريبي',
    isDemoIntegration: true,
    highlights: [
      'فودافون كاش وأورانج كاش واتصالات كاش (Demo)',
      'إنستاباي والبطاقات البنكية Visa / Mastercard (Demo)',
      'الدفع عند الاستلام مع رسوم تحصيل مرنة',
    ],
  },
  {
    id: 'shipping',
    title: 'تكامل شركات الشحن',
    shortDesc: 'تسعير تلقائي للشحن حسب المحافظة وإصدار بوالص الشحن مباشرة من لوحتك.',
    fullDesc:
      'اضبط أسعار الشحن لكل محافظات مصر بمرونة، أو اربط متجرك مع شركات الشحن المحلية لإصدار البوالص وتتبع الشحنات تلقائياً.',
    iconName: 'Truck',
    badge: 'تكامل تجريبي',
    isDemoIntegration: true,
    highlights: [
      'ربط تجريبي مع بوسطة، أرامكس، ومايلرز',
      'تسعير ذكي لكل محافظة ومدينة في مصر',
      'تتبع مباشر لحالة الشحنة للعميل',
    ],
  },
  {
    id: 'marketing',
    title: 'أدوات التسويق وزيادة المبيعات',
    shortDesc: 'كوبونات خصم، عروض فلاش، استعادة السلات المتروكة، وربط بيكسل فيسبوك وتيك توك.',
    fullDesc:
      'ضاعف معدل التحويل في متجرك باستخدام أدوات تسويقية مدمجة: أكواد خصم مخصصة، عروض اشترِ قطعة واحصل على الأخرى، وربط سهل مع منصات الإعلانات.',
    iconName: 'Megaphone',
    badge: 'نمو',
    highlights: [
      'كوبونات خصم ونسب مئوية مرنة',
      'استعادة السلات المتروكة تلقائياً',
      'ربط Meta Pixel وTikTok Pixel وGoogle Analytics',
    ],
  },
  {
    id: 'analytics',
    title: 'التقارير والتحليلات المالية',
    shortDesc: 'اعرف صافي أرباحك، أكثر المنتجات مبيعاً، ومصادر الزيارات في لوحة واحدة.',
    fullDesc:
      'اتخذ قرارات مبنية على الأرقام الحقيقية: تقارير يومية وشهرية للمبيعات، هامش الربح، سلوك العملاء، وأداء الحملات الإعلانية بالجنيه المصري.',
    iconName: 'BarChart3',
    badge: 'رؤية شاملة',
    highlights: [
      'لوحة مؤشرات لحظية بالجنيه المصري',
      'تقارير أكثر المنتجات والمدن طلباً',
      'تصدير التقارير للمحاسبة والضرائب',
    ],
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'أنشئ حسابك في دقيقة',
    description: 'سجل بيانات متجرك الأساسية واختر اسم النطاق الفرعي المجاني بدون تعقيد أو بطاقة بنكية.',
    iconName: 'UserPlus',
  },
  {
    step: '02',
    title: 'اختر القالب وأضف منتجاتك',
    description: 'انتقِ قالباً يناسب نشاطك التجاري وعدّل ألوانه، ثم أضف منتجاتك بصورها وأسعارها بالجنيه.',
    iconName: 'LayoutTemplate',
  },
  {
    step: '03',
    title: 'فعّل الدفع والشحن',
    description: 'حدد مناطق التوصيل في مصر وأسعارها، واختر طرق الدفع المناسبة لعملائك.',
    iconName: 'Sliders',
  },
  {
    step: '04',
    title: 'أطلق متجرك وابدأ البيع',
    description: 'شارك رابط متجرك على فيسبوك وإنستجرام وواتساب واستقبل الطلبات من لوحة تحكم واحدة.',
    iconName: 'Rocket',
  },
];

export const STORE_TEMPLATES = [
  {
    id: 'nile-fashion',
    name: 'أزياء النيل',
    category: 'fashion',
    categoryLabel: 'أزياء وموضة',
    layoutStyle: 'editorial-fashion',
    description: 'قالب عصري بمساحات عرض واسعة للصور، مثالي لمتاجر الملابس والكاجوال والبراندات المحلية.',
    accentColor: '#059669',
    headerBg: '#064e3b',
    bgTone: 'from-emerald-50 to-teal-50',
    badge: 'الأكثر استخداماً',
    planRequired: 'المجانية',
    heroImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&q=80',
    heroHeadline: 'تشكيلة القطن المصري 2027',
    features: ['معرض صور متعدد الزوايا', 'محدد المقاسات والألوان', 'شريط عروض علوي'],
    sampleProducts: [
      {
        name: 'تيشيرت قطن مصري أوفر سايز',
        price: 450,
        oldPrice: 560,
        tag: 'جديد',
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80',
      },
      {
        name: 'جاكيت جينز كلاسيك',
        price: 1290,
        oldPrice: 1550,
        tag: 'الأكثر مبيعاً',
        image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&q=80',
      },
      {
        name: 'بنطلون كارجو عملي',
        price: 780,
        oldPrice: 900,
        tag: 'خصم 15%',
        image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400&q=80',
      },
    ],
  },
  {
    id: 'cairo-tech',
    name: 'كايرو تك',
    category: 'electronics',
    categoryLabel: 'إلكترونيات',
    layoutStyle: 'dark-tech',
    description: 'تصميم تقني داكن منظم يبرز المواصفات الفنية والمقارنات لمتاجر الهواتف والإكسسوارات واللابتوب.',
    accentColor: '#2563eb',
    headerBg: '#0f172a',
    bgTone: 'from-blue-50 to-indigo-50',
    badge: 'ثيم داكن تقني',
    planRequired: 'البداية',
    heroImage: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=900&q=80',
    heroHeadline: 'أحدث الأجهزة والإكسسوارات الأصلية',
    features: ['جدول مواصفات فنية', 'فلترة متقدمة حسب السعر والماركة', 'شارة الضمان'],
    sampleProducts: [
      {
        name: 'سماعة لاسلكية عازلة للضوضاء',
        price: 1850,
        oldPrice: 2200,
        tag: 'ضمان سنة',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80',
      },
      {
        name: 'ساعة ذكية رياضية AMOLED',
        price: 2400,
        oldPrice: 2800,
        tag: 'الأكثر طلباً',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80',
      },
      {
        name: 'كيبورد ميكانيكي احترافي',
        price: 1450,
        oldPrice: 1700,
        tag: 'شحن سريع',
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&q=80',
      },
    ],
  },
  {
    id: 'roza-beauty',
    name: 'روزا بيوتي',
    category: 'beauty',
    categoryLabel: 'تجميل وعناية',
    layoutStyle: 'soft-beauty',
    description: 'قالب أنيق بألوان ناعمة وحواف دائرية يبرز منتجات العناية بالبشرة والشعر ومستحضرات التجميل.',
    accentColor: '#db2777',
    headerBg: '#831843',
    bgTone: 'from-rose-50 to-pink-50',
    badge: 'تصميم ناعم',
    planRequired: 'المجانية',
    heroImage: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900&q=80',
    heroHeadline: 'روتينك اليومي للعناية الطبيعية',
    features: ['قسم روتين العناية المتكامل', 'تقييمات العملاء بالصور', 'باقات الهدايا'],
    sampleProducts: [
      {
        name: 'سيروم فيتامين سي للوجه',
        price: 420,
        oldPrice: 500,
        tag: 'طبيعي 100%',
        image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80',
      },
      {
        name: 'مجموعة العناية بالبشرة',
        price: 890,
        oldPrice: 1100,
        tag: 'عرض الباقة',
        image: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&q=80',
      },
      {
        name: 'عطر زهور فرنسي 100 مل',
        price: 1250,
        oldPrice: 1450,
        tag: 'الأكثر مبيعاً',
        image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=400&q=80',
      },
    ],
  },
  {
    id: 'bayt-furniture',
    name: 'بيت الأثاث',
    category: 'furniture',
    categoryLabel: 'أثاث ومفروشات',
    layoutStyle: 'warm-furniture',
    description: 'تصميم دافئ وراقٍ لعرض قطع الأثاث والديكور والمفروشات المنزلية بتفاصيل الأبعاد والخامات.',
    accentColor: '#d97706',
    headerBg: '#451a03',
    bgTone: 'from-amber-50 to-orange-50',
    badge: 'عرض ديكور',
    planRequired: 'الاحترافية',
    heroImage: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=900&q=80',
    heroHeadline: 'أثاث مودرن يجمع بين الراحة والفخامة',
    features: ['عرض الأبعاد والخامات', 'معرض غرف ملهمة', 'حساب شحن القطع الكبيرة'],
    sampleProducts: [
      {
        name: 'كرسي استرخاء مودرن قطيفة',
        price: 4800,
        oldPrice: 5600,
        tag: 'صناعة مصرية',
        image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=400&q=80',
      },
      {
        name: 'أباجورة ديكور خشب زان',
        price: 1150,
        oldPrice: 1400,
        tag: 'جودة عالية',
        image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&q=80',
      },
      {
        name: 'طاولة قهوة مودرن',
        price: 3200,
        oldPrice: 3800,
        tag: 'توصيل مجاني',
        image: 'https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=400&q=80',
      },
    ],
  },
  {
    id: 'sofra-food',
    name: 'سفرة ومذاق',
    category: 'food',
    categoryLabel: 'مأكولات ومطاعم',
    layoutStyle: 'food-menu',
    description: 'قالب سريع الطلب مصمم للمطاعم، الحلويات، والمنتجات الغذائية المنزلية مع تحديد مناطق التوصيل.',
    accentColor: '#ea580c',
    headerBg: '#7c2d12',
    bgTone: 'from-orange-50 to-red-50',
    badge: 'قائمة طلب سريع',
    planRequired: 'البداية',
    heroImage: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=900&q=80',
    heroHeadline: 'أشهى المأكولات والحلويات الطازجة يومياً',
    features: ['قائمة طعام مصنفة', 'اختيار الإضافات والصوصات', 'تحديد وقت التوصيل'],
    sampleProducts: [
      {
        name: 'بوكس حلويات شرقية مشكل',
        price: 380,
        oldPrice: 450,
        tag: 'طازج يومياً',
        image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400&q=80',
      },
      {
        name: 'برجر مشوي دبل شيدر',
        price: 210,
        oldPrice: 250,
        tag: 'الأكثر طلباً',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80',
      },
      {
        name: 'قهوة مختصة محمصة',
        price: 290,
        oldPrice: 340,
        tag: 'أصلي',
        image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&q=80',
      },
    ],
  },
  {
    id: 'khatwa-street',
    name: 'خطوة ستريت',
    category: 'fashion',
    categoryLabel: 'أزياء وموضة',
    layoutStyle: 'streetwear-bold',
    description: 'قالب جريء لمتاجر الأحذية الرياضية وملابس الشباب والستريت وير مع عداد عروض الفلاش.',
    accentColor: '#4f46e5',
    headerBg: '#1e1b4b',
    bgTone: 'from-indigo-50 to-violet-50',
    badge: 'ستريت وير جريء',
    planRequired: 'الاحترافية',
    heroImage: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=900&q=80',
    heroHeadline: 'إصدارات السنيكرز والستريت وير الحصرية',
    features: ['عداد تنازلي للعروض', 'دليل مقاسات تفاعلي', 'نظرة سريعة للمنتج'],
    sampleProducts: [
      {
        name: 'سنيكرز رياضي مريح',
        price: 1150,
        oldPrice: 1400,
        tag: 'إصدار محدود',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80',
      },
      {
        name: 'هودي شتوي مبطن',
        price: 690,
        oldPrice: 820,
        tag: 'وصل حديثاً',
        image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&q=80',
      },
      {
        name: 'كاب كاجوال مطرز',
        price: 220,
        oldPrice: 280,
        tag: 'خصم 20%',
        image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=400&q=80',
      },
    ],
  },
];

export const TEMPLATE_CATEGORIES = [
  { id: 'all', label: 'الكل' },
  { id: 'fashion', label: 'أزياء وموضة' },
  { id: 'electronics', label: 'إلكترونيات' },
  { id: 'beauty', label: 'تجميل وعناية' },
  { id: 'furniture', label: 'أثاث ومفروشات' },
  { id: 'food', label: 'مأكولات ومطاعم' },
];

export const PRICING_PLANS = [
  {
    id: 'free',
    name: 'المجانية',
    englishName: 'Free',
    monthlyPrice: 0,
    yearlyPrice: 0,
    description: 'مثالية لتجربة المنصة وإطلاق أول متجر إلكتروني لك بدون تكاليف.',
    recommended: false,
    ctaLabel: 'ابدأ مجاناً',
    limits: {
      products: 'حتى 25 منتج',
      orders: 'حتى 50 طلب / شهر',
      staff: 'مستخدم واحد (المالك)',
      storage: '500 ميجابايت صور',
    },
    features: [
      'نطاق فرعي مجاني (store.rawaj.eg)',
      'حتى 25 منتجاً في المتجر',
      'الدفع عند الاستلام',
      'قوالب مجانية متجاوبة',
      'لوحة تحكم أساسية للطلبات',
      'دعم فني عبر البريد الإلكتروني',
    ],
  },
  {
    id: 'starter',
    name: 'البداية',
    englishName: 'Starter',
    monthlyPrice: 299,
    yearlyPrice: 239,
    description: 'للمتاجر الناشئة التي تبحث عن دومين خاص وتكاملات دفع وشحن أساسية.',
    recommended: false,
    ctaLabel: 'اشترك في البداية',
    limits: {
      products: 'حتى 250 منتج',
      orders: 'طلبات غير محدودة',
      staff: 'حتى 3 موظفين',
      storage: '5 جيجابايت صور',
    },
    features: [
      'ربط دومين خاص (yourstore.com)',
      'حتى 250 منتجاً بمتغيرات متعددة',
      'طلبات شهرية غير محدودة',
      'كوبونات الخصم والعروض الترويجية',
      'ربط بيكسل فيسبوك وتيك توك',
      'تكاملات الدفع والشحن (تجريبي)',
    ],
  },
  {
    id: 'pro',
    name: 'الاحترافية',
    englishName: 'Pro',
    monthlyPrice: 499,
    yearlyPrice: 399,
    description: 'الخيار الأفضل للعلامات التجارية النشطة التي تحتاج أتمتة كاملة وتقارير متقدمة.',
    recommended: true,
    ctaLabel: 'ابدأ بالباقة الاحترافية',
    limits: {
      products: 'منتجات غير محدودة',
      orders: 'طلبات غير محدودة',
      staff: 'حتى 10 موظفين بصلاحيات',
      storage: '25 جيجابايت صور',
    },
    features: [
      'كل مميزات باقة البداية',
      'منتجات غير محدودة وفروع متعددة',
      'استعادة السلات المتروكة تلقائياً',
      'تقارير الأرباح والمخزون المتقدمة',
      'إزالة شعار المنصة من الفوتر',
      'أولوية الدعم الفني عبر واتساب',
    ],
  },
  {
    id: 'business',
    name: 'الأعمال',
    englishName: 'Business',
    monthlyPrice: 999,
    yearlyPrice: 799,
    description: 'للشركات والمتاجر الكبرى ذات حجم الطلبات العالي والفروع المتعددة.',
    recommended: false,
    ctaLabel: 'اختر باقة الأعمال',
    limits: {
      products: 'غير محدود',
      orders: 'غير محدود',
      staff: 'موظفين غير محدودين',
      storage: 'تخزين غير محدود',
    },
    features: [
      'كل مميزات الباقة الاحترافية',
      'عدد غير محدود من الموظفين والأدوار',
      'API مخصص للربط مع أنظمة ERP',
      'مدير حساب مخصص لنجاح متجرك',
      'تقارير مالية مخصصة وتصدير متقدم',
      'اتفاقية مستوى خدمة SLA 99.9%',
    ],
  },
];

export const PRICING_COMPARISON_ROWS = [
  { label: 'عدد المنتجات', free: '25 منتج', starter: '250 منتج', pro: 'غير محدود', business: 'غير محدود' },
  { label: 'عدد الطلبات الشهرية', free: '50 طلب', starter: 'غير محدود', pro: 'غير محدود', business: 'غير محدود' },
  { label: 'ربط دومين خاص', free: '—', starter: 'متاح', pro: 'متاح', business: 'متاح' },
  { label: 'حسابات الموظفين', free: '1', starter: '3', pro: '10', business: 'غير محدود' },
  { label: 'كوبونات الخصم والعروض', free: 'أساسي', starter: 'متقدم', pro: 'كامل', business: 'كامل' },
  { label: 'استعادة السلات المتروكة', free: '—', starter: '—', pro: 'متاح', business: 'متاح' },
  { label: 'تعدد الفروع والمخازن', free: 'فرع واحد', starter: 'فرع واحد', pro: 'حتى 5 فروع', business: 'غير محدود' },
  { label: 'إزالة حقوق المنصة', free: '—', starter: '—', pro: 'متاح', business: 'متاح' },
  { label: 'الدعم الفني', free: 'بريد إلكتروني', starter: 'بريد ودردشة', pro: 'واتساب أولوية', business: 'مدير حساب مخصص' },
];

export const TESTIMONIALS = [
  {
    name: 'كريم عبد الرحمن',
    role: 'مؤسس متجر أزياء النيل — القاهرة',
    quote:
      'انتقلنا من استقبال الطلبات يدوياً على رسائل الصفحة إلى متجر متكامل خلال يوم واحد. مبيعاتنا زادت 40% بفضل سهولة الطلب وتنظيم المخزون.',
    rating: 5,
  },
  {
    name: 'سارة محمود',
    role: 'صاحبة براند روزا بيوتي — الإسكندرية',
    quote:
      'أكثر ما أعجبني هو القوالب العربية الجاهزة وسهولة تعديل الألوان من الموبايل، بالإضافة إلى تقارير الأرباح اليومية بالجنيه المصري.',
    rating: 5,
  },
  {
    name: 'أحمد حسن',
    role: 'مدير مبيعات إلكترو بلس — المنصورة',
    quote:
      'نظام تعدد الموظفين والصلاحيات حلّ لنا مشكلة متابعة المخزن والكاشير والطلبات الأونلاين في مكان واحد بدون أي تشتت.',
    rating: 5,
  },
];

export const FAQ_CATEGORIES = [
  { id: 'all', label: 'جميع الأسئلة' },
  { id: 'getting-started', label: 'البداية والتسجيل' },
  { id: 'pricing', label: 'الباقات والأسعار' },
  { id: 'payments-shipping', label: 'الدفع والشحن' },
  { id: 'templates', label: 'القوالب والتخصيص' },
];

export const FAQS = [
  {
    id: 'faq-1',
    category: 'getting-started',
    question: 'هل أحتاج إلى خبرة برمجية لإنشاء متجري على منصة رَوَاج؟',
    answer:
      'إطلاقاً. تم تصميم منصة رَوَاج لتناسب التجار وأصحاب المشاريع بدون أي خلفية تقنية. يمكنك اختيار القالب، إضافة المنتجات، وضبط طرق الدفع والشحن في دقائق.',
  },
  {
    id: 'faq-2',
    category: 'getting-started',
    question: 'كم يستغرق إطلاق المتجر الإلكتروني؟',
    answer:
      'بمجرد التسجيل تستطيع إعداد متجرك وإضافة أولى منتجاتك في أقل من 15 دقيقة، ومشاركة رابط المتجر فوراً مع عملائك.',
  },
  {
    id: 'faq-3',
    category: 'pricing',
    question: 'هل تأخذ المنصة عمولة على مبيعاتي؟',
    answer:
      'لا، منصة رَوَاج لا تأخذ أي عمولة على مبيعاتك في جميع الباقات. تدفع فقط قيمة الاشتراك الشهري أو السنوي الثابتة.',
  },
  {
    id: 'faq-4',
    category: 'pricing',
    question: 'هل يمكنني الترقية أو إلغاء الباقة في أي وقت؟',
    answer:
      'نعم، يمكنك الترقية إلى باقة أعلى في أي لحظة وسيتم احتساب الفرق تلقائياً، كما يمكنك التبديل إلى الباقة المجانية أو الإلغاء دون أي التزامات طويلة الأجل.',
  },
  {
    id: 'faq-5',
    category: 'payments-shipping',
    question: 'ما هي طرق الدفع المتاحة لعملائي في مصر؟',
    answer:
      'يدعم المتجر الدفع عند الاستلام بشكل أساسي، كما يوفر واجهات ربط تجريبية (Demo) جاهزة لتفعيل فودافون كاش، إنستاباي، والبطاقات البنكية مستقبلاً.',
  },
  {
    id: 'faq-6',
    category: 'payments-shipping',
    question: 'كيف يتم احتساب أسعار الشحن للمحافظات؟',
    answer:
      'يمكنك تحديد تكلفة الشحن لكل محافظة في مصر من لوحة التحكم، أو تفعيل الشحن المجاني للطلبات التي تتجاوز مبلغاً معيناً لتشجيع العملاء على الشراء.',
  },
  {
    id: 'faq-7',
    category: 'templates',
    question: 'هل يمكنني ربط اسم نطاق (دومين) خاص بمتجري؟',
    answer:
      'نعم، بدايةً من باقة البداية (Starter) يمكنك ربط دومينك الخاص مثل yourbrand.com، بينما تحصل على نطاق فرعي مجاني في الباقة المجانية.',
  },
  {
    id: 'faq-8',
    category: 'templates',
    question: 'هل القوالب متوافقة مع الهواتف المحمولة؟',
    answer:
      'جميع قوالب رَوَاج مصممة وفق مبدأ Mobile-First لضمان سرعة التصفح وسهولة إتمام الطلب من الهاتف، حيث يأتي أكثر من 80% من زوار المتاجر في مصر عبر الموبايل.',
  },
];

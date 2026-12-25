import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

const CURRENCY_KEY = 'aurelia_currency_v1';
const LANG_KEY = 'aurelia_lang_v1';
const ILS_PER_USD = 3.65;

const MESSAGES = {
  ar: {
    brandName: 'أوريليا',
    brandSub: 'AURÉLIA',
    announcementFreeShip: 'شحن مجاني للطلبات بقيمة {amount} فأكثر',
    announcementCoupon: 'استخدمي كود الخصم {code} للحصول على 20% على العناية بالبشرة',
    announcementAi: 'جرّبي محلل البشرة الذكي للحصول على روتين مخصص لك',
    announcementCopied: 'تم نسخ الكود {code}',
    navHome: 'الرئيسية',
    navShop: 'المتجر',
    navSkinAi: 'محلل البشرة',
    navTryOn: 'التجربة الافتراضية',
    navAdvisor: 'مستشار التجميل',
    navAbout: 'من نحن',
    navNotifications: 'الإشعارات',
    navOffers: 'العروض',
    navDashboard: 'لوحة التحكم',
    navProfile: 'حسابي',
    navLogin: 'دخول',
    bag: 'الحقيبة',
    navMenu: 'قائمة التنقل',
    switchLang: 'التبديل إلى الإنجليزية',
    switchCurrency: 'تبديل العملة',
    currencyIls: 'شيكل',
    currencyUsd: 'دولار',
    addToBag: 'أضف للحقيبة',
    outOfStock: 'غير متوفر',
    inStock: 'متوفر',
    soldOut: 'نفذت الكمية',
    addWishlist: 'إضافة للمفضلة',
    removeWishlist: 'إزالة من المفضلة',
    viewFullCatalog: 'عرض الكتالوج الكامل',
    homeKicker: 'إصدارات أوريليا · عرض تفاعلي',
    homeTitle: 'تشكيلة مستحضرات أوريليا',
    bannerKicker: 'دار أوريليا للعناية النباتية · مجموعة 2026',
    bannerTitle: 'تركيبات نباتية نقية لإشراقة بشرة متوازنة',
    bannerBody:
      'مستحضرات تجميل وعناية فائقة النقاء تجمع بين السيراميد الحيوي وخلاصة الورد الدمشقي، مصممة لروتين يومي هادئ ونتائج ملموسة.',
    shopCollection: 'تسوقي المجموعة',
    offersCoupons: 'العروض وكوبونات الخصم',
    trySkinAnalyzer: 'محلل البشرة الذكي',
    pillarsTitle: 'معايير الصياغة والخدمة في أوريليا',
    pillarsDesc:
      'كل عبوة تخضع لاختبارات الثبات والنقاء مع تتبع فوري لحالة الطلبات عبر مركز الإشعارات الشخصي.',
    aboutStory: 'من نحن وقصة الدار',
    pillar1Title: '01. مكونات نباتية موثقة',
    pillar1Body:
      'تركيبات خالية من السيليكون والعطور الصناعية القاسية، بتركيز واضح للمواد الفعالة على كل بطاقة منتج.',
    pillar2Title: '02. متابعة فورية للطلبات',
    pillar2Body:
      'يرسل المتجر إشعاراً فورياً لحسابك الشخصي عند تأكيد الطلب أو تجهيزه أو شحنه حتى لحظة التسليم.',
    pillar3Title: '03. توصيل مجاني فوق {amount}',
    pillar3Body:
      'تغليف حراري يحفظ جودة السيروم والكريمات مع خيار الدفع عند الاستلام أو المحافظ والبطاقة.',
    footerTagline:
      'دار مستحضرات تجميل وعناية نباتية فاخرة. تركيبات نقية مختبرة جلدياً ومصممة لإبراز نضارة البشرة الطبيعية بتوازن هادئ.',
    footerStoreLinks: 'روابط المتجر',
    footerOffersLinks: 'العروض والإدارة',
    footerAllProducts: 'جميع المستحضرات',
    footerNotifications: 'مركز الإشعارات',
    footerProfile: 'الحساب الشخصي',
    footerCheckout: 'إتمام الطلب',
    footerManager: 'لوحة المدير',
    footerAdmin: 'لوحة الأدمن',
    footerLogin: 'تسجيل الدخول',
    footerRights: '© 2026 أوريليا لمستحضرات التجميل. جميع الحقوق محفوظة.',
    footerShippingNote: 'شحن مجاني للطلبات بقيمة {amount} فأكثر · الدفع عند الاستلام أو بالبطاقة',
    footerAddressLabel: 'المقر الرئيسي: قطاع غزة · خانيونس، عمارة جاسر مقابل مطعم حسني · هاتف:',
    cartTitle: 'حقيبة التسوق',
    cartEmptyTitle: 'حقيبة التسوق فارغة',
    cartEmptyBody: 'تصفحي مجموعة أوريليا لاختيار مستحضراتك المفضلة.',
    browseShop: 'تصفح المتجر',
    freeShipPromo: 'شحن مجاني للطلبات بقيمة {amount} فأكثر.',
    freeShipRemain: 'أضف منتجات بقيمة {amount} للحصول على شحن مجاني.',
    freeShipActive: 'تم تفعيل الشحن المجاني لطلبك.',
    couponPlaceholder: 'كود الخصم (مثال: GLOW20)',
    apply: 'تطبيق',
    remove: 'إزالة',
    subtotal: 'المجموع الفرعي',
    shipping: 'الشحن',
    free: 'مجاني',
    total: 'الإجمالي',
    checkoutNow: 'إتمام الطلب الآن',
    closeBag: 'إغلاق الحقيبة',
    dismissBar: 'إغلاق الشريط الإعلاني',
    beautyAssistantTitle: 'مساعد الجمال الشخصي',
    beautyAssistantLauncher: 'مساعد الجمال',
    virtualTryOnTitle: 'التجربة الافتراضية للمكياج',
    beautyAdvisorTitle: 'مستشار التجميل الفوري والتوصيات',
  },
  en: {
    brandName: 'Aurélia',
    brandSub: 'ATELIER',
    announcementFreeShip: 'Complimentary shipping on orders over {amount}',
    announcementCoupon: 'Use code {code} for 20% off botanical skincare',
    announcementAi: 'Try our Smart Skin Analyzer for a personalized routine',
    announcementCopied: 'Code {code} copied',
    navHome: 'Home',
    navShop: 'Shop',
    navSkinAi: 'Skin AI',
    navTryOn: 'Try-On',
    navAdvisor: 'Advisor',
    navAbout: 'About',
    navNotifications: 'Alerts',
    navOffers: 'Offers',
    navDashboard: 'Dashboard',
    navProfile: 'Account',
    navLogin: 'Sign In',
    bag: 'Bag',
    navMenu: 'Navigation menu',
    switchLang: 'Switch to Arabic',
    switchCurrency: 'Switch currency',
    currencyIls: 'ILS',
    currencyUsd: 'USD',
    addToBag: 'Add to Bag',
    outOfStock: 'Unavailable',
    inStock: 'In stock',
    soldOut: 'Sold out',
    addWishlist: 'Add to wishlist',
    removeWishlist: 'Remove from wishlist',
    viewFullCatalog: 'View full catalog',
    homeKicker: 'Aurélia Editions · Interactive Showcase',
    homeTitle: 'Aurélia Botanical Collection',
    bannerKicker: 'Aurélia Botanical House · 2026 Collection',
    bannerTitle: 'Pure botanical formulas for balanced radiance',
    bannerBody:
      'High-purity skincare and cosmetics blending bio-ceramides and Damask rose extract for a calm daily ritual and visible results.',
    shopCollection: 'Shop Collection',
    offersCoupons: 'Offers & Coupons',
    trySkinAnalyzer: 'Smart Skin Analyzer',
    pillarsTitle: 'Formulation & Service Standards at Aurélia',
    pillarsDesc:
      'Every bottle undergoes stability and purity testing with real-time order updates through your personal alerts center.',
    aboutStory: 'Our story & atelier',
    pillar1Title: '01. Verified botanical actives',
    pillar1Body:
      'Silicone-free formulas crafted without harsh synthetic fragrances, with transparent active ingredients on every product.',
    pillar2Title: '02. Real-time order tracking',
    pillar2Body:
      'Instant notifications keep you updated when your order is confirmed, prepared, shipped, and delivered.',
    pillar3Title: '03. Free shipping over {amount}',
    pillar3Body:
      'Thermal-protected packaging preserves serum potency, with cash on delivery, cards, and digital wallets.',
    footerTagline:
      'Luxury botanical cosmetics and skincare atelier. Pure, dermatologist-tested formulas designed for calm, natural luminosity.',
    footerStoreLinks: 'Store Links',
    footerOffersLinks: 'Offers & Admin',
    footerAllProducts: 'All Products',
    footerNotifications: 'Notifications Center',
    footerProfile: 'My Account',
    footerCheckout: 'Checkout',
    footerManager: 'Manager Panel',
    footerAdmin: 'Admin Panel',
    footerLogin: 'Sign In',
    footerRights: '© 2026 Aurélia Cosmetics. All rights reserved.',
    footerShippingNote: 'Free shipping on orders {amount}+ · Cash on delivery or card',
    footerAddressLabel: 'Atelier: Gaza Strip · Khan Younis, Jasser Bldg opp. Hosni Restaurant · Tel:',
    cartTitle: 'Shopping Bag',
    cartEmptyTitle: 'Your bag is empty',
    cartEmptyBody: 'Browse Aurélia editions to select your daily essentials.',
    browseShop: 'Browse Shop',
    freeShipPromo: 'Free shipping on orders over {amount}.',
    freeShipRemain: 'Add {amount} more for complimentary shipping.',
    freeShipActive: 'Complimentary shipping unlocked for your order.',
    couponPlaceholder: 'Promo code (e.g. GLOW20)',
    apply: 'Apply',
    remove: 'Remove',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    free: 'Free',
    total: 'Total',
    checkoutNow: 'Proceed to Checkout',
    closeBag: 'Close bag',
    dismissBar: 'Dismiss announcement bar',
    beautyAssistantTitle: 'Personal Beauty Assistant',
    beautyAssistantLauncher: 'Beauty Chat',
    virtualTryOnTitle: 'Virtual Makeup Try-On',
    beautyAdvisorTitle: 'Instant Beauty Advisor & Picks',
  },
};

function loadStored(key, allowed, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val && allowed.includes(val) ? val : fallback;
  } catch {
    return fallback;
  }
}

export const usePreferencesStore = defineStore('preferences', () => {
  const currency = ref(loadStored(CURRENCY_KEY, ['ILS', 'USD'], 'ILS'));
  const lang = ref(loadStored(LANG_KEY, ['ar', 'en'], 'ar'));
  const announcementVisible = ref(true);

  const isRtl = computed(() => lang.value === 'ar');
  const currencySymbol = computed(() => (currency.value === 'USD' ? '$' : '₪'));
  const currencyUnitLabel = computed(() => {
    if (currency.value === 'USD') {
      return lang.value === 'ar' ? '$' : 'USD';
    }
    return '₪';
  });

  function applyDocumentLocale() {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = lang.value;
    document.documentElement.dir = isRtl.value ? 'rtl' : 'ltr';
  }

  function setCurrency(next) {
    if (next !== 'ILS' && next !== 'USD') return;
    currency.value = next;
    try {
      localStorage.setItem(CURRENCY_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }

  function toggleCurrency() {
    setCurrency(currency.value === 'ILS' ? 'USD' : 'ILS');
  }

  function setLang(next) {
    if (next !== 'ar' && next !== 'en') return;
    lang.value = next;
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // Ignore storage errors
    }
    applyDocumentLocale();
  }

  function toggleLang() {
    setLang(lang.value === 'ar' ? 'en' : 'ar');
  }

  function dismissAnnouncement() {
    announcementVisible.value = false;
  }

  function convertAmount(amountIls) {
    const numeric = Number(amountIls) || 0;
    if (currency.value === 'USD') {
      return numeric / ILS_PER_USD;
    }
    return numeric;
  }

  function formatNumberOnly(amountIls) {
    const converted = convertAmount(amountIls);
    if (currency.value === 'USD') {
      return converted.toLocaleString('en-US', {
        minimumFractionDigits: converted % 1 === 0 ? 0 : 2,
        maximumFractionDigits: 2,
      });
    }
    return Math.round(converted).toLocaleString('en-US');
  }

  function formatPrice(amountIls) {
    const formatted = formatNumberOnly(amountIls);
    if (currency.value === 'USD') {
      return `$${formatted}`;
    }
    return lang.value === 'ar' ? `${formatted} ₪` : `₪${formatted}`;
  }

  function t(key, vars = {}) {
    const table = MESSAGES[lang.value] || MESSAGES.ar;
    let text = table[key] ?? MESSAGES.ar[key] ?? key;
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
    return text;
  }

  return {
    currency,
    lang,
    isRtl,
    currencySymbol,
    currencyUnitLabel,
    announcementVisible,
    applyDocumentLocale,
    setCurrency,
    toggleCurrency,
    setLang,
    toggleLang,
    dismissAnnouncement,
    convertAmount,
    formatNumberOnly,
    formatPrice,
    t,
  };
});

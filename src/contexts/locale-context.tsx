import { getLocales } from 'expo-localization';
import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from 'react';
import { Platform } from 'react-native';

import type { Localized } from '@/content/site';

/** Short UI strings. Page content lives in `src/content/site.ts`. */
const translations = {
  en: {
    home: 'Home',
    academics: 'Academics',
    planner: 'Planner',
    resources: 'Resources',
    about: 'About',
    shougTech: 'Shoug Tech',
    siteCaption: 'shoug-tech.com',
    switchLanguage: 'Switch language to Arabic',
    switchLanguageToEnglish: 'Switch language to English',
    opensInBrowser: 'Opens in the in-app browser',
    forPsuStudents: 'For PSU students',
    forEmployers: 'For employers',
    byTheNumbers: 'By the numbers',
    featuredWork: 'Featured work',
    viewAllProjects: 'View all projects',
    exploreHeadquarters: 'Explore the headquarters',
    studyTools: 'Study tools',
    departments: 'Departments',
    topicCount: 'topics',
    openPlanner: 'Open the planner',
    howItWorks: 'How it works',
    whatItDoes: 'What it does',
    plannerNote: 'The planner runs on shoug-tech.com, so your saved schedules stay in one place.',
    sections: 'Sections',
    openAllResources: 'Open the full resource shelf',
    restricted: 'Authorized use only',
    roles: 'Roles',
    ethicsProtocol: 'Ethics protocol',
    work: 'Work',
    workshops: 'Workshops & events',
    connect: 'Connect',
    policies: 'Policies',
    step: 'Step',
    back: 'Back',
    courses: 'courses',
    items: 'items',
    searchPlaceholder: 'Search courses, slides, mind maps…',
    searchLabel: 'Search all course content',
    results: 'Results',
    noResults: 'Nothing matches that search yet.',
    openOnWebsite: 'Open this page on the website',
    browseCourses: 'Browse every course',
    contentNote: 'Slides, breakdowns, mind maps, videos and exams open right here in the app, with your Shoug Tech account.',
    notFound: 'This page is not in the catalog yet.',
    account: 'Account',
    accountTitle: 'Your Shoug Tech account',
    accountIntro: 'Sign in with the same account you use on shoug-tech.com to see your calendar, progress and bookmarks.',
    accountNote: 'Everything here is the same account as the website: changes you make in the app show up there too.',
    signIn: 'Sign in',
    signInHint: 'With your shoug-tech.com account, or create one',
    signOut: 'Sign out',
    yourAccount: 'Your account',
    close: 'Close',
    reload: 'Reload',
    loadFailed: 'This page could not load. Check your connection and try again.',
    tryAgain: 'Try again',
    providerTitle: 'Choose another sign-in option',
    providerBody: 'This sign-in option is not available in the app yet. Use another option, or your email and password.',
    signInFailed: 'Sign-in did not complete. Please try again.',
    accountExists: 'This email already has an account. Sign in the way you did before (email, Google or Apple), then you can add this option from your account.',
  },
  ar: {
    home: 'الرئيسية',
    academics: 'الأكاديميات',
    planner: 'المخطط',
    resources: 'المصادر',
    about: 'نبذة',
    shougTech: 'شوق تك',
    siteCaption: 'shoug-tech.com',
    switchLanguage: 'التبديل إلى اللغة العربية',
    switchLanguageToEnglish: 'التبديل إلى اللغة الإنجليزية',
    opensInBrowser: 'يفتح في المتصفح داخل التطبيق',
    forPsuStudents: 'لطلاب جامعة الأمير سلطان',
    forEmployers: 'لجهات التوظيف',
    byTheNumbers: 'بالأرقام',
    featuredWork: 'أعمال مختارة',
    viewAllProjects: 'عرض كل المشاريع',
    exploreHeadquarters: 'استكشف المقر',
    studyTools: 'أدوات المذاكرة',
    departments: 'الأقسام',
    topicCount: 'مواضيع',
    openPlanner: 'افتح المخطط',
    howItWorks: 'طريقة العمل',
    whatItDoes: 'ماذا يقدّم',
    plannerNote: 'يعمل المخطط على موقع shoug-tech.com لتبقى جداولك المحفوظة في مكان واحد.',
    sections: 'الأقسام',
    openAllResources: 'افتح رفّ المصادر كاملًا',
    restricted: 'للاستخدام المصرّح به فقط',
    roles: 'الأدوار',
    ethicsProtocol: 'الميثاق الأخلاقي',
    work: 'العمل',
    workshops: 'الورش والفعاليات',
    connect: 'تواصل',
    policies: 'السياسات',
    step: 'الخطوة',
    back: 'رجوع',
    courses: 'مقررات',
    items: 'عنصرًا',
    searchPlaceholder: 'ابحث في المقررات والشرائح والخرائط الذهنية…',
    searchLabel: 'البحث في كل محتوى المقررات',
    results: 'النتائج',
    noResults: 'لا توجد نتائج مطابقة حتى الآن.',
    openOnWebsite: 'افتح هذه الصفحة على الموقع',
    browseCourses: 'تصفّح كل المقررات',
    contentNote: 'تُفتح الشرائح والشروحات والخرائط الذهنية والفيديوهات والاختبارات هنا داخل التطبيق، بحسابك في شوق تك.',
    notFound: 'هذه الصفحة غير موجودة في الفهرس بعد.',
    account: 'الحساب',
    accountTitle: 'حسابك في شوق تك',
    accountIntro: 'سجّل الدخول بالحساب نفسه الذي تستخدمه في shoug-tech.com لعرض تقويمك وتقدمك ومحفوظاتك.',
    accountNote: 'هذا هو حساب الموقع نفسه: ما تغيّره في التطبيق يظهر في الموقع أيضًا.',
    signIn: 'تسجيل الدخول',
    signInHint: 'بحسابك في shoug-tech.com، أو أنشئ حسابًا جديدًا',
    signOut: 'تسجيل الخروج',
    yourAccount: 'حسابك',
    close: 'إغلاق',
    reload: 'إعادة التحميل',
    loadFailed: 'تعذّر تحميل هذه الصفحة. تحقق من اتصالك وحاول مرة أخرى.',
    tryAgain: 'حاول مرة أخرى',
    providerTitle: 'اختر طريقة دخول أخرى',
    providerBody: 'طريقة الدخول هذه غير متاحة في التطبيق بعد. استخدم طريقة أخرى، أو بريدك الإلكتروني وكلمة المرور.',
    signInFailed: 'لم يكتمل تسجيل الدخول. حاول مرة أخرى.',
    accountExists: 'هذا البريد مرتبط بحساب موجود. سجّل الدخول بالطريقة التي استخدمتها سابقًا (البريد أو Google أو Apple)، ثم يمكنك إضافة هذه الطريقة من حسابك.',
  },
} as const;

export type Language = keyof typeof translations;
export type TranslationKey = keyof typeof translations.en;

type LocaleContextValue = {
  language: Language;
  isRTL: boolean;
  /** UI string lookup. */
  t: (key: TranslationKey) => string;
  /** Pick the current language from a content entry. */
  pick: (value: Localized) => string;
  /** Format a number with the language's digits (Arabic-Indic digits in Arabic). */
  formatNumber: (value: number) => string;
  toggleLanguage: () => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

/**
 * Layout direction is driven entirely by the in-app language (see `isRTL`), not by the OS.
 * Native RTL auto-flipping is disabled in app.json (`expo-localization` → `supportsRTL: false`)
 * so a device set to Arabic does not mirror the manually mirrored layout a second time.
 * Use `useDirection()` and the RTL-aware primitives in `src/components/ui` for layout.
 */
function getInitialLanguage(): Language {
  // Web is server-rendered: start in English so the server HTML matches the first client render.
  if (Platform.OS === 'web') return 'en';
  return getLocales()[0]?.languageCode === 'ar' ? 'ar' : 'en';
}

// No digit grouping: the app's numbers are small counts and years ("2028", not "2,028").
const numberFormats: Record<Language, Intl.NumberFormat> = {
  en: new Intl.NumberFormat('en', { useGrouping: false }),
  ar: new Intl.NumberFormat('ar-SA', { useGrouping: false }),
};

export function LocaleProvider({ children }: PropsWithChildren) {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const toggleLanguage = useCallback(() => {
    setLanguage((current) => (current === 'en' ? 'ar' : 'en'));
  }, []);
  const t = useCallback((key: TranslationKey) => translations[language][key], [language]);
  const pick = useCallback((value: Localized) => value[language], [language]);
  const formatNumber = useCallback((value: number) => numberFormats[language].format(value), [language]);
  const value = useMemo(
    () => ({ language, isRTL: language === 'ar', t, pick, formatNumber, toggleLanguage }),
    [language, t, pick, formatNumber, toggleLanguage],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error('useLocale must be used within a LocaleProvider.');
  }
  return context;
}

/** Direction helpers for manual mirroring. */
export function useDirection() {
  const { isRTL } = useLocale();
  return {
    isRTL,
    /** `flexDirection` for a horizontal row that starts at the reading edge. */
    row: (isRTL ? 'row-reverse' : 'row') as 'row' | 'row-reverse',
    /** `alignItems`/`alignSelf` value for the reading-start edge. */
    start: (isRTL ? 'flex-end' : 'flex-start') as 'flex-start' | 'flex-end',
    textAlign: (isRTL ? 'right' : 'left') as 'left' | 'right',
  };
}

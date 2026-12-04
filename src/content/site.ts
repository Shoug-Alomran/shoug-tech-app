/**
 * App content, mirrored from shoug-tech.com.
 *
 * English copy is taken from the website. Arabic copy is a translation written for the app and
 * should be reviewed by the site owner before release. Deep features (course notes, the schedule
 * planner, CV, project pages, account) are website pages shown inside the app's web screen.
 */

import type { Href } from 'expo-router';
import type { SymbolView } from 'expo-symbols';
import type { ComponentProps } from 'react';

export type Localized = { en: string; ar: string };

type SymbolSpec = Extract<ComponentProps<typeof SymbolView>['name'], { ios?: unknown }>;
/** [SF Symbol (iOS), Material Symbol (Android + web)] — both checked against expo-symbols. */
export type IconPair = readonly [ios: NonNullable<SymbolSpec['ios']>, material: NonNullable<SymbolSpec['android']>];

export type Destination = { kind: 'route'; href: Href } | { kind: 'web'; url: string };

export const SITE_URL = 'https://shoug-tech.com';

const web = (path: string): Destination => ({
  kind: 'web',
  url: path.startsWith('http') ? path : `${SITE_URL}${path}`,
});
const route = (href: Href): Destination => ({ kind: 'route', href });

export type LinkItem = {
  id: string;
  title: Localized;
  description?: Localized;
  icon: IconPair;
  destination: Destination;
};

export type Stat = { id: string; value: string; label: Localized };

// ─── Home ───────────────────────────────────────────────────────────────────

export const home = {
  label: { en: 'Headquarters', ar: 'المقر' },
  tagline: {
    en: 'Building systems that organize knowledge, secure ideas, and turn work into proof.',
    ar: 'أبني أنظمة تنظّم المعرفة، وتحمي الأفكار، وتحوّل العمل إلى إثبات.',
  },
  disciplines: {
    en: 'Software Engineering · Cybersecurity · Documentation',
    ar: 'هندسة البرمجيات · الأمن السيبراني · التوثيق',
  },
  forStudents: [
    {
      id: 'planner',
      title: { en: 'Plan your schedule with Murshida', ar: 'خطّط جدولك مع مرشدة' },
      icon: ['calendar', 'calendar_month'],
      destination: route('/planner'),
    },
    {
      id: 'material',
      title: { en: 'Course material', ar: 'المواد الدراسية' },
      icon: ['books.vertical', 'menu_book'],
      destination: route('/academics'),
    },
  ] satisfies LinkItem[],
  forEmployers: [
    {
      id: 'cv',
      title: { en: 'CV', ar: 'السيرة الذاتية' },
      icon: ['doc.text', 'description'],
      destination: web('/career-development/cv.html'),
    },
    {
      id: 'recommendations',
      title: { en: 'Recommendations', ar: 'خطابات التوصية' },
      icon: ['checkmark.seal', 'verified'],
      destination: web('/career-development/recommendations/'),
    },
  ] satisfies LinkItem[],
  stats: [
    { id: 'projects', value: '12', label: { en: 'Projects completed', ar: 'مشروعًا منجزًا' } },
    { id: 'workshops', value: '6', label: { en: 'Workshops delivered', ar: 'ورش عمل مقدّمة' } },
    { id: 'graduation', value: '2028', label: { en: 'Expected graduation', ar: 'التخرج المتوقع' } },
    { id: 'platforms', value: '3', label: { en: 'Platforms built', ar: 'منصات مبنية' } },
  ] satisfies Stat[],
  featuredWork: [
    {
      id: 'fursah',
      title: { en: 'Software Project Management — Fursah', ar: 'إدارة مشاريع البرمجيات — فرصة' },
      description: { en: 'Software Engineering', ar: 'هندسة البرمجيات' },
      icon: ['chart.bar', 'bar_chart'],
      destination: web('https://software-project-management.shoug-tech.com/'),
    },
    {
      id: 'ctf-lab',
      title: { en: 'Mini CTF Security Lab', ar: 'مختبر CTF الأمني المصغّر' },
      description: { en: 'Cybersecurity', ar: 'الأمن السيبراني' },
      icon: ['lock.shield', 'security'],
      destination: web('https://ctf-lab.shoug-tech.com/'),
    },
    {
      id: 'sillah',
      title: {
        en: 'Sillah — Family Health Management System',
        ar: 'صلة — نظام إدارة صحة الأسرة',
      },
      description: { en: 'Software Engineering', ar: 'هندسة البرمجيات' },
      icon: ['heart.text.square', 'health_and_safety'],
      destination: web('https://sillah-app.shoug-tech.com/login'),
    },
  ] satisfies LinkItem[],
  allProjects: web('/work/projects/'),
  explore: [
    {
      id: 'academics',
      title: { en: 'Academics', ar: 'الأكاديميات' },
      description: {
        en: 'Formal research, coursework summaries, and engineering principles.',
        ar: 'أبحاث، وملخصات المقررات، ومبادئ هندسية.',
      },
      icon: ['graduationcap', 'school'],
      destination: route('/academics'),
    },
    {
      id: 'cybersecurity',
      title: { en: 'Cybersecurity', ar: 'الأمن السيبراني' },
      description: {
        en: 'Live lab logs, CTF writeups, and vulnerability assessments.',
        ar: 'سجلات المختبر، وحلول تحديات CTF، وتقييمات الثغرات.',
      },
      icon: ['shield.lefthalf.filled', 'shield'],
      destination: route('/academics/cybersecurity'),
    },
    {
      id: 'portfolio',
      title: { en: 'Career Portfolio', ar: 'الملف المهني' },
      description: {
        en: 'Professional history, technical stack, and verified achievements.',
        ar: 'الخبرات المهنية، والمهارات التقنية، والإنجازات الموثّقة.',
      },
      icon: ['briefcase', 'work'],
      destination: route('/about'),
    },
    {
      id: 'blueprint',
      title: { en: 'Blueprint Studio', ar: 'بلوبرنت ستوديو' },
      description: {
        en: 'A specialized design lab creating high-fidelity web experiences.',
        ar: 'استوديو تصميم متخصص في بناء تجارب ويب عالية الجودة.',
      },
      icon: ['paintbrush', 'design_services'],
      destination: web('https://blueprint.shoug-tech.com/'),
    },
    {
      id: 'academic-plan',
      title: { en: 'Academic Plan', ar: 'الخطة الأكاديمية' },
      description: {
        en: 'Future roadmap and upcoming technical milestones.',
        ar: 'خارطة الطريق والمحطات التقنية القادمة.',
      },
      icon: ['map', 'route'],
      destination: web('/academic-plan-themes/academic-plan/'),
    },
    {
      id: 'resources',
      title: { en: 'Resources', ar: 'المصادر' },
      description: {
        en: 'Curated toolsets, reading lists, and developer shortcuts.',
        ar: 'أدوات مختارة، وقوائم قراءة، واختصارات للمطورين.',
      },
      icon: ['wrench.and.screwdriver', 'build'],
      destination: route('/resources'),
    },
  ] satisfies LinkItem[],
};

// ─── Academics ──────────────────────────────────────────────────────────────

/** `slug` is the department's folder on the website, e.g. /academics/<slug>/. */
export type Department = LinkItem & { slug: string; topics: Localized };

export const academics = {
  label: { en: 'Academics', ar: 'الأكاديميات' },
  title: {
    en: 'A structured knowledge base — documented, organized, and built to be useful.',
    ar: 'قاعدة معرفية منظّمة — موثّقة، ومرتّبة، ومبنية لتكون مفيدة.',
  },
  meta: {
    en: 'PSU · CCIS · SE + Cybersecurity Minor · Class of 2028',
    ar: 'جامعة الأمير سلطان · كلية علوم الحاسب والمعلومات · هندسة البرمجيات + فرعي أمن سيبراني · دفعة ٢٠٢٨',
  },
  tools: [
    {
      id: 'study-pack',
      title: { en: 'Build a printable revision checklist', ar: 'أنشئ قائمة مراجعة قابلة للطباعة' },
      icon: ['list.bullet.clipboard', 'checklist'],
      destination: web('/academics/study-pack/'),
    },
    {
      id: 'mock-exam',
      title: { en: 'Take a timed mock exam', ar: 'خُض اختبارًا تجريبيًا موقوتًا' },
      icon: ['timer', 'timer'],
      destination: web('/academics/mock-exam/'),
    },
  ] satisfies LinkItem[],
  departments: [
    {
      id: 'computer-science',
      slug: 'computer-science',
      title: { en: 'Computer Science', ar: 'علوم الحاسب' },
      topics: {
        en: 'Programming · Algorithms · OS · Networks · Databases',
        ar: 'البرمجة · الخوارزميات · أنظمة التشغيل · الشبكات · قواعد البيانات',
      },
      icon: ['terminal', 'terminal'],
      destination: route('/academics/computer-science'),
    },
    {
      id: 'software-engineering',
      slug: 'software-engineering',
      title: { en: 'Software Engineering', ar: 'هندسة البرمجيات' },
      topics: {
        en: 'Requirements · Design · Testing · Project Management',
        ar: 'المتطلبات · التصميم · الاختبار · إدارة المشاريع',
      },
      icon: ['hammer', 'code'],
      destination: route('/academics/software-engineering'),
    },
    {
      id: 'cybersecurity',
      slug: 'cybersecurity',
      title: { en: 'Cybersecurity', ar: 'الأمن السيبراني' },
      topics: {
        en: 'Pen Testing · Secure Coding · Network Security · Risk',
        ar: 'اختبار الاختراق · البرمجة الآمنة · أمن الشبكات · المخاطر',
      },
      icon: ['lock.shield', 'security'],
      destination: route('/academics/cybersecurity'),
    },
    {
      id: 'information-systems',
      slug: 'information-system',
      title: { en: 'Information Systems', ar: 'نظم المعلومات' },
      topics: {
        en: 'Enterprise Architecture · TOGAF · IT Strategy',
        ar: 'معمارية المؤسسات · TOGAF · استراتيجية تقنية المعلومات',
      },
      icon: ['square.stack.3d.up', 'account_tree'],
      destination: route('/academics/information-system'),
    },
    {
      id: 'math',
      slug: 'math',
      title: { en: 'Math', ar: 'الرياضيات' },
      topics: {
        en: 'Calculus · Linear Algebra · Statistics · Physics',
        ar: 'التفاضل والتكامل · الجبر الخطي · الإحصاء · الفيزياء',
      },
      icon: ['function', 'functions'],
      destination: route('/academics/math'),
    },
    {
      id: 'business',
      slug: 'business',
      title: { en: 'Business', ar: 'الأعمال' },
      topics: { en: 'Economics · Markets · Decisions', ar: 'الاقتصاد · الأسواق · اتخاذ القرار' },
      icon: ['chart.line.uptrend.xyaxis', 'trending_up'],
      destination: route('/academics/business'),
    },
    {
      id: 'other',
      slug: 'other-courses',
      title: { en: 'Other Courses', ar: 'مقررات أخرى' },
      topics: {
        en: 'Writing · Islamic Studies · Ethics · Psychology',
        ar: 'الكتابة · الدراسات الإسلامية · الأخلاقيات · علم النفس',
      },
      icon: ['books.vertical', 'library_books'],
      destination: route('/academics/other-courses'),
    },
  ] satisfies Department[],
};

// ─── Schedule planner ───────────────────────────────────────────────────────

export const planner = {
  label: { en: 'Schedule Planner', ar: 'مخطط الجدول' },
  title: {
    en: 'Pick your courses and see every clash-free schedule.',
    ar: 'اختر مقرراتك وشاهد كل جدول خالٍ من التعارضات.',
  },
  body: { en: 'Murshida suggests what to register.', ar: 'ومرشدة تقترح عليك ما تسجّله.' },
  url: `${SITE_URL}/academics/schedule-planner/`,
  steps: [
    { en: 'Choose the term and campus', ar: 'اختر الفصل الدراسي والحرم الجامعي' },
    { en: 'Pick courses, or ask Murshida', ar: 'اختر المقررات، أو اسأل مرشدة' },
    { en: 'Browse schedules and save one', ar: 'تصفّح الجداول واحفظ ما يناسبك' },
  ] satisfies Localized[],
  features: [
    {
      id: 'free-time',
      title: { en: 'Keep time free', ar: 'احجز أوقات فراغك' },
      description: {
        en: 'Nothing before 9, nothing after 2 PM, Thursdays off — or tap any hour to keep it free.',
        ar: 'لا شيء قبل التاسعة، ولا بعد الثانية ظهرًا، أو الخميس إجازة — أو اختر أي ساعة لتبقى فارغة.',
      },
      icon: ['clock', 'schedule'],
    },
    {
      id: 'finals',
      title: { en: 'Final exam check', ar: 'فحص الاختبارات النهائية' },
      description: {
        en: 'Flags two finals on the same day or less than 24 hours apart.',
        ar: 'ينبّهك عند وجود اختبارين نهائيين في اليوم نفسه أو بفارق أقل من ٢٤ ساعة.',
      },
      icon: ['exclamationmark.triangle', 'warning'],
    },
    {
      id: 'sort',
      title: { en: 'Sort your options', ar: 'رتّب الخيارات' },
      description: {
        en: 'Fewest days, fewest gaps, latest start, earliest finish, or finals spread out.',
        ar: 'أقل أيام، أو أقل فراغات، أو أبكر انتهاء، أو أبعد بداية، أو اختبارات متباعدة.',
      },
      icon: ['arrow.up.arrow.down', 'sort'],
    },
    {
      id: 'save',
      title: { en: 'Save and add to calendar', ar: 'احفظ وأضف إلى التقويم' },
      description: {
        en: 'Save a schedule, copy section numbers, and add it to your calendar.',
        ar: 'احفظ جدولك، وانسخ أرقام الشعب، وأضفه إلى تقويمك.',
      },
      icon: ['calendar.badge.plus', 'event_available'],
    },
  ] satisfies { id: string; title: Localized; description: Localized; icon: IconPair }[],
};

// ─── Resources ──────────────────────────────────────────────────────────────

export type ResourceSection = LinkItem & { restricted?: boolean };

const resourceSection = (
  n: number,
  title: Localized,
  icon: IconPair,
  restricted = false,
): ResourceSection => ({
  id: `sec-${String(n).padStart(2, '0')}`,
  title,
  icon,
  restricted,
  destination: web(`/resources/#sec-${String(n).padStart(2, '0')}`),
});

// ─── Account ────────────────────────────────────────────────────────────────

/** The website's signed-in features (its user menu), shown inside the app's web screen. */
export const account = {
  signInUrl: `${SITE_URL}/account/`,
  links: [
    {
      id: 'calendar',
      title: { en: 'Calendar', ar: 'التقويم' },
      description: {
        en: 'Exams, classes, assignments, grades and your study plan',
        ar: 'الاختبارات والمحاضرات والواجبات والدرجات وخطة المذاكرة',
      },
      icon: ['calendar', 'calendar_month'],
      destination: web('/account/calendar/'),
    },
    {
      id: 'progress',
      title: { en: 'My Progress', ar: 'تقدمي' },
      description: { en: 'Your courses and how far along you are', ar: 'موادك ومدى تقدمك فيها' },
      icon: ['chart.bar', 'bar_chart'],
      destination: web('/account/'),
    },
    {
      id: 'transcript',
      title: { en: 'Transcript', ar: 'سجلي الأكاديمي' },
      description: { en: 'Grades and GPA', ar: 'الدرجات والمعدل' },
      icon: ['doc.text', 'description'],
      destination: web('/account/transcript/'),
    },
    {
      id: 'plan',
      title: { en: 'Academic Plan', ar: 'خطتي الدراسية' },
      description: { en: 'Your degree plan, course by course', ar: 'خطتك الدراسية مادة بمادة' },
      icon: ['map', 'map'],
      destination: web('/academic-plan-themes/academic-plan/'),
    },
    {
      id: 'bookmarks',
      title: { en: 'Bookmarks', ar: 'المحفوظات' },
      description: { en: 'Pages you saved', ar: 'الصفحات التي حفظتها' },
      icon: ['bookmark', 'bookmark'],
      destination: web('/bookmarks/'),
    },
    {
      id: 'community',
      title: { en: 'Community', ar: 'المجتمع' },
      description: { en: 'Student profiles and discussions', ar: 'ملفات الطلاب والنقاشات' },
      icon: ['person.2', 'group'],
      destination: web('/community/'),
    },
  ] satisfies LinkItem[],
  profile: (uid: string): LinkItem => ({
    id: 'profile',
    title: { en: 'My Profile', ar: 'ملفي الشخصي' },
    icon: ['person.crop.circle', 'account_circle'],
    destination: web(`/community/profile/?u=${encodeURIComponent(uid)}`),
  }),
};

export const resources = {
  label: { en: 'Resources', ar: 'المصادر' },
  title: {
    en: 'A working shelf — tools, references, and links I return to.',
    ar: 'رفّ عمل — أدوات ومراجع وروابط أعود إليها دائمًا.',
  },
  meta: { en: '11 sections · 50+ links', ar: '١١ قسمًا · أكثر من ٥٠ رابطًا' },
  sections: [
    resourceSection(1, { en: 'Learning', ar: 'التعلّم' }, ['graduationcap', 'school']),
    resourceSection(2, { en: 'Dev Tools', ar: 'أدوات التطوير' }, ['hammer', 'code']),
    resourceSection(3, { en: 'Containers', ar: 'الحاويات' }, ['shippingbox', 'inventory_2']),
    resourceSection(4, { en: 'Visualization', ar: 'التصوير البياني' }, ['chart.pie', 'pie_chart']),
    resourceSection(5, { en: 'Cybersecurity', ar: 'الأمن السيبراني' }, ['lock.shield', 'security']),
    resourceSection(6, { en: 'Offensive', ar: 'الأمن الهجومي' }, ['scope', 'gps_fixed'], true),
    resourceSection(7, { en: 'Web & DevOps', ar: 'الويب و DevOps' }, ['cloud', 'cloud']),
    resourceSection(8, { en: 'Configs', ar: 'الإعدادات' }, ['gearshape', 'settings']),
    resourceSection(9, { en: 'Ops', ar: 'العمليات' }, ['server.rack', 'dns']),
    resourceSection(10, { en: 'Banking', ar: 'الخدمات المصرفية' }, ['banknote', 'account_balance']),
    resourceSection(11, { en: 'Creative', ar: 'الإبداع' }, ['paintpalette', 'palette']),
  ],
  restrictedNote: {
    en: 'Authorized use only — documented for research, education, and authorized penetration testing.',
    ar: 'للاستخدام المصرّح به فقط — موثّق لأغراض البحث والتعليم واختبارات الاختراق المصرّح بها.',
  },
  url: `${SITE_URL}/resources/`,
};

// ─── About ──────────────────────────────────────────────────────────────────

export type Role = { id: string; title: Localized; org: Localized; detail: Localized };

export const about = {
  label: { en: 'About', ar: 'نبذة' },
  name: { en: 'Shoug Fawaz Alomran', ar: 'شوق فواز العمران' },
  statement: {
    en: 'I find where systems break. Then I fix them — and document everything.',
    ar: 'أجد مواضع الخلل في الأنظمة، ثم أصلحها — وأوثّق كل شيء.',
  },
  readout: {
    en: 'PSU · CCIS · Software Engineering + Cybersecurity',
    ar: 'جامعة الأمير سلطان · كلية علوم الحاسب والمعلومات · هندسة البرمجيات + الأمن السيبراني',
  },
  roles: [
    {
      id: 'vp',
      title: { en: 'Vice President', ar: 'نيابة الرئاسة' },
      org: { en: 'ACM Student Chapter, PSU', ar: 'فرع ACM الطلابي، جامعة الأمير سلطان' },
      detail: {
        en: 'Built the WebForge 2026, CTF 3.0 and ACM PSU platform websites.',
        ar: 'بنيتُ مواقع WebForge 2026 و CTF 3.0 ومنصة ACM في الجامعة.',
      },
    },
    {
      id: 'instructor',
      title: { en: 'Course Instructor', ar: 'تدريس المقررات' },
      org: { en: 'Qimah · Remote', ar: 'قمة · عن بُعد' },
      detail: { en: 'Taught 129+ students.', ar: 'درّستُ أكثر من ١٢٩ متعلّمًا.' },
    },
    {
      id: 'tutor',
      title: { en: 'Peer Tutor', ar: 'إرشاد الأقران' },
      org: { en: 'PSU WTC', ar: 'WTC — جامعة الأمير سلطان' },
      detail: {
        en: 'Tutored 40–50 students over 5 semesters.',
        ar: 'أرشدتُ ما بين ٤٠ و٥٠ طالبًا على مدى ٥ فصول دراسية.',
      },
    },
    {
      id: 'founder',
      title: { en: 'Founder & Developer', ar: 'التأسيس والتطوير' },
      org: { en: 'Blueprint Studio', ar: 'بلوبرنت ستوديو' },
      detail: {
        en: 'Static websites and digital presence packages.',
        ar: 'مواقع ثابتة وباقات للحضور الرقمي.',
      },
    },
  ] satisfies Role[],
  ethics: [
    { en: 'Operate only with explicit permission.', ar: 'العمل بإذن صريح فقط.' },
    { en: 'Practice responsible disclosure.', ar: 'الإفصاح المسؤول عن الثغرات.' },
    { en: 'Prioritize secure development.', ar: 'إعطاء الأولوية للتطوير الآمن.' },
  ] satisfies Localized[],
  audiences: [
    {
      id: 'recruiters',
      title: { en: 'For recruiters', ar: 'لجهات التوظيف' },
      description: { en: 'Software Engineering & Cybersecurity.', ar: 'هندسة البرمجيات والأمن السيبراني.' },
      icon: ['briefcase', 'work'],
      destination: web('/career-development/cv.html'),
    },
    {
      id: 'clients',
      title: { en: 'For clients', ar: 'للعملاء' },
      description: {
        en: 'Blueprint Studio — static websites and digital presence packages.',
        ar: 'بلوبرنت ستوديو — مواقع ثابتة وباقات للحضور الرقمي.',
      },
      icon: ['paintbrush', 'design_services'],
      destination: web('https://blueprint.shoug-tech.com/packages/'),
    },
    {
      id: 'peers',
      title: { en: 'For peers', ar: 'للزملاء' },
      description: {
        en: 'Student at PSU CCIS, ACM member, workshop instructor and peer tutor.',
        ar: 'أدرس في كلية علوم الحاسب بجامعة الأمير سلطان، وأشارك في ACM، وأقدّم الورش وأرشد الأقران.',
      },
      icon: ['person.3', 'groups'],
      destination: web('/workshops/'),
    },
  ] satisfies LinkItem[],
  workshops: [
    {
      id: 'crash-course',
      title: { en: 'Cybersecurity Crash Course', ar: 'دورة مكثفة في الأمن السيبراني' },
      description: { en: 'Attended', ar: 'حضور' },
      icon: ['shield.lefthalf.filled', 'shield'],
      destination: web('/workshops/cybersecurity-crash-course/'),
    },
    {
      id: 'student-tutor',
      title: { en: 'My Journey as a Student Tutor', ar: 'رحلتي في الإرشاد الطلابي' },
      description: { en: 'Invited speaker', ar: 'مشاركة بدعوة' },
      icon: ['megaphone', 'campaign'],
      destination: web('/workshops/student-tutor/'),
    },
    {
      id: 'ctf-2',
      title: { en: 'ACM/Cyber-Tech CTF 2.0', ar: 'مسابقة ACM/Cyber-Tech CTF 2.0' },
      description: { en: 'Delivered', ar: 'تقديم' },
      icon: ['flag', 'flag'],
      destination: web('/workshops/psu-ctf-2/'),
    },
    {
      id: 'webforge',
      title: { en: 'WebForge 2026', ar: 'WebForge 2026' },
      description: { en: 'Authored & taught', ar: 'إعداد وتدريب' },
      icon: ['hammer', 'construction'],
      destination: web('/workshops/webforge/'),
    },
    {
      id: 'ctf-3',
      title: { en: 'ACM/CyberTech CTF 3.0', ar: 'مسابقة ACM/CyberTech CTF 3.0' },
      description: { en: 'Website & organizing', ar: 'الموقع والتنظيم' },
      icon: ['flag.checkered', 'sports_score'],
      destination: web('/workshops/psu-ctf-3/'),
    },
    {
      id: 'acm-platform',
      title: { en: 'ACM PSU Digital Platform', ar: 'منصة ACM الرقمية بالجامعة' },
      description: { en: 'Platform I built', ar: 'منصة من تطويري' },
      icon: ['square.grid.2x2', 'dashboard'],
      destination: web('/workshops/acm-psu-platform/'),
    },
  ] satisfies LinkItem[],
  connect: [
    {
      id: 'github',
      title: { en: 'GitHub', ar: 'GitHub' },
      icon: ['chevron.left.forwardslash.chevron.right', 'code'],
      destination: web('https://github.com/Shoug-Alomran'),
    },
    {
      id: 'linkedin',
      title: { en: 'LinkedIn', ar: 'LinkedIn' },
      icon: ['person.crop.square', 'badge'],
      destination: web('https://www.linkedin.com/in/shoug-alomran/'),
    },
    {
      id: 'website',
      title: { en: 'shoug-tech.com', ar: 'shoug-tech.com' },
      icon: ['globe', 'language'],
      destination: web('/'),
    },
  ] satisfies LinkItem[],
  policies: [
    {
      id: 'disclaimer',
      title: { en: 'Academic Disclaimer', ar: 'إخلاء المسؤولية الأكاديمية' },
      icon: ['info.circle', 'info'],
      destination: web('/policy/academic-disclaimer/'),
    },
    {
      id: 'privacy',
      title: { en: 'Privacy Notice', ar: 'إشعار الخصوصية' },
      icon: ['hand.raised', 'privacy_tip'],
      destination: web('/policy/privacy-notice/'),
    },
  ] satisfies LinkItem[],
};

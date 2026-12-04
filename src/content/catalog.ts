/**
 * Course catalog: every page under /academics/<department>/<course>/ on shoug-tech.com,
 * organised as department → course → category → … → item.
 *
 * Built from `catalog.json` (written by `npm run content:sync`). On native, the live sitemap is
 * re-read once per launch so new slides, mind maps and videos appear without an app update.
 * Item titles come from the page slugs (the content itself is in English); course names come
 * from the site's own bilingual headings.
 */
import { useSyncExternalStore } from 'react';

import snapshot from './catalog.json';
import { academics, SITE_URL, type IconPair, type Localized } from './site';

export type CatalogKind = 'department' | 'course' | 'folder' | 'item';

export type CatalogNode = {
  /** Site path, always ending in "/" for directories, e.g. /academics/math/math111/exams/ */
  path: string;
  kind: CatalogKind;
  title: Localized;
  /** Leading number from the slug ("01-…"), used for ordering and as a small label. */
  order?: number;
  icon: IconPair;
  /** Website URL of this page, if the page itself exists. */
  url?: string;
  children: CatalogNode[];
  /** Number of items (leaves) below this node. */
  itemCount: number;
  /** Nearest course ancestor (or itself), for search results. */
  course?: CatalogNode;
  parent?: CatalogNode;
};

type Snapshot = {
  generatedAt: string;
  courseTitles: Record<string, Localized | null>;
  paths: string[];
};

const ROOT_SEGMENT = 'academics';

// ─── Titles & labels ────────────────────────────────────────────────────────

/** Category labels. slides / extra-resources / exams use the website's own Arabic wording. */
const CATEGORY_LABELS: Record<string, Localized> = {
  slides: { en: 'Slides', ar: 'الشرائح' },
  'extra-resources': { en: 'Study material', ar: 'المواد الدراسية' },
  'extra-resorces': { en: 'Study material', ar: 'المواد الدراسية' },
  exams: { en: 'Exams', ar: 'الاختبارات' },
  'slide-breakdowns': { en: 'Slide breakdowns', ar: 'شرح الشرائح' },
  'annotated-slides': { en: 'Annotated slides', ar: 'شرائح مشروحة' },
  'slides-with-notes': { en: 'Slides with notes', ar: 'شرائح مع ملاحظات' },
  mindmaps: { en: 'Mind maps', ar: 'الخرائط الذهنية' },
  mindmap: { en: 'Mind maps', ar: 'الخرائط الذهنية' },
  'cheat-sheets': { en: 'Cheat sheets', ar: 'ملخصات مركّزة' },
  'cheat-sheet': { en: 'Cheat sheet', ar: 'ملخص مركّز' },
  'video-explanations': { en: 'Video explanations', ar: 'شروحات مرئية' },
  worksheets: { en: 'Worksheets', ar: 'أوراق عمل' },
  labs: { en: 'Labs', ar: 'المعامل' },
  notebooks: { en: 'Notebooks', ar: 'الدفاتر البرمجية' },
  tutorials: { en: 'Tutorials', ar: 'دروس تطبيقية' },
  'resource-viewers': { en: 'Resource viewers', ar: 'عارض المصادر' },
  summary: { en: 'Summary', ar: 'الملخص' },
  notes: { en: 'Notes', ar: 'الملاحظات' },
  glossary: { en: 'Glossary', ar: 'مسرد المصطلحات' },
  syllabus: { en: 'Syllabus', ar: 'توصيف المقرر' },
  'final-roadmap': { en: 'Final roadmap', ar: 'خارطة المراجعة النهائية' },
  'final-exam-cheat-sheet': { en: 'Final exam cheat sheet', ar: 'ملخص الاختبار النهائي' },
  'chapter-quizzes': { en: 'Chapter quizzes', ar: 'اختبارات الفصول' },
  'midterm-1': { en: 'Midterm 1', ar: 'الاختبار الفصلي الأول' },
  'midterm-2': { en: 'Midterm 2', ar: 'الاختبار الفصلي الثاني' },
  final: { en: 'Final', ar: 'الاختبار النهائي' },
  'practice-final': { en: 'Practice final', ar: 'نهائي تجريبي' },
  'practice-major-1': { en: 'Practice major 1', ar: 'فصلي تجريبي ١' },
  'practice-major-2': { en: 'Practice major 2', ar: 'فصلي تجريبي ٢' },
  project: { en: 'Project', ar: 'المشروع' },
  activity: { en: 'Activities', ar: 'الأنشطة' },
  'listing-vault': { en: 'Code listings', ar: 'مستودع الأكواد' },
  'diagram-examples': { en: 'Diagram examples', ar: 'أمثلة المخططات' },
  review: { en: 'Review', ar: 'مراجعة' },
};

const CATEGORY_ICONS: Record<string, IconPair> = {
  slides: ['rectangle.on.rectangle', 'slideshow'],
  'slides-with-notes': ['rectangle.on.rectangle', 'slideshow'],
  'slide-breakdowns': ['text.magnifyingglass', 'manage_search'],
  'annotated-slides': ['pencil.and.outline', 'edit_note'],
  exams: ['checkmark.circle', 'quiz'],
  'chapter-quizzes': ['checkmark.circle', 'quiz'],
  'extra-resources': ['tray.full', 'inventory_2'],
  'extra-resorces': ['tray.full', 'inventory_2'],
  mindmaps: ['point.3.connected.trianglepath.dotted', 'hub'],
  mindmap: ['point.3.connected.trianglepath.dotted', 'hub'],
  'video-explanations': ['play.rectangle', 'smart_display'],
  'cheat-sheets': ['doc.plaintext', 'description'],
  'cheat-sheet': ['doc.plaintext', 'description'],
  'final-exam-cheat-sheet': ['doc.plaintext', 'description'],
  labs: ['flask', 'science'],
  notebooks: ['book.closed', 'book'],
  worksheets: ['pencil.and.list.clipboard', 'assignment'],
  tutorials: ['graduationcap', 'school'],
  'final-roadmap': ['map', 'route'],
  syllabus: ['list.bullet.rectangle', 'list_alt'],
};

const FOLDER_ICON: IconPair = ['folder', 'folder'];
const ITEM_ICON: IconPair = ['doc.text', 'article'];
const COURSE_ICON: IconPair = ['book', 'menu_book'];

const UPPERCASE = new Set(
  'ai api bfs cpu css ctf cs cys db dbms dfd dfs dp erd gui hci html http ii iii io ip iv is it js lan mcq mst np oop os pdf sdlc se sql tcp ui uml ux wan xml'.split(' '),
);
const LOWERCASE = new Set('a an and as at by for in of on or the to vs with'.split(' '));
const SPECIAL: Record<string, string> = { mcqs: 'MCQs', jira: 'Jira', nosql: 'NoSQL', javascript: 'JavaScript' };

/** Own-property lookup: slugs such as "constructor" must not resolve to Object.prototype members. */
function lookup<T>(table: Record<string, T>, key: string): T | undefined {
  return Object.hasOwn(table, key) ? table[key] : undefined;
}

function parseSlug(slug: string): { order?: number; words: string } {
  const clean = slug
    .replace(/\.html$/, '')
    .replace(/-[0-9a-f]{8}$/, ''); // content-hash suffixes, e.g. "01-index-4e759639"
  const match = /^(\d+)[-_.](.+)$/.exec(clean);
  return match ? { order: Number(match[1]), words: match[2] } : { words: clean };
}

function humanize(words: string): string {
  return words
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word, index) => {
      const lower = word.toLowerCase();
      const special = lookup(SPECIAL, lower);
      if (special) return special;
      if (UPPERCASE.has(lower)) return lower.toUpperCase();
      if (index > 0 && LOWERCASE.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

function labelFor(slug: string): { title: Localized; order?: number } {
  const { order, words } = parseSlug(slug);
  const known = lookup(CATEGORY_LABELS, words);
  if (known) return { title: known, order };
  const chapter = /^chapter-(\d+)$/.exec(words);
  if (chapter) return { title: { en: `Chapter ${chapter[1]}`, ar: `الفصل ${chapter[1]}` }, order: order ?? Number(chapter[1]) };
  const en = humanize(words);
  return { title: { en, ar: en }, order };
}

// ─── Tree building ──────────────────────────────────────────────────────────

const segmentsOf = (path: string) => path.split('/').filter(Boolean);
const dirPath = (segments: string[]) => `/${segments.join('/')}/`;

function sortNodes(nodes: CatalogNode[]) {
  const weight: Record<string, number> = {
    slides: 0,
    'slides-with-notes': 1,
    'slide-breakdowns': 2,
    'annotated-slides': 3,
    'extra-resources': 4,
    'extra-resorces': 4,
    exams: 5,
  };
  nodes.sort((a, b) => {
    const wa = lookup(weight, segmentsOf(a.path).at(-1) ?? '') ?? 50;
    const wb = lookup(weight, segmentsOf(b.path).at(-1) ?? '') ?? 50;
    if (wa !== wb) return wa - wb;
    if (a.order !== undefined && b.order !== undefined && a.order !== b.order) return a.order - b.order;
    if ((a.order === undefined) !== (b.order === undefined)) return a.order === undefined ? 1 : -1;
    return a.title.en.localeCompare(b.title.en, 'en', { numeric: true });
  });
  nodes.forEach((node) => sortNodes(node.children));
}

function finalize(node: CatalogNode, course?: CatalogNode): number {
  const owner = node.kind === 'course' ? node : course;
  node.course = owner;
  // Items take their category's icon (a play button for videos, a network for mind maps…).
  if (node.kind === 'item' && node.icon === ITEM_ICON && node.parent && node.parent.icon !== FOLDER_ICON && node.parent.kind === 'folder') {
    node.icon = node.parent.icon;
  }
  if (node.children.length === 0) {
    node.itemCount = node.kind === 'item' ? 1 : 0;
    return node.itemCount;
  }
  node.itemCount = node.children.reduce((sum, child) => sum + finalize(child, owner), 0);
  return node.itemCount;
}

export type Catalog = {
  departments: CatalogNode[];
  byPath: Map<string, CatalogNode>;
  items: CatalogNode[];
  courses: CatalogNode[];
  generatedAt: string;
};

export function buildCatalog(paths: string[], courseTitles: Snapshot['courseTitles'], generatedAt: string): Catalog {
  const byPath = new Map<string, CatalogNode>();
  const listed = new Set(paths);
  const departments: CatalogNode[] = [];

  for (const department of academics.departments) {
    const path = `/${ROOT_SEGMENT}/${department.slug}/`;
    const node: CatalogNode = {
      path,
      kind: 'department',
      title: department.title,
      icon: department.icon,
      url: `${SITE_URL}${path}`,
      children: [],
      itemCount: 0,
    };
    byPath.set(path, node);
    departments.push(node);
  }

  const ensure = (segments: string[]): CatalogNode | undefined => {
    const path = dirPath(segments);
    const existing = byPath.get(path);
    if (existing) return existing;
    if (segments.length < 3) return undefined; // unknown department
    const parent = ensure(segments.slice(0, -1));
    if (!parent) return undefined;
    const slug = segments.at(-1)!;
    const isCourse = segments.length === 3;
    const courseKey = segments.slice(1, 3).join('/');
    const label = isCourse
      ? { title: lookup(courseTitles, courseKey) ?? { en: slug.toUpperCase(), ar: slug.toUpperCase() }, order: undefined }
      : labelFor(slug);
    const node: CatalogNode = {
      path,
      kind: isCourse ? 'course' : 'folder',
      title: label.title,
      order: label.order,
      icon: isCourse ? COURSE_ICON : (lookup(CATEGORY_ICONS, parseSlug(slug).words) ?? FOLDER_ICON),
      url: listed.has(path) ? `${SITE_URL}${path}` : undefined,
      children: [],
      itemCount: 0,
    };
    byPath.set(path, node);
    node.parent = parent;
    parent.children.push(node);
    return node;
  };

  for (const path of paths) {
    const segments = segmentsOf(path);
    if (segments[0] !== ROOT_SEGMENT || segments.length < 3) continue;
    if (path.endsWith('/')) {
      ensure(segments);
      continue;
    }
    // "…/01-quiz/quiz.html" duplicates its listed directory page "…/01-quiz/": skip it.
    const parentSegments = segments.slice(0, -1);
    if (listed.has(dirPath(parentSegments))) continue;
    const parent = ensure(parentSegments);
    if (!parent) continue;
    const label = labelFor(segments.at(-1)!);
    const node: CatalogNode = {
      path,
      kind: 'item',
      title: label.title,
      order: label.order,
      icon: ITEM_ICON,
      url: `${SITE_URL}${path}`,
      children: [],
      itemCount: 1,
    };
    byPath.set(path, node);
    node.parent = parent;
    parent.children.push(node);
  }

  // Directories with nothing below them are content pages (a slide deck, a mind map…).
  for (const node of byPath.values()) {
    if (node.kind === 'folder' && node.children.length === 0 && node.url) {
      node.kind = 'item';
      node.icon = node.icon === FOLDER_ICON ? ITEM_ICON : node.icon;
    }
  }

  sortNodes(departments.flatMap((department) => department.children));
  departments.forEach((department) => finalize(department));

  // Depth-first, in display order, so search results follow the course outline.
  const ordered: CatalogNode[] = [];
  const walk = (node: CatalogNode) => {
    ordered.push(node);
    node.children.forEach(walk);
  };
  departments.forEach(walk);
  return {
    departments,
    byPath,
    items: ordered.filter((node) => node.kind === 'item'),
    courses: ordered.filter((node) => node.kind === 'course'),
    generatedAt,
  };
}

// ─── Store (bundled snapshot + live refresh) ────────────────────────────────

const data = snapshot as Snapshot;
let current = buildCatalog(data.paths, data.courseTitles, data.generatedAt);
const listeners = new Set<() => void>();
let refreshStarted = false;

async function refreshFromSitemap() {
  try {
    const response = await fetch(`${SITE_URL}/sitemap.xml`);
    if (!response.ok) return;
    const xml = await response.text();
    const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map((match) => match[1].replace(SITE_URL, ''))
      .filter((path) => path.startsWith(`/${ROOT_SEGMENT}/`));
    if (paths.length === 0) return;
    current = buildCatalog(paths, data.courseTitles, new Date().toISOString().slice(0, 10));
    listeners.forEach((listener) => listener());
  } catch {
    // Offline or blocked: keep the bundled snapshot.
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // The web build is served from another origin, so the sitemap request would be blocked by CORS.
  if (!refreshStarted && process.env.EXPO_OS !== 'web') {
    refreshStarted = true;
    void refreshFromSitemap();
  }
  return () => listeners.delete(listener);
}

export function useCatalog(): Catalog {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current,
  );
}

/** Route path for a catalog node: /academics/se201… → app route of the same shape. */
export function routeFor(node: CatalogNode): `/academics/${string}` {
  return `/academics/${segmentsOf(node.path).slice(1).join('/')}`;
}

export function nodeForSegments(catalog: Catalog, segments: string[]): CatalogNode | undefined {
  const path = dirPath([ROOT_SEGMENT, ...segments]);
  return catalog.byPath.get(path) ?? catalog.byPath.get(path.slice(0, -1));
}

/** Case-insensitive search across course codes, course names and item titles. */
export function searchCatalog(catalog: Catalog, query: string, limit = 40): CatalogNode[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  const haystack = (node: CatalogNode) =>
    [
      node.title.en,
      node.title.ar,
      node.parent?.title.en,
      node.parent?.title.ar,
      node.course?.title.en,
      node.course?.title.ar,
      node.path,
    ]
      .join(' ')
      .toLowerCase();
  const matches = (node: CatalogNode) => {
    const text = haystack(node);
    return terms.every((term) => text.includes(term));
  };
  const courses = catalog.courses.filter(matches);
  const items = catalog.items.filter(matches);
  return [...courses, ...items].slice(0, limit);
}

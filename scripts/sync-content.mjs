#!/usr/bin/env node
/**
 * Builds the bundled course catalog snapshot from shoug-tech.com.
 *
 *   npm run content:sync
 *
 * Reads the public sitemap, keeps every page under /academics/<department>/<course>/, and
 * fetches each course's landing page for its title. Writes src/content/catalog.json.
 * The app also refreshes item paths from the live sitemap at runtime; this snapshot is the
 * offline fallback and the source of course titles.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SITE = 'https://shoug-tech.com';
const OUT = fileURLToPath(new URL('../src/content/catalog.json', import.meta.url));
const COURSE_PATH = /^\/academics\/([^/]+)\/([^/]+)\//;
const NON_COURSE = new Set(['schedule-planner', 'study-pack', 'mock-exam']);

async function text(url) {
  const response = await fetch(url, { headers: { 'User-Agent': 'shoug-tech-app content sync' } });
  if (!response.ok) throw new Error(`${response.status} for ${url}`);
  return response.text();
}

const sitemap = await text(`${SITE}/sitemap.xml`);
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((match) => match[1].replace(SITE, ''))
  .filter((path) => {
    const match = COURSE_PATH.exec(path);
    return match && !NON_COURSE.has(match[1]);
  })
  .sort();

const courses = [...new Set(paths.map((path) => COURSE_PATH.exec(path).slice(1, 3).join('/')))];
const courseTitles = {};
for (const course of courses) {
  try {
    const html = await text(`${SITE}/academics/${course}/`);
    courseTitles[course] = parseCourseTitle(html);
  } catch (error) {
    console.warn(`No title for ${course}: ${error.message}`);
  }
}

/** Prefer the bilingual course-name heading; fall back to the <title> tag (English only). */
function parseCourseTitle(html) {
  const heading = /<h2 class="course-name"[^>]*data-ar-text="([^"]*)"[^>]*>\s*([^<]*?)\s*</i.exec(html);
  const raw = decodeEntities(/<title>([^<]*)<\/title>/i.exec(html)?.[1] ?? '');
  // "SE201 // Introduction to Software Engineering" or "SE371 Web Engineering: Slides, Exams…"
  const fromTitle =
    raw.split(/\s(?:\/\/|\|)\s/)[1]?.trim() ||
    /^\S+\s+(.+?):\s*Slides/i.exec(raw)?.[1]?.replace(/^English\s+/, '').trim();
  const en = (heading?.[2] && decodeEntities(heading[2])) || fromTitle || undefined;
  const ar = heading?.[1] ? decodeEntities(heading[1]) : undefined;
  return en ? { en, ar: ar ?? en } : undefined;
}

function decodeEntities(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

writeFileSync(
  OUT,
  JSON.stringify({ generatedAt: new Date().toISOString().slice(0, 10), courseTitles, paths }, null, 0) + '\n',
);
const titled = Object.values(courseTitles).filter(Boolean);
console.log(`Wrote ${paths.length} paths, ${courses.length} courses (${titled.length} titled, ${titled.filter((t) => t.ar !== t.en).length} with Arabic) to ${OUT}`);

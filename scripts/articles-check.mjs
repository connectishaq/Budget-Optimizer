// npm run articles:check   (also checks the money guides: scripts/guides-check.mjs)
// Checks the per-country articles in src/i18n/articles/<page>.json against the
// English article (page.guide in en.json): same keys, the same markup in
// "_html" messages (number badges, no new tags), a sensible length, a page
// title and description that fit search results, and the article's dates
// (datePublished, dateModified: change it when the article text changes).
// Exit code 1 on errors.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCALE_PAGES } from '../src/i18n/locale-pages.js';
import { checkGuides } from './guides-check.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'src/i18n/articles');
const en = JSON.parse(fs.readFileSync(path.join(root, 'src/i18n/locales/en.json'), 'utf8'));

function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') out[key] = v;
    else if (v && typeof v === 'object') flatten(v, key, out);
  }
  return out;
}
const ALLOWED = /^<\/?(strong|em|span|a)(\s+(class|href)="[^"]*")*\s*>$/;
const tags = (s) => s.match(/<[^>]+>/g) || [];
const badge = (s) => (s.match(/<span class="num-badge">\d<\/span>/g) || []).join();
const words = (s) => s.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

const ref = flatten(en.page.guide);
const errors = [];
const report = [];
for (const page of LOCALE_PAGES.filter((p) => p.path !== 'en-us')) {
  const file = path.join(dir, `${page.path}.json`);
  if (!fs.existsSync(file)) { errors.push(`${page.path}: missing ${path.relative(root, file)}`); continue; }
  let a;
  try { a = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { errors.push(`${page.path}: invalid JSON (${e.message})`); continue; }
  const g = flatten(a.guide || {});
  for (const k of Object.keys(ref)) if (typeof g[k] !== 'string' || !g[k].trim()) errors.push(`${page.path}: guide.${k} missing`);
  for (const k of Object.keys(g)) if (!(k in ref)) errors.push(`${page.path}: guide.${k} is not in the English article`);
  for (const [k, v] of Object.entries(g)) {
    if (!k.endsWith('_html') && /<[a-z/]/i.test(v)) errors.push(`${page.path}: guide.${k} has markup but isn't an _html key`);
    for (const tg of tags(v)) if (!ALLOWED.test(tg)) errors.push(`${page.path}: guide.${k} has a tag not allowed: ${tg}`);
    if (ref[k] && badge(ref[k]) !== badge(v)) errors.push(`${page.path}: guide.${k} must keep its number badge exactly`);
  }
  // "Last updated" and the Article JSON-LD: when the article text last changed
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  if (!iso.test(a.datePublished || '') || !iso.test(a.dateModified || '')) errors.push(`${page.path}: datePublished and dateModified must be YYYY-MM-DD dates`);
  else if (a.dateModified < a.datePublished) errors.push(`${page.path}: dateModified is before datePublished`);
  const t = a.seo?.title || '';
  const d = a.seo?.description || '';
  if (!t || t.length > 70) errors.push(`${page.path}: seo.title must be 1–70 characters (is ${t.length})`);
  if (!d || d.length > 170) errors.push(`${page.path}: seo.description must be 1–170 characters (is ${d.length})`);
  const n = words(Object.values(g).join(' '));
  if (n < 700) errors.push(`${page.path}: article has ${n} words; aim for about 800 or more`);
  report.push(`  ${page.path}: ${n} words`);
}

console.log(`articles check (English reference: ${words(Object.values(ref).join(' '))} words)\n${report.join('\n')}`);

// The English homepages' own intro, word list and guides (src/i18n/home/README.md)
const homeReport = [];
const seenTerms = new Map();
const homeKeys = ['root', ...LOCALE_PAGES.filter((p) => p.lang === 'en').map((p) => p.path)];
for (const key of homeKeys) {
  const file = path.join(root, 'src/i18n/home', `${key}.json`);
  if (!fs.existsSync(file)) { errors.push(`home/${key}: missing ${path.relative(root, file)}`); continue; }
  let h;
  try { h = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { errors.push(`home/${key}: invalid JSON (${e.message})`); continue; }
  const intro = h.intro || [];
  if (!h.introTitle || intro.length < 2 || intro.length > 3) errors.push(`home/${key}: needs introTitle and 2–3 intro paragraphs`);
  for (const p of intro) {
    if (!/^<p>[\s\S]*<\/p>$/.test(p)) errors.push(`home/${key}: each intro paragraph must be one <p>…</p>`);
    for (const tg of tags(p.replace(/^<p>|<\/p>$/g, ''))) if (!ALLOWED.test(tg)) errors.push(`home/${key}: intro has a tag not allowed: ${tg}`);
  }
  const gl = h.glossary || [];
  if (!h.glossaryTitle || gl.length < 6 || gl.length > 8) errors.push(`home/${key}: needs glossaryTitle and 6–8 terms (has ${gl.length})`);
  for (const g of gl) {
    if (!g.term || !g.definition_html) errors.push(`home/${key}: every term needs term and definition_html`);
    const seen = seenTerms.get(g.definition_html);
    if (seen) errors.push(`home/${key}: definition of "${g.term}" is the same as on home/${seen}`);
    seenTerms.set(g.definition_html, key);
  }
  if (h.guides) {
    if (!h.guides.title || !h.guides.lead || !h.guides.slugs?.length) errors.push(`home/${key}: guides needs title, lead and slugs`);
    for (const s of h.guides.slugs || []) if (!fs.existsSync(path.join(root, 'src/i18n/guides/en', `${s}.json`))) errors.push(`home/${key}: no English guide "${s}"`);
  } else if (!h.countries?.items?.length) errors.push(`home/${key}: needs guides (or countries on root)`);
  // The "5 hidden leaks" summary (the article itself is a guide now) and, except on /, the page's own FAQ
  const leaks = h.leaks;
  if (!leaks?.title || !leaks.link || !Array.isArray(leaks.summary) || leaks.summary.length < 1 || leaks.summary.length > 2) errors.push(`home/${key}: needs leaks with title, link and a 1–2 paragraph summary`);
  else {
    const n = leaks.summary.join(' ').split(/(?<=[.!?])\s+/).filter(Boolean).length;
    if (n < 2 || n > 3) errors.push(`home/${key}: the leaks summary should be 2–3 sentences (has ${n})`);
    for (const p of leaks.summary) for (const tg of tags(p)) if (!ALLOWED.test(tg)) errors.push(`home/${key}: leaks summary has a tag not allowed: ${tg}`);
    const seen = seenTerms.get(leaks.summary.join(' '));
    if (seen) errors.push(`home/${key}: leaks summary is the same as on home/${seen}`);
    seenTerms.set(leaks.summary.join(' '), key);
  }
  const faq = h.faq?.items || [];
  if (key === 'root' ? h.faq : (!h.faq?.title || faq.length < 4 || faq.length > 5)) errors.push(key === 'root' ? 'home/root: keeps the shared FAQ, so no faq here' : `home/${key}: needs faq with a title and 4–5 questions (has ${faq.length})`);
  for (const f of faq) {
    if (!f.q || !f.a_html) errors.push(`home/${key}: every FAQ entry needs q and a_html`);
    for (const tg of tags(f.a_html || '')) if (!ALLOWED.test(tg)) errors.push(`home/${key}: FAQ answer has a tag not allowed: ${tg}`);
    const seen = seenTerms.get(f.a_html);
    if (seen) errors.push(`home/${key}: FAQ answer to "${f.q}" is the same as on home/${seen}`);
    seenTerms.set(f.a_html, key);
  }
  homeReport.push(`  ${key}: ${words(intro.join(' '))} intro words, ${gl.length} terms, ${(h.guides?.slugs || h.countries?.items || []).length} ${h.guides ? 'guides' : 'countries'}, ${faq.length || 'shared'} FAQ`);
}
console.log(`\nhomepages check\n${homeReport.join('\n')}`);
// The money guides (src/i18n/guides) are checked here too
const guides = checkGuides(root);
errors.push(...guides.errors);
console.log(`\nguides check\n${guides.report.join('\n')}`);

if (errors.length) {
  console.log(`\nErrors:\n${errors.map((e) => `- ${e}`).join('\n')}`);
  process.exit(1);
}
console.log('\nNo errors.');

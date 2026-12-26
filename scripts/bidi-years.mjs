// Year ranges on right-to-left pages (/ur-pk/, /ar-ae/, /ar-sa/…).
//
// After Urdu or Arabic letters the browser treats digits as Arabic numbers
// (Unicode bidi rule W2), and a plain hyphen between two of them doesn't keep
// them together, so "2026-27" shows as "27-2026". Each range in the page's
// text is wrapped in <bdi dir="ltr">, which keeps it in reading order. The
// <head> (title, meta, JSON-LD), attributes, scripts and styles are left as
// they are: plain text there keeps the ASCII hyphen.

import fs from 'node:fs';
import path from 'node:path';

// 2025-26, 1446-47, 2027-2030; not ISO dates (2026-12-26) or longer numbers
const RANGE = /(?<![\d\-/.,:%])((?:1[34]|20)\d\d)[-\u2010-\u2015\u2212](\d{4}|\d{2})(?![\d\-/])/g;
const SKIP = new Set(['script', 'style', 'textarea', 'title', 'bdi', 'code', 'pre']);

/** True for a range of years: the second year comes after the first, within 20 years. */
function isRange(a, b) {
  const first = Number(a);
  const second = b.length === 2 ? Math.floor(first / 100) * 100 + Number(b) : Number(b);
  return second > first && second - first <= 20;
}

/** Wraps year ranges in plain text (already HTML-escaped) in <bdi dir="ltr">. */
export function isolateYearRangesText(text) {
  return text.replace(RANGE, (m, a, b) => (isRange(a, b) ? `<bdi dir="ltr">${a}-${b}</bdi>` : m));
}

/** The same for an HTML fragment or page: text outside tags only, skipping script, style, title and bdi. */
export function isolateYearRanges(html) {
  const parts = html.split(/(<[^>]*>)/);
  let skip = null;
  let depth = 0;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p.startsWith('<')) {
      const m = /^<(\/?)([a-zA-Z][\w-]*)/.exec(p);
      if (!m) continue;
      const name = m[2].toLowerCase();
      if (skip) {
        if (name === skip) depth += m[1] ? -1 : 1;
        if (depth === 0) skip = null;
      } else if (!m[1] && SKIP.has(name) && !p.endsWith('/>')) {
        skip = name;
        depth = 1;
      }
    } else if (!skip && p) {
      parts[i] = isolateYearRangesText(p);
    }
  }
  return parts.join('');
}

/** A whole page: only the <body>, so the title, meta and JSON-LD stay plain text. */
export function isolateYearRangesPage(html) {
  const at = html.search(/<body[\s>]/i);
  return at < 0 ? html : html.slice(0, at) + isolateYearRanges(html.slice(at));
}

/** Every right-to-left page in dist. Returns the pages changed and how many ranges each got. */
export function isolateYearRangesInDist(outDir) {
  const changed = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.name.endsWith('.html')) {
        const html = fs.readFileSync(full, 'utf8');
        if (!/<html[^>]*\sdir="rtl"/i.test(html)) continue;
        const out = isolateYearRangesPage(html);
        if (out !== html) {
          fs.writeFileSync(full, out);
          const count = (out.match(/<bdi dir="ltr">/g) || []).length - (html.match(/<bdi dir="ltr">/g) || []).length;
          changed.push({ page: '/' + path.relative(outDir, full).replace(/\\/g, '/').replace(/index\.html$/, ''), count });
        }
      }
    }
  };
  walk(outDir);
  return changed;
}

# English homepage content

One file per English homepage: `root.json` for `/`, `en-us.json` … `en-au.json` for
`/en-us/` … `/en-au/`. `scripts/prerender-locales.mjs` (`applyHome`) puts it into the
built page:

- `intro`: 2–3 paragraphs (HTML) inside `section#top`, under the hero.
- `glossary`: the page's own word list (6–8 terms), replacing the shared one in
  `section#glossary`.
- `guides`: the "Guides for …" block (English guide slugs). `root.json` has
  `countries` instead: links to every country page.

Other languages keep the shared glossary from `src/i18n/locales/<lang>.json`.
`npm run articles:check` checks these files. Use only figures that are already
verified in the country data or the guides, with the same source and date.

// Fails when a translation of the site or the README falls out of step with
// English: a missing or extra string, a different {placeholder} or HTML tag,
// a guide with other slugs, sections, questions or code, or a README without
// the language line. Also checks the length limits of titles and descriptions.
// Usage: node scripts/check-i18n.mjs
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = ['pt', 'es', 'ja'];
const json = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const problems = [];
const fail = (where, msg) => problems.push(`${where}: ${msg}`);
const holes = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
const tags = (s) => [...String(s).matchAll(/<(\w+)[\s>]/g)].map((m) => m[1]).sort().join(',');
let strings = 0;

// 1. UI strings: same keys, same shape, same placeholders and HTML tags.
function compare(en, other, path, file) {
  if (Array.isArray(en)) {
    if (!Array.isArray(other)) return fail(file, `${path} should be a list`);
    if (other.length !== en.length) fail(file, `${path} has ${other.length} items, English has ${en.length}`);
    en.forEach((v, i) => compare(v, other[i], `${path}[${i}]`, file));
    return;
  }
  if (en && typeof en === 'object') {
    if (!other || typeof other !== 'object') return fail(file, `${path} should be an object`);
    for (const k of Object.keys(en)) {
      if (!(k in other)) fail(file, `missing key ${path ? `${path}.` : ''}${k}`);
      else compare(en[k], other[k], path ? `${path}.${k}` : k, file);
    }
    for (const k of Object.keys(other)) if (!(k in en)) fail(file, `extra key ${path ? `${path}.` : ''}${k}`);
    return;
  }
  strings++;
  if (typeof other !== 'string') return fail(file, `${path} should be text`);
  if (!other.trim()) fail(file, `${path} is empty`);
  if (holes(en) !== holes(other)) fail(file, `${path} placeholders {${holes(other)}} differ from English {${holes(en)}}`);
  if (tags(en) !== tags(other)) fail(file, `${path} HTML tags differ from English`);
}
const en = json('site/i18n/en.json');
for (const lang of LANGS) compare(en, json(`site/i18n/${lang}.json`), '', `site/i18n/${lang}.json`);

// Strings that must differ from English (a copy is an untranslated string).
const SAME_OK = /^(UTF-16 {units}, UTF-8 {bytes}|graphemely|GitHub|npm|pnpm|yarn|bun|README|Intl\.Segmenter|ESLint|Voodoo\.js|Monsoon|glyphfox|Terminal|\W*)$/;
for (const lang of LANGS) {
  const other = json(`site/i18n/${lang}.json`);
  let same = 0;
  let first = '';
  const walk = (a, b, path) => {
    if (typeof a === 'string') {
      if (a === b && a.length > 24 && !SAME_OK.test(a) && !/^[\w@/.:-]+$/.test(a)) {
        same++;
        first ||= path;
      }
    } else if (a && typeof a === 'object') for (const k of Object.keys(a)) walk(a[k], b?.[k], path ? `${path}.${k}` : k);
  };
  walk(en, other, '');
  if (same) fail(`site/i18n/${lang}.json`, `${same} long strings are still the English text, first: ${first}`);
}

// 2. Titles and descriptions stay inside the search result limits.
for (const lang of ['en', ...LANGS]) {
  const s = json(`site/i18n/${lang}.json`).home;
  const file = `site/i18n/${lang}.json`;
  if (s.title.length > 60) fail(file, `home.title is ${s.title.length} characters, keep it under 60`);
  if (s.description.length > 155) fail(file, `home.description is ${s.description.length} characters, keep it under 155`);
}

// 3. Guides: same slugs, same number of sections and questions, same code.
const guides = async (lang) => (await import(pathToFileURL(join(root, `site/guides/${lang}.mjs`)).href)).GUIDES;
const codeOf = (html) => [...html.matchAll(/<pre[\s\S]*?<\/pre>/g)].map((m) => m[0]);
const enGuides = await guides('en');
for (const lang of ['en', ...LANGS]) {
  const file = `site/guides/${lang}.mjs`;
  const list = await guides(lang);
  if (list.map((g) => g.slug).join() !== enGuides.map((g) => g.slug).join()) fail(file, 'guide slugs differ from English');
  enGuides.forEach((g, i) => {
    const o = list[i];
    if (!o) return;
    for (const k of ['nav', 'card', 'cardText', 'title', 'description', 'h1', 'lede', 'figCaption', 'quote']) {
      if (typeof o[k] !== 'string' || !o[k].trim()) fail(file, `${g.slug} has no ${k}`);
    }
    if (o.title && o.title.length > 60) fail(file, `${g.slug} title is ${o.title.length} characters, keep it under 60`);
    if (o.description && o.description.length > 155) fail(file, `${g.slug} description is ${o.description.length} characters, keep it under 155`);
    if (o.sections.length !== g.sections.length) fail(file, `${g.slug} has ${o.sections.length} sections, English has ${g.sections.length}`);
    if (o.faq.length !== g.faq.length) fail(file, `${g.slug} has ${o.faq.length} questions, English has ${g.faq.length}`);
    g.sections.forEach(([id, , html], s) => {
      if (o.sections[s] && o.sections[s][0] !== id) fail(file, `${g.slug} section ${s + 1} id differs from English`);
      const theirs = o.sections[s] ? codeOf(o.sections[s][2]) : [];
      if (codeOf(html).join('\n') !== theirs.join('\n')) fail(file, `${g.slug} section ${s + 1} code differs from English`);
    });
    if (lang !== 'en') {
      const same = ['title', 'description', 'h1', 'lede'].filter((k) => o[k] === g[k]);
      if (same.length) fail(file, `${g.slug} ${same.join(', ')} still English`);
    }
  });
}

// 4. READMEs: all four exist and link each other.
const READMES = ['README.md', 'i18n/README.pt-BR.md', 'i18n/README.es.md', 'i18n/README.ja.md'];
for (const file of READMES) {
  if (!existsSync(join(root, file))) {
    fail(file, 'file is missing');
    continue;
  }
  const text = readFileSync(join(root, file), 'utf8');
  for (const other of READMES) {
    const name = other.split('/').pop();
    if (other !== file && !text.includes(name)) fail(file, `the language line does not link ${name}`);
  }
}

if (problems.length) {
  console.error(`i18n check: ${problems.length} problem${problems.length === 1 ? '' : 's'}`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`i18n check: en, ${LANGS.join(', ')} in step (${strings} strings per language, ${enGuides.length} guides, ${READMES.length} READMEs)`);

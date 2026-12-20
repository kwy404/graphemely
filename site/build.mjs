// Builds the static site in docs/ in four languages: the home page (the
// atelier: cutting table demo, Text Lab, anatomy, linter, API index, install,
// guides, FAQ), the four guides, the 404 page, the old redirect pages,
// sitemap and robots. Strings come from site/i18n/<lang>.json and the guide
// text from site/guides/<lang>.mjs. Called by scripts/build-docs.mjs.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createCssVariablesTheme, createHighlighter } from 'shiki';
import { anatomy, atelier, figLength, figSplit, figSurrogates, figTruncate, icon, pin, seal, shearsIcon, sprite } from './art.mjs';
import { CS_FORCE, THEME_BOOT } from './boot.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

export const LANGS = ['en', 'pt', 'es', 'ja'];
const SITE = 'https://kwy404.github.io/graphemely/';
const REPO = 'https://github.com/kwy404/graphemely';
const NPM = 'https://www.npmjs.com/package/@kwy404/graphemely';
const AUTHOR = 'https://github.com/kwy404';
const LINKEDIN = 'https://www.linkedin.com/in/alexandre-silva-173687256/';
const MONSOON_CSS = 'https://cdn.jsdelivr.net/npm/monsooncss@0.2.1/dist/monsoon.min.css';
const MONSOON_JS = 'https://cdn.jsdelivr.net/npm/monsooncss@0.2.1/dist/monsoon.js';
const VOODOO = 'https://cdn.jsdelivr.net/npm/voodoojs@1.1.1/dist/voodoo.full.min.js';
const LIBS = {
  monsoon: ['Monsoon', 'https://github.com/kwy404/monsoon'],
  voodoo: ['Voodoo.js', 'https://github.com/kwy404/Voodoo.js'],
  glyphfox: ['glyphfox', 'https://github.com/kwy404/glyphfox'],
};
export const PUBLISHED = '2026-10-13';
export const UPDATED = '2026-12-04';

export const PROJECTS = [
  ['Monsoon', 'https://kwy404.github.io/monsoon/'],
  ['Voodoo.js', 'https://kwy404.github.io/Voodoo.js/'],
  ['glyphfox', 'https://kwy404.github.io/glyphfox/'],
  ['breakhound', 'https://kwy404.github.io/breakhound/'],
  ['vueleap', 'https://kwy404.github.io/vueleap/'],
  ['numberparrot', 'https://kwy404.github.io/numberparrot/'],
  ['edgegoat', 'https://kwy404.github.io/edgegoat/'],
  ['cookieowl', 'https://kwy404.github.io/cookieowl/'],
  ['installkite', 'https://kwy404.github.io/installkite/'],
  ['a11ymedic', 'https://kwy404.github.io/a11ymedic/'],
  ['fontsketch', 'https://kwy404.github.io/fontsketch/'],
  ['kastor', 'https://kwy404.github.io/kastor/'],
];

// The functions of the API index, in README order.
export const FUNCTIONS = [
  ['graphemes', 'graphemes(str)', 'string[]'],
  ['length', 'length(str)', 'number'],
  ['count', 'count(str)', 'number'],
  ['measure', 'measure(str)', 'Measurement'],
  ['slice', 'slice(str, start?, end?)', 'string'],
  ['at', 'at(str, index)', 'string | undefined'],
  ['splitAt', 'splitAt(str, index)', '[string, string]'],
  ['truncate', 'truncate(str, max, options?)', 'string'],
  ['truncateBytes', 'truncateBytes(str, maxBytes, options?)', 'string'],
  ['reverse', 'reverse(str)', 'string'],
  ['padStart', 'padStart(str, n, pad?)', 'string'],
  ['padEnd', 'padEnd(str, n, pad?)', 'string'],
  ['wrap', 'wrap(str, width, options?)', 'string[]'],
  ['isWellFormed', 'isWellFormed(str)', 'boolean'],
  ['toWellFormed', 'toWellFormed(str)', 'string'],
];
const RULES = ['no-unsafe-string-split', 'no-unsafe-reverse', 'prefer-graphemely-truncate'];
const HOME_SECTIONS = [
  ['problem', 'problem.h2'],
  ['playground', 'lab.h2'],
  ['how', 'how.h2'],
  ['eslint', 'linter.h2'],
  ['api', 'api.h2'],
  ['install', 'install.h2'],
  ['guides', 'guides.h2'],
  ['faq', 'faq.h2'],
];

const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const strip = (html) => html.replace(/<[^>]+>/g, '').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&').replaceAll('&quot;', '"');
// Hyphens in labels and titles never start a new line: U+2011 is a hyphen
// that does not break.
const nb = (s) => String(s).replaceAll('-', '\u2011');
/** Hyphens inside words become non breaking hyphens in visible text (not in code, scripts or tags). */
const SKIP = /(<pre[\s\S]*?<\/pre>|<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<title>[\s\S]*?<\/title>|<code[\s\S]*?<\/code>|<[^>]+>)/;
const hardHyphens = (html) => html.split(SKIP).map((part, i) => (i % 2 ? part : part.replace(/(?<=[\p{L}\p{N}])-(?=[\p{L}\p{N}])/gu, '\u2011'))).join('');
const read = (p) => JSON.parse(readFileSync(join(here, p), 'utf8'));
/** Code points as numeric character references, so no source file holds an emoji. */
const cpRef = (...points) => points.map((p) => `&#x${p.toString(16).toUpperCase()};`).join('');

// ------------------------------------------------------------ strings
/** Loads the strings of one language and returns t(key, vars). A missing key fails the build. */
export function strings(lang) {
  const data = read(`i18n/${lang}.json`);
  const t = (key, vars = {}) => {
    const v = key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), data);
    if (v === undefined) throw new Error(`site/i18n/${lang}.json: missing key ${key}`);
    if (typeof v !== 'string') return v;
    return v.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  };
  t.project = (name) => {
    const v = data.projects?.[name];
    if (typeof v !== 'string') throw new Error(`site/i18n/${lang}.json: missing key projects["${name}"]`);
    return v;
  };
  t.data = data;
  return t;
}

async function guidesFor(lang) {
  return (await import(pathToFileURL(join(here, `guides/${lang}.mjs`)).href)).GUIDES;
}

// ------------------------------------------------------------ code highlighting
let highlighter;
async function highlight(code, lang, { bad = '', ok = '' } = {}) {
  if (!highlighter) {
    highlighter = await createHighlighter({
      themes: [createCssVariablesTheme({ name: 'gx', variablePrefix: '--sh-', variableDefaults: {}, fontStyle: true })],
      langs: ['js', 'bash'],
    });
  }
  const set = (s) => new Set(String(s).split(',').filter(Boolean).map(Number));
  const badLines = set(bad);
  const okLines = set(ok);
  return highlighter.codeToHtml(code, {
    lang,
    theme: 'gx',
    transformers: [
      {
        line(node, line) {
          if (badLines.has(line)) this.addClassToHast(node, 'mark-bad');
          if (okLines.has(line)) this.addClassToHast(node, 'mark-ok');
        },
      },
    ],
  });
}

let codeId = 0;
/** One code figure: a title bar with a copy button over the highlighted code. */
async function codeFigure(t, code, lang, { title = '', bad = '', ok = '' } = {}) {
  const id = `code-${++codeId}`;
  const html = (await highlight(code, lang, { bad, ok })).replace('<code>', `<code id="${id}">`);
  const label = title || (lang === 'bash' ? t('install.terminal') : lang);
  return `<figure class="gx-code" data-lang="${lang}">
<div class="gx-code-bar"><span class="gx-code-title">${icon(lang === 'bash' ? 'terminal' : 'code', 'gx-ic gx-ic-s')}${esc(label)}</span><button type="button" class="gx-copy" data-copy="#${id}" data-label="${esc(t('common.copy'))}" data-done="${esc(t('common.copied'))}" aria-label="${esc(`${t('common.copyCode')}: ${label}`)}">${esc(t('common.copy'))}</button></div>
${html}
</figure>`;
}

const decode = (s) => s.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&');

/** Replaces every <pre data-lang> in guide html with a highlighted code figure. */
async function codeBlocks(t, html) {
  const re = /<pre data-lang="(\w+)"([^>]*)>([\s\S]*?)<\/pre>/g;
  const found = [...html.matchAll(re)];
  let out = html;
  for (const m of found) {
    const attr = (name) => new RegExp(`data-${name}="([^"]*)"`).exec(m[2])?.[1] ?? '';
    const fig = await codeFigure(t, decode(m[3]), m[1], { title: attr('title'), bad: attr('bad'), ok: attr('ok') });
    out = out.replace(m[0], fig);
  }
  return out;
}

// ------------------------------------------------------------ shared pieces
const dirOf = (lang) => (lang === 'en' ? '' : `${lang}/`);
const urlOf = (lang, slug = '') => SITE + dirOf(lang) + (slug === 'index.html' ? '' : slug);

// On the English home page only: a first visit with a pt, es or ja browser
// goes to that language. A choice made in the language menu is remembered.
const LANG_BOOT = `<script>(function(){try{var k='graphemely:lang',s=localStorage.getItem(k);if(s)return;var l=(navigator.language||'').slice(0,2).toLowerCase();if(l==='pt'||l==='es'||l==='ja'){localStorage.setItem(k,l);location.replace(l+'/'+location.search+location.hash)}}catch(e){}})();</script>`;

function head({ lang, t, slug, title, description, jsonld, type, base, alt = true }) {
  const url = urlOf(lang, slug);
  const hreflang = (l) => (l === 'pt' ? 'pt-BR' : l);
  const alternates = alt
    ? LANGS.map((l) => `<link rel="alternate" hreflang="${hreflang(l)}" href="${urlOf(l, slug)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${urlOf('en', slug)}">`
    : '';
  const i18n = {
    common: t.data.common,
    table: t.data.table,
    lab: t.data.lab,
    linter: t.data.linter,
    season: t.data.season,
  };
  return `<!doctype html>
<html lang="${t('lang.html')}">
<head>${CS_FORCE}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
${THEME_BOOT}
${slug === 'index.html' && lang === 'en' ? LANG_BOOT : ''}
<script src="${base}seasons.js?v=${assetVersion()}"></script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${alternates}
<meta name="author" content="Alexandre Kohler">
<meta name="theme-color" content="#f4eee2" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0e1630" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="@kwy404/graphemely">
<meta property="og:locale" content="${t('lang.og')}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t('home.sceneLabel'))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}og.png">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="preload" href="${base}fonts/bodoni-moda-latin-opsz-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${base}fonts/schibsted-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}fonts/fonts.css?v=${assetVersion()}">
<link rel="stylesheet" href="${MONSOON_CSS}">
<link rel="stylesheet" href="${base}style.css?v=${assetVersion()}">
<link rel="stylesheet" href="${base}seasons.css?v=${assetVersion()}">
<script src="${MONSOON_JS}" defer></script>
<script src="${VOODOO}" data-manual defer></script>
<script type="module" src="${base}site.js?v=${assetVersion()}"></script>
<script type="application/json" id="gx-i18n">${JSON.stringify(i18n).replaceAll('<', '\\u003c')}</script>
<script type="application/ld+json">
${JSON.stringify(jsonld, null, 2)}
</script>
</head>`;
}

function langMenu(lang, t, slug, base) {
  const items = LANGS.map((l) => {
    const s = strings(l);
    const href = `${base}${dirOf(l)}${slug === 'index.html' ? '' : slug}` || './';
    return `<li role="none"><a role="menuitem" href="${href}" hreflang="${s('lang.html') === 'pt-BR' ? 'pt-BR' : l}" lang="${s('lang.html')}" data-lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${l === lang ? icon('check', 'gx-ic gx-ic-s') : '<span class="gx-ic gx-ic-s"></span>'}<span>${esc(s('lang.name'))}</span></a></li>`;
  }).join('');
  return `<div class="gx-lang" v-component="gx-menu">
    <button type="button" class="gx-iconbtn gx-lang-btn" aria-haspopup="true" :aria-expanded="open ? 'true' : 'false'" aria-expanded="false" aria-controls="gx-lang-list" aria-label="${esc(t('lang.current'))}" @click="toggle()" @keydown="btnKeys($event)">${icon('globe')}<span class="gx-lang-code">${lang.toUpperCase()}</span></button>
    <ul id="gx-lang-list" class="gx-menu" role="menu" aria-label="${esc(t('lang.menu'))}" v-cloak v-show="open" @keydown="listKeys($event)">${items}</ul>
  </div>`;
}

function palette(t, base, guides) {
  const item = (attrs, ic, text, extra = '') => `<a class="command-palette-item" ${attrs}>${ic}<span>${text}</span>${extra}</a>`;
  const head = (text) => `<p class="command-palette-heading">${esc(text)}</p>`;
  const home = (hash) => `${base === '' ? './' : './'}${hash}`;
  const gl = guides.map((g) => item(`href="${g.slug}" data-keywords="guide ${esc(g.nav)}"`, icon('book'), esc(g.card))).join('\n');
  const sl = HOME_SECTIONS.map(([id, key]) => item(`href="${home(`#${id}`)}"`, icon('hash'), esc(strip(t(key))))).join('\n');
  const fl = FUNCTIONS.map(([name]) => item(`href="${home(`#fn-${name}`)}" data-keywords="function api ${name}"`, icon('braces'), `<code>${name}()</code>`)).join('\n');
  const rl = RULES.map((r) => item(`href="${REPO}/blob/main/docs/rules/${r}.md" data-keywords="eslint rule lint"`, icon('shield'), `<code>graphemely/${r}</code>`)).join('\n');
  return `<dialog id="palette" class="modal modal-top" aria-label="${esc(t('search.dialog'))}">
  <div class="command-palette" data-m-command data-m-command-hotkey="mod+k" data-m-command-empty="${esc(t('search.empty'))}">
    <label class="command-palette-search"><input class="command-palette-input" placeholder="${esc(t('search.placeholder'))}" aria-label="${esc(t('search.placeholder'))}"></label>
    <div class="command-palette-list">
      ${head(t('search.guides'))}
      ${gl}
      ${head(t('search.sections'))}
      ${sl}
      ${head(t('search.functions'))}
      ${fl}
      ${head(t('search.rules'))}
      ${rl}
      ${head(t('search.links'))}
      ${item(`href="${REPO}" data-keywords="source code repository github"`, icon('github'), esc(t('search.repo')))}
      ${item(`href="${NPM}" data-keywords="package install npm"`, icon('package'), esc(t('search.npm')))}
      ${item(`href="${REPO}/blob/main/CHANGELOG.md" data-keywords="releases versions changelog"`, icon('list'), esc(t('common.changelog')))}
      <button type="button" class="command-palette-item" data-action="theme" data-keywords="dark light mode appearance theme">${icon('moon')}<span>${esc(t('search.theme'))}</span></button>
    </div>
    <div class="command-palette-footer"><span><kbd>&uarr;</kbd> <kbd>&darr;</kbd> ${esc(t('search.move'))}</span><span><kbd>Enter</kbd> ${esc(t('search.go'))}</span><span><kbd>Esc</kbd> ${esc(t('search.esc'))}</span></div>
  </div>
  <form method="dialog" class="modal-backdrop"><button aria-label="${esc(t('search.closeLabel'))}">${esc(t('common.close'))}</button></form>
</dialog>`;
}

function topbar({ lang, t, slug, base }) {
  const home = './';
  const link = (href, text) => `<a href="${href}" class="gx-navlink">${esc(text)}</a>`;
  const links = [
    link(`${home}#top`, t('nav.table')),
    link(`${home}#playground`, t('nav.lab')),
    link(`${home}#eslint`, t('nav.linter')),
    link(`${home}#api`, t('nav.api')),
    link(`${home}#guides`, t('nav.guides')),
  ].join('');
  return `<header class="gx-top" v-data="{ menu: false }" @keydown.esc="menu = false">
  <div class="gx-top-in">
    <a class="gx-brand" href="${home}" aria-label="${esc(t('common.home'))}"><span class="gem-art gx-brand-gem" aria-hidden="true"></span><span class="gx-word">graphe<b>mely</b></span></a>
    <nav class="gx-nav" id="gx-nav" aria-label="${esc(t('common.mainNav'))}" :class="{ open: menu }" @click="menu = false">${links}<style>@media(max-width:1200px){.sponsor-link{display:none!important}}</style><a class="gx-navlink gx-navlink-out sponsor-link" href="https://github.com/sponsors/kwy404" rel="noopener" aria-label="Sponsor" title="Sponsor"><svg class="gx-ic gx-ic-s" viewBox="0 0 24 24" style="fill:#ea4aaa;stroke:none" aria-hidden="true" focusable="false"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.2 0 4 1.2 5.4 3.1 1.4-1.9 3.2-3.1 5.4-3.1 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg></a><a class="gx-navlink gx-navlink-out" href="${REPO}">${esc(t('common.github'))}${icon('out', 'gx-ic gx-ic-s')}</a></nav>
    <div class="gx-tools">
      <button type="button" class="gx-season" aria-pressed="true" hidden>${icon('spark', 'gx-ic gx-ic-s')}<span class="gx-season-name"></span><span class="gx-season-switch" aria-hidden="true"></span></button>
      <button type="button" class="gx-iconbtn gx-search" data-open-palette aria-haspopup="dialog" aria-controls="palette" aria-label="${esc(t('search.open'))}">${icon('search')}<kbd class="gx-kbd">Ctrl K</kbd></button>
      ${langMenu(lang, t, slug, base)}
      <button type="button" class="gx-iconbtn gx-theme" v-theme-toggle aria-label="${esc(t('theme.toggle'))}" title="${esc(t('theme.toggle'))}"><span class="gx-ti gx-ti-system">${icon('system')}</span><span class="gx-ti gx-ti-light">${icon('sun')}</span><span class="gx-ti gx-ti-dark">${icon('moon')}</span></button>
      <button type="button" class="gx-iconbtn gx-burger" aria-controls="gx-nav" :aria-expanded="menu ? 'true' : 'false'" aria-expanded="false" aria-label="${esc(t('common.menuOpen'))}" :aria-label="menu ? '${esc(t('common.menuShut'))}' : '${esc(t('common.menuOpen'))}'" @click="menu = !menu">${icon('menu')}</button>
    </div>
  </div>
</header>`;
}

function footer({ t }) {
  const lib = (k) => `<a href="${LIBS[k][1]}">${LIBS[k][0]}</a>`;
  const projects = PROJECTS.map(([name, url]) => `<li><a href="${url}"><b>${esc(name)}</b><span>${esc(t.project(name))}</span></a></li>`).join('');
  return `<footer class="gx-foot">
  <div class="gx-wrap">
    <div class="gx-foot-top">
      <div class="gx-foot-brand">
        <p class="gx-foot-word">${seal(44)}<span class="gx-word">graphe<b>mely</b></span></p>
        <p>${esc(t('footer.tagline'))}</p>
        <p class="gx-foot-built">${esc(t('footer.built'))} ${lib('monsoon')}, ${lib('voodoo')} ${esc(t('footer.and'))} ${lib('glyphfox')}.</p>
      </div>
      <nav class="gx-foot-links" aria-label="${esc(t('footer.links'))}">
        <p class="gx-foot-h">${esc(t('footer.links'))}</p>
        <ul>
          <li><a href="${REPO}">${esc(t('common.github'))}</a></li>
          <li><a href="${NPM}">${esc(t('common.npm'))}</a></li>
          <li><a href="${REPO}/blob/main/CHANGELOG.md">${esc(t('common.changelog'))}</a></li>
          <li><a href="${REPO}/blob/main/CONTRIBUTING.md">${esc(t('common.contributing'))}</a></li>
          <li><a href="${REPO}/blob/main/LICENSE">${esc(t('common.license'))}</a></li>
        </ul>
      </nav>
      <nav class="gx-foot-more" aria-label="${esc(t('footer.more'))}">
        <p class="gx-foot-h">${esc(t('footer.more'))}</p>
        <ul>${projects}</ul>
      </nav>
    </div>
    <p class="gx-foot-small">${esc(t('footer.madeBy'))} <a href="${AUTHOR}">github.com/kwy404</a> <a href="${LINKEDIN}">LinkedIn</a></p>
  </div>
</footer>`;
}

function shell({ lang, t, slug, base, guides, body, h }) {
  return `${h}
<body class="gx-body">
${sprite()}
<a class="gx-skip" href="#main">${esc(t('common.skip'))}</a>
${topbar({ lang, t, slug, base })}
${body}
${footer({ lang, t, base })}
${palette(t, base, guides)}
</body>
</html>
`;
}

let tabsUid = 0;
const installTabs = async (t) => {
  const managers = [
    ['npm', 'npm install @kwy404/graphemely'],
    ['pnpm', 'pnpm add @kwy404/graphemely'],
    ['yarn', 'yarn add @kwy404/graphemely'],
    ['bun', 'bun add @kwy404/graphemely'],
  ];
  const uid = ++tabsUid;
  const panels = [];
  for (const [i, [, cmd]] of managers.entries()) {
    panels.push(`<div role="tabpanel" id="gx-p${uid}-${i}" aria-labelledby="gx-t${uid}-${i}" v-show="tab === ${i}">${await codeFigure(t, cmd, 'bash')}</div>`);
  }
  const buttons = managers
    .map(([name], i) => `<button type="button" role="tab" id="gx-t${uid}-${i}" aria-controls="gx-p${uid}-${i}" :aria-selected="tab === ${i} ? 'true' : 'false'" aria-selected="${i === 0}" :tabindex="tab === ${i} ? 0 : -1" tabindex="${i === 0 ? 0 : -1}" @click="tab = ${i}">${name}</button>`)
    .join('');
  return `<div class="gx-tabs" v-component="gx-tabs">
  <div class="gx-tablist" role="tablist" aria-label="${esc(t('install.tabs'))}" @keydown="keys($event)">${buttons}</div>
  ${panels.join('\n')}
</div>`;
};

const dateFmt = (lang, iso) =>
  new Intl.DateTimeFormat(t_locale(lang), { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));
function t_locale(lang) {
  return { en: 'en-GB', pt: 'pt-BR', es: 'es', ja: 'ja-JP' }[lang];
}

// ------------------------------------------------------------ home
const cutLabel = (t) => esc(t('table.slider'));

function cuttingTable(t) {
  return `<div class="gx-mat" v-component="gx-table" v-cloak>
    <span class="gem-art gx-gem" role="img" aria-label="${esc(t('home.gemLine'))}"></span>
    <div class="gx-mat-head">
      <label class="gx-label gx-mat-label" for="gx-text">${esc(t('table.label'))}</label>
      <div class="gx-chips" role="group" aria-label="${esc(t('table.examples'))}">
        <button type="button" class="gx-chip" v-for="p in samples()" :key="p.id" :aria-pressed="text === p.value ? 'true' : 'false'" @click="pick(p)" v-text="p.label"></button>
      </div>
    </div>
    <textarea id="gx-text" class="gx-input gx-note" rows="1" spellcheck="false" autocomplete="off" placeholder="${esc(t('table.placeholder'))}" v-model="text" @input="typed()" @focus="touched = true"></textarea>
    <ol class="gx-cloth" aria-label="${esc(t('table.tiles'))}">
      <li class="gx-tile" v-for="x in view().tiles" :key="x.key" :class="{ out: !x.kept, torn: x.torn, edge: x.edge }" :style="'--i:' + x.d"><span class="gx-tile-g" v-text="x.glyph"></span><span class="gx-tile-n" v-text="x.n"></span></li>
      <li class="gx-tile gx-tile-rest" v-if="view().rest" v-text="more(view().rest)"></li>
    </ol>
    <div class="gx-counts">
      <p class="gx-count"><span class="gx-count-n is-hot" v-for="v in [view().total]" :key="v" v-text="v"></span><span class="gx-count-l">${esc(t('table.seen'))}</span><code>length(text)</code></p>
      <p class="gx-count"><span class="gx-count-n" v-for="v in [view().units]" :key="v" v-text="v"></span><span class="gx-count-l">${esc(t('table.says'))}</span><code>text.length</code></p>
    </div>
    <p class="gx-verdict" aria-live="polite" v-text="view().verdict"></p>
    <div class="gx-cut" v-show="view().total">
      <span class="gx-label gx-cut-label">${esc(t('table.cutAfter'))}</span>
      <div class="gx-cut-row">
        <button type="button" class="gx-step" aria-label="${esc(t('table.cutLess'))}" :disabled="view().n <= 0" @click="step(-1)">${icon('minus')}</button>
        <div class="gx-slider" role="slider" tabindex="0" aria-label="${cutLabel(t)}" aria-valuemin="0" :aria-valuemax="view().max" :aria-valuenow="view().n" @pointerdown="grab($event)" @keydown="slide($event)">
          <span class="gx-slider-track" aria-hidden="true"></span>
          <span class="gx-slider-tick" aria-hidden="true" v-for="k in view().ticks" :key="k" :style="'left:' + (k * 100 / view().max) + '%'"></span>
          <span class="gx-slider-thumb" aria-hidden="true" :style="'left:' + (view().n * 100 / Math.max(1, view().max)) + '%'">${shearsIcon()}</span>
        </div>
        <button type="button" class="gx-step" aria-label="${esc(t('table.cutMore'))}" :disabled="view().n >= view().max" @click="step(1)">${icon('plus')}</button>
        <output class="gx-cut-n" v-text="view().n"></output>
      </div>
      <div class="gx-rows">
        <div class="gx-row is-native"><code v-text="'text.slice(0, ' + view().n + ')'"></code><output class="gx-out" v-text="view().native"></output><span class="gx-tag" :class="view().nativeOk ? 'is-ok' : 'is-bad'" v-text="view().nativeOk ? T.table.native : T.table.broken"></span></div>
        <div class="gx-row is-mine"><code v-text="'slice(text, 0, ' + view().n + ')'"></code><output class="gx-out" v-text="view().mine"></output><span class="gx-tag is-ok" v-text="T.table.native"></span></div>
      </div>
    </div>
    <a class="gx-link gx-mat-link" href="#playground">${esc(t('table.link'))}${icon('arrow', 'gx-ic gx-ic-s')}</a>
  </div>`;
}

function hero(t) {
  const installId = ++codeId;
  return `<section class="gx-hero" id="top" aria-labelledby="title">
    <div class="gx-wrap gx-hero-grid">
      <div class="gx-hero-copy">
        <p class="gx-label gx-sewn">${esc(t('home.kicker'))}</p>
        <h1 id="title">${t('home.h1')}</h1>
        <p class="gx-lead">${t('home.lead')}</p>
        <div class="gx-install" role="group" aria-label="${esc(t('home.installLabel'))}">
          ${icon('terminal', 'gx-ic gx-ic-s')}<code id="code-${installId}">npm install @kwy404/graphemely</code><button type="button" class="gx-copy" data-copy="#code-${installId}" data-label="${esc(t('common.copy'))}" data-done="${esc(t('common.copied'))}" aria-label="${esc(t('common.copyCode'))}">${esc(t('common.copy'))}</button>
        </div>
        <div class="gx-actions">
          <a class="gx-btn gx-btn-main" href="#api">${esc(t('home.readApi'))}${icon('arrow', 'gx-ic gx-ic-s')}</a>
          <a class="gx-btn" href="${REPO}">${icon('github', 'gx-ic gx-ic-s')}${esc(t('common.github'))}</a>
        </div>
      </div>
      ${cuttingTable(t)}
    </div>
    <div class="gx-tape" aria-hidden="true"></div>
    <div class="gx-wrap">
      <ul class="gx-figures">
        <li><b>2 kB</b><span>${esc(t('home.figures.size'))}</span></li>
        <li><b>0</b><span>${esc(t('home.figures.deps'))}</span></li>
        <li><b>${FUNCTIONS.length}</b><span>${esc(t('home.figures.fns'))}</span></li>
        <li><b>3</b><span>${esc(t('home.figures.rules'))}</span></li>
      </ul>
    </div>
  </section>`;
}

const head2 = (id, kicker, h2, dek, n) => `<header class="gx-head">
      <p class="gx-no" aria-hidden="true"><span>${String(n).padStart(2, '0')}</span></p>
      <div>
        <p class="gx-label">${esc(kicker)}</p>
        <h2 id="${id}">${h2}</h2>
        ${dek ? `<p class="gx-dek">${dek}</p>` : ''}
      </div>
    </header>`;

async function problem(t) {
  // The comments show the results, so the reader sees the break without running anything.
  const nativeCode = `const family = '\\u{1F468}\\u{200D}\\u{1F469}\\u{200D}\\u{1F467}';
family.length;                  // 8
('Hi' + family + '!').slice(0, 3); // 'Hi\\uD83D', ${t('problem.cHalf')}
'cafe\\u{301}'.split('');          // ${t('problem.cFive')}`;
  const mineCode = `import { length, slice, graphemes } from '@kwy404/graphemely';
length(family);                 // 1
slice('Hi' + family + '!', 0, 3);  // 'Hi' + family
graphemes('cafe\\u{301}');         // ${t('problem.cFour')}`;
  const L = { label: t('problem.figLabel'), one: t('problem.figOne'), cpA: t('problem.figCpA'), cpB: t('problem.figCpB'), cluster: t('problem.figCluster') };
  return `<section class="gx-section gx-piece" aria-labelledby="problem">
    ${pin()}
    <div class="gx-wrap">
      ${head2('problem', t('problem.kicker'), t('problem.h2'), t('problem.dek'), 1)}
      <div class="gx-versus">
        <div><p class="gx-pair-tag is-bad">${esc(t('problem.native'))}</p>${await codeFigure(t, nativeCode, 'js', { title: 'native.js', bad: '2,3,4' })}</div>
        <div><p class="gx-pair-tag is-ok">${esc(t('problem.ours'))}</p>${await codeFigure(t, mineCode, 'js', { title: 'graphemely.js', ok: '2,3,4' })}</div>
      </div>
      <figure class="gx-figure">${anatomy(L)}<figcaption>${esc(t('problem.figCaption'))}</figcaption></figure>
    </div>
  </section>`;
}

function lab(t) {
  const th = (k) => `<th scope="col">${esc(t(k))}</th>`;
  return `<section class="gx-section gx-piece gx-alt" aria-labelledby="playground">
    ${pin()}
    <div class="gx-wrap">
      ${head2('playground', t('lab.kicker'), t('lab.h2'), t('lab.dek'), 2)}
      <div class="gx-lab" v-component="gx-lab" v-cloak>
        <div class="gx-lab-bar">
          <div class="gx-lab-text">
            <label class="gx-label" for="gx-lab-text">${esc(t('lab.textLabel'))}</label>
            <textarea id="gx-lab-text" class="gx-input gx-note" rows="2" spellcheck="false" autocomplete="off" placeholder="${esc(t('lab.placeholder'))}" v-model="text"></textarea>
            <div class="gx-chips" role="group" aria-label="${esc(t('lab.presets'))}">
              <button type="button" class="gx-chip" v-for="p in presets" :key="p.id" :aria-pressed="text === p.value ? 'true' : 'false'" @click="text = p.value" v-text="T.lab[p.key]"></button>
            </div>
          </div>
          <div class="gx-lab-knobs">
            <div class="gx-knob">
              <span class="gx-label" id="gx-max-l">${esc(t('lab.maxLabel'))}</span>
              <div class="gx-stepper" role="group" aria-labelledby="gx-max-l">
                <button type="button" class="gx-step" aria-label="${esc(t('lab.less'))}" @click="bump('max', -1)">${icon('minus')}</button>
                <input class="gx-num" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-labelledby="gx-max-l" :value="max" @input="setNum('max', $event)">
                <button type="button" class="gx-step" aria-label="${esc(t('lab.more'))}" @click="bump('max', 1)">${icon('plus')}</button>
              </div>
            </div>
            <div class="gx-knob">
              <span class="gx-label" id="gx-bytes-l">${esc(t('lab.bytesLabel'))}</span>
              <div class="gx-stepper" role="group" aria-labelledby="gx-bytes-l">
                <button type="button" class="gx-step" aria-label="${esc(t('lab.less'))}" @click="bump('bytes', -1)">${icon('minus')}</button>
                <input class="gx-num" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-labelledby="gx-bytes-l" :value="bytes" @input="setNum('bytes', $event)">
                <button type="button" class="gx-step" aria-label="${esc(t('lab.more'))}" @click="bump('bytes', 1)">${icon('plus')}</button>
              </div>
            </div>
          </div>
        </div>
        <dl class="gx-meter">
          <div><dt>${esc(t('lab.graphemes'))}</dt><dd class="is-hot" v-text="view().total"></dd></div>
          <div><dt>${esc(t('lab.codePoints'))}</dt><dd v-text="view().points"></dd></div>
          <div><dt>${esc(t('lab.units'))}</dt><dd v-text="view().units"></dd></div>
          <div><dt>${esc(t('lab.bytes'))}</dt><dd v-text="view().bytesTotal"></dd></div>
        </dl>
        <h3 class="gx-sub">${esc(t('lab.cluster'))}</h3>
        <ol class="gx-patches">
          <li class="gx-patch" v-for="x in view().tiles" :key="x.key" :class="{ out: !x.kept, torn: x.torn }">
            <span class="gx-patch-no" v-text="x.n"></span>
            <span class="gx-patch-g" v-text="x.glyph"></span>
            <span class="gx-patch-cps"><span class="gx-cp" v-for="(c, i) in x.points" :key="i"><code v-text="c.hex"></code><em v-if="c.role" v-text="T.lab.roles[c.role]"></em></span></span>
            <span class="gx-patch-meta" v-text="x.meta"></span>
            <span class="gx-patch-flag" v-if="x.torn" v-text="T.lab.tornBy"></span>
          </li>
          <li class="gx-patches-empty" v-if="!view().total" v-text="T.lab.empty"></li>
        </ol>
        <div class="gx-tablewrap">
          <table class="gx-compare">
            <caption class="gx-sr">${esc(t('lab.tableLabel'))}</caption>
            <thead><tr>${th('lab.op')}${th('lab.nativeCol')}${th('lab.oursCol')}</tr></thead>
            <tbody>
              <tr v-for="r in view().rows" :key="r.id">
                <th scope="row" v-text="r.op"></th>
                <td data-l="${esc(t('lab.nativeCol'))}"><code class="gx-c" v-text="r.native"></code><output class="gx-out" v-text="r.nativeOut"></output><span class="gx-tag" :class="'is-' + r.verdict.cls" v-text="r.verdict.label"></span></td>
                <td data-l="${esc(t('lab.oursCol'))}"><code class="gx-c" v-text="r.mine"></code><output class="gx-out" v-text="r.mineOut"></output><span class="gx-note-small" v-text="r.note"></span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>`;
}

function how(t) {
  const sw = (n, glyph) => `<li class="gx-swatch">
        <div class="gx-swatch-art" aria-hidden="true">${glyph}</div>
        <h3>${esc(t(`how.t${n}`))}</h3>
        <p>${esc(t(`how.d${n}`))}</p>
      </li>`;
  const g = (inner) => `<span class="gx-sw-g">${inner}</span>`;
  const family = cpRef(0x1f468, 0x200d, 0x1f469, 0x200d, 0x1f467);
  return `<section class="gx-section gx-piece" aria-labelledby="how">
    ${pin()}
    <div class="gx-wrap">
      ${head2('how', t('how.kicker'), t('how.h2'), t('how.dek'), 3)}
      <ul class="gx-swatches">
        ${sw(1, `${g('e')}${g('&#x0301;')}`)}
        ${sw(2, `${g(cpRef(0x1f468))}${g('<i>ZWJ</i>')}${g(cpRef(0x1f469))}`)}
        ${sw(3, `${g(cpRef(0x1f44d))}${g(cpRef(0x1f3fd))}`)}
        ${sw(4, `${g(cpRef(0x1f1e7))}${g(cpRef(0x1f1f7))}`)}
      </ul>
      <p class="gx-chalk">${esc(t('how.note'))}</p>
      <span class="gx-sr">${family}</span>
    </div>
  </section>`;
}

async function linter(t) {
  const cfg = `import graphemely from '@kwy404/graphemely/eslint-plugin';

export default [graphemely.configs.recommended];`;
  const ruleLink = (r, text) => `<li>${icon('check', 'gx-ic gx-ic-s')}<span><a href="${REPO}/blob/main/docs/rules/${r}.md">${nb(r)}</a> ${text}</span></li>`;
  return `<section class="gx-section gx-piece gx-alt" aria-labelledby="eslint">
    ${pin()}
    <div class="gx-wrap">
      ${head2('eslint', t('linter.kicker'), t('linter.h2'), t('linter.dek'), 4)}
      <div class="gx-lint" v-component="gx-lint" v-cloak>
        <div class="gx-editor">
          <div class="gx-code-bar"><span class="gx-code-title">${icon('code', 'gx-ic gx-ic-s')}${esc(t('linter.file'))}</span></div>
          <div class="gx-editor-body">
            <div class="gx-layer" aria-hidden="true"><span class="gx-ll" v-for="l in view().lines" :key="l.n"><span class="gx-ll-n" v-text="l.n"></span><span v-for="(p, j) in l.parts" :key="j" :class="p.k === 1 ? 'sq' : p.k === 2 ? 'sq sq-err' : ''" v-text="p.t"></span></span></div>
            <textarea class="gx-editor-input" aria-label="${esc(t('linter.editorLabel'))}" spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off" rows="9" v-model="code" @scroll="sync($event)"></textarea>
          </div>
        </div>
        <div class="gx-problems" aria-live="polite">
          <div class="gx-problems-head"><h3 class="gx-label">${esc(t('linter.problems'))}</h3><span class="gx-count-tag" :class="{ clean: !view().count }" v-text="countText()"></span></div>
          <ol>
            <li class="gx-problem" v-for="(p, i) in view().problems" :key="i" :class="{ err: !p.rule }">
              ${icon('shield', 'gx-ic')}
              <div><p class="gx-problem-msg" v-html="p.html"></p><p class="gx-problem-meta"><span v-text="where(p)"></span> <a v-if="p.rule" :href="p.url" v-text="p.rule"></a></p></div>
            </li>
          </ol>
          <p class="gx-problems-empty" v-show="!view().count">${esc(t('linter.none'))}</p>
        </div>
      </div>
      <div class="gx-eslint-on">
        <div>
          <h3 class="gx-sub">${esc(t('linter.turnOn'))}</h3>
          <p>${esc(t('linter.turnOnDek'))}</p>
          <ul class="gx-checks">
            ${ruleLink('no-unsafe-string-split', t('linter.ruleSplit'))}
            ${ruleLink('no-unsafe-reverse', t('linter.ruleReverse'))}
            ${ruleLink('prefer-graphemely-truncate', t('linter.ruleTruncate'))}
          </ul>
        </div>
        <div>${await codeFigure(t, cfg, 'js', { title: t('install.eslintFile') })}</div>
      </div>
    </div>
  </section>`;
}

function api(t) {
  const rows = FUNCTIONS.map(([name, sig, returns]) => {
    const isNew = name === 'truncateBytes';
    return `<li class="gx-fn" id="fn-${name}"><div class="gx-fn-sig"><code>${esc(sig)}</code>${isNew ? `<span class="gx-new">${esc(t('api.newTag'))}</span>` : ''}</div><code class="gx-fn-ret">${esc(returns)}</code><p>${esc(t(`api.fns.${name}`))}</p></li>`;
  }).join('\n');
  return `<section class="gx-section gx-piece" aria-labelledby="api">
    ${pin()}
    <div class="gx-wrap">
      ${head2('api', t('api.kicker'), t('api.h2'), t('api.dek'), 5)}
      <ul class="gx-fns">
        ${rows}
      </ul>
      <p class="gx-after"><a class="gx-link" href="${REPO}#api">${esc(t('api.readme'))}${icon('out', 'gx-ic gx-ic-s')}</a></p>
    </div>
  </section>`;
}

async function install(t) {
  const imp = `import { truncate, truncateBytes, length, slice, reverse } from '@kwy404/graphemely';`;
  return `<section class="gx-section gx-piece gx-alt" aria-labelledby="install">
    ${pin()}
    <div class="gx-wrap">
      ${head2('install', t('install.kicker'), t('install.h2'), t('install.dek'), 6)}
      <div class="gx-install-grid">
        <div>${await installTabs(t)}</div>
        <div><h3 class="gx-sub">${esc(t('install.importTitle'))}</h3><p>${esc(t('install.importDek'))}</p>${await codeFigure(t, imp, 'js', { title: 'index.js' })}<p class="gx-small">${esc(t('install.deno'))}</p></div>
      </div>
    </div>
  </section>`;
}

function guidesSection(t, guides) {
  const cards = guides
    .map(
      (g, i) => `<li><a class="gx-env" href="${g.slug}"><span class="gx-env-no">${String(i + 1).padStart(2, '0')}</span><span class="gx-env-fig" aria-hidden="true">${icon(['scissors', 'tape', 'wrap', 'puzzle'][i], 'gx-ic gx-ic-l')}</span><h3>${esc(g.card)}</h3><p>${esc(g.cardText)}</p><span class="gx-env-go">${esc(t('guides.read'))}${icon('arrow', 'gx-ic gx-ic-s')}</span></a></li>`,
    )
    .join('');
  return `<section class="gx-section gx-piece" aria-labelledby="guides">
    ${pin()}
    <div class="gx-wrap">
      ${head2('guides', t('guides.kicker'), t('guides.h2'), t('guides.dek'), 7)}
      <ul class="gx-envs">${cards}</ul>
    </div>
  </section>`;
}

function faqSection(t, items, { id = 'faq', heading = true, n = 8 } = {}) {
  const list = items
    .map(
      ([q, a], i) => `<div class="gx-qa" :class="{ open: open === ${i} }">
        <h3><button type="button" id="${id}-q${i}" aria-controls="${id}-a${i}" :aria-expanded="open === ${i} ? 'true' : 'false'" aria-expanded="${i === 0}" @click="toggle(${i})"><span>${esc(q)}</span>${icon('down', 'gx-ic gx-ic-s')}</button></h3>
        <div class="gx-qa-a" id="${id}-a${i}" role="region" aria-labelledby="${id}-q${i}" v-show="open === ${i}"><p>${a}</p></div>
      </div>`,
    )
    .join('');
  const top = heading ? head2(id, t('faq.kicker'), t('faq.h2'), '', n) : `<h2 id="${id}" class="gx-h2s">${esc(t('faq.h2'))}</h2>`;
  return `<section class="gx-section gx-piece gx-alt" aria-labelledby="${id}">
    ${pin()}
    <div class="gx-wrap gx-narrow">
      ${top}
      <div class="gx-faq" v-component="gx-faq">${list}</div>
    </div>
  </section>`;
}

function closing(t, base) {
  const id = ++codeId;
  return `<section class="gx-closing" aria-labelledby="closing-h">
    <div class="gx-wrap gx-closing-grid">
      <div>
        <h2 id="closing-h">${esc(t('closing.h2'))}</h2>
        <p>${esc(t('closing.text'))}</p>
        <div class="gx-install gx-install-on-dark">
          ${icon('terminal', 'gx-ic gx-ic-s')}<code id="code-${id}">npm install @kwy404/graphemely</code><button type="button" class="gx-copy" data-copy="#code-${id}" data-label="${esc(t('common.copy'))}" data-done="${esc(t('common.copied'))}" aria-label="${esc(t('common.copyCode'))}">${esc(t('common.copy'))}</button>
        </div>
      </div>
      <div class="gx-closing-art">${atelier({ label: t('closing.label'), hand: t('closing.hand') }, { base })}</div>
    </div>
  </section>`;
}

async function homePage(lang, t, guides) {
  const base = lang === 'en' ? '' : '../';
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareSourceCode',
        name: '@kwy404/graphemely',
        description: t('home.description'),
        url: urlOf(lang, 'index.html'),
        inLanguage: t('lang.html'),
        codeRepository: REPO,
        programmingLanguage: ['TypeScript', 'JavaScript'],
        runtimePlatform: ['Node.js', 'Browser', 'Deno', 'Bun'],
        license: 'https://opensource.org/licenses/MIT',
        version: JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version,
        image: `${SITE}og.png`,
        author: { '@type': 'Person', name: 'Alexandre Kohler', url: AUTHOR, sameAs: [AUTHOR, LINKEDIN] },
      },
      { '@type': 'WebSite', name: '@kwy404/graphemely', url: urlOf(lang, 'index.html'), inLanguage: t('lang.html') },
      {
        '@type': 'FAQPage',
        mainEntity: t('faq.items').map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ],
  };
  const h = head({ lang, t, slug: 'index.html', title: t('home.title'), description: t('home.description'), jsonld, type: 'website', base });
  const faq = t('faq.items').map((f) => [f.q, esc(f.a)]);
  const body = `<main id="main">
${hero(t)}
${await problem(t)}
${lab(t)}
${how(t)}
${await linter(t)}
${api(t)}
${await install(t)}
${guidesSection(t, guides)}
${faqSection(t, faq)}
${closing(t, base)}
</main>`;
  return shell({ lang, t, slug: 'index.html', base, guides, body, h });
}

// ------------------------------------------------------------ guides
const FIGS = { truncate: figTruncate, length: figLength, split: figSplit, surrogates: figSurrogates };

async function guidePage(lang, t, guides, g, index) {
  const base = lang === 'en' ? '' : '../';
  const url = urlOf(lang, g.slug);
  const gl = t.data.guideFig[g.figure];
  const sections = [];
  for (const [id, title, html] of g.sections) sections.push([id, title, await codeBlocks(t, html)]);
  const toc = sections.map(([id, title]) => `<li><a href="#${id}">${nb(esc(title))}</a></li>`).join('');
  const related = guides
    .map((o, i) => [o, i])
    .filter(([, i]) => i !== index)
    .map(([o, i]) => `<li><a class="gx-env gx-env-s" href="${o.slug}"><span class="gx-env-no">${String(i + 1).padStart(2, '0')}</span><h3>${esc(o.card)}</h3><p>${esc(o.cardText)}</p></a></li>`)
    .join('');
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: g.h1,
        description: g.description,
        inLanguage: t('lang.html'),
        mainEntityOfPage: url,
        image: `${SITE}og.png`,
        datePublished: PUBLISHED,
        dateModified: UPDATED,
        author: { '@type': 'Person', name: 'Alexandre Kohler', url: AUTHOR },
        about: { '@type': 'SoftwareSourceCode', name: '@kwy404/graphemely', codeRepository: REPO },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t('common.breadcrumbHome'), item: urlOf(lang, 'index.html') },
          { '@type': 'ListItem', position: 2, name: g.h1, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: g.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
  };
  const h = head({ lang, t, slug: g.slug, title: g.title, description: g.description, jsonld, type: 'article', base });
  const body = `<main id="main">
  <article class="gx-article">
    <div class="gx-wrap">
      <nav class="gx-crumbs" aria-label="${esc(t('common.breadcrumbHome'))}"><a href="./">${esc(t('common.breadcrumbHome'))}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(g.nav)}</span></nav>
      <header class="gx-article-head">
        <p class="gx-label gx-sewn">${esc(t('guides.guideNo', { n: String(index + 1).padStart(2, '0') }))}</p>
        <h1>${esc(g.h1)}</h1>
        <p class="gx-lead">${g.lede}</p>
        <p class="gx-byline">${esc(t('common.by', { name: 'Alexandre Kohler' }))} <span aria-hidden="true">&middot;</span> <time datetime="${UPDATED}">${esc(t('common.updated', { date: dateFmt(lang, UPDATED) }))}</time> <span aria-hidden="true">&middot;</span> ${esc(t('common.minRead', { n: g.minutes }))}</p>
      </header>
      <div class="gx-article-grid">
        <aside class="gx-rail" aria-label="${esc(t('common.onThisPage'))}">
          <p class="gx-label">${esc(t('common.onThisPage'))}</p>
          <ol>${toc}</ol>
        </aside>
        <div class="gx-prose">
          <figure class="gx-figure">${FIGS[g.figure](gl)}<figcaption>${esc(g.figCaption)}</figcaption></figure>
          ${sections.map(([id, title, html]) => `<section class="gx-sec" aria-labelledby="${id}"><h2 id="${id}">${nb(esc(title))}</h2>${html}</section>`).join('\n')}
          <p class="gx-chalk">${esc(g.quote)}</p>
          <section class="gx-sec" aria-labelledby="install"><h2 id="install">${esc(t('install.kicker'))}</h2>
            ${await installTabs(t)}
            <p class="gx-small">${esc(t('install.dek'))} <a href="./#playground">${esc(t('common.tryIt'))}</a>.</p>
          </section>
        </div>
      </div>
    </div>
    ${faqSection(t, g.faq.map(([q, a]) => [q, esc(a)]), { id: 'faq', n: 0 }).replace(/<header class="gx-head">[\s\S]*?<\/header>/, '')}
    <section class="gx-section gx-piece" aria-labelledby="related">
      <div class="gx-wrap">
        <h2 id="related" class="gx-h2s">${esc(t('common.relatedGuides'))}</h2>
        <ul class="gx-envs gx-envs-s">${related}</ul>
      </div>
    </section>
  </article>
</main>`;
  return shell({ lang, t, slug: g.slug, base, guides, body, h });
}

// ------------------------------------------------------------ 404 and redirects
function notFoundPage(t) {
  // GitHub Pages serves this one file for every missing path, so it carries
  // all four languages and shows the one that matches the path, the saved
  // choice or the browser. Without scripts the English block stays visible.
  const base = '/graphemely/';
  const title = t('notFound.title');
  const h = head({ lang: 'en', t, slug: '404.html', title, description: t('notFound.description'), jsonld: { '@context': 'https://schema.org', '@type': 'WebPage', name: title }, type: 'website', base, alt: false }).replace(
    '<meta name="author"',
    '<meta name="robots" content="noindex">\n<meta name="author"',
  );
  const names = LANGS.map((l) => [l, strings(l)('lang.name'), strings(l)('lang.html')]);
  const blocks = LANGS.map((l) => {
    const u = strings(l);
    const chips = names.map(([k, name, tag]) => '<a class="gx-chip" href="' + base + dirOf(k) + '" hreflang="' + tag + '" lang="' + tag + '" data-lang="' + k + '"' + (k === l ? ' aria-current="true"' : '') + '>' + esc(name) + '</a>').join('');
    return '<section class="gx-lost-lang" data-lang="' + l + '" lang="' + u('lang.html') + '" data-title="' + esc(u('notFound.title')) + '"' + (l === 'en' ? '' : ' hidden') + '>' +
      '<p class="gx-label gx-sewn">404</p>' +
      '<h1>' + esc(u('notFound.h1')) + '</h1>' +
      '<p class="gx-lead">' + esc(u('notFound.text')) + '</p>' +
      '<div class="gx-actions"><a class="gx-btn gx-btn-main" href="' + base + dirOf(l) + '">' + esc(u('notFound.home')) + icon('arrow', 'gx-ic gx-ic-s') + '</a></div>' +
      '<div class="gx-chips" role="group" aria-label="' + esc(u('lang.menu')) + '">' + chips + '</div>' +
      '<div class="gx-lost-art">' + atelier({ label: u('closing.label'), hand: u('closing.hand') }, { base }) + '</div>' +
      '</section>';
  }).join('');
  const pick = "(function(){var d=document,L=['en','pt','es','ja'],p=location.pathname.split('/'),c=p[1]==='graphemely'?p[2]:'';if(L.indexOf(c)<0)c='';try{c=c||localStorage.getItem('graphemely:lang')}catch(e){}c=c||((navigator.language||'en').slice(0,2));if(L.indexOf(c)<0)c='en';var s=d.querySelectorAll('.gx-lost-lang');for(var i=0;i<s.length;i++){var on=s[i].getAttribute('data-lang')===c;s[i].hidden=!on;if(on){d.documentElement.lang=s[i].lang;d.title=s[i].getAttribute('data-title')}}})();";
  const top = '<header class="gx-top"><div class="gx-top-in"><a class="gx-brand" href="' + base + '"><span class="gem-art gx-brand-gem" aria-hidden="true"></span><span class="gx-word">graphe<b>mely</b></span></a></div></header>\n';
  const body = top + '<main id="main" class="gx-lost"><div class="gx-wrap gx-lost-grid">' + blocks + '</div></main>\n<script>' + pick + '</script>';
  return h + '\n<body class="gx-body">\n' + sprite() + '\n' + body + '\n</body>\n</html>\n';
}

function redirectPage(t, target) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t('redirect.title'))}</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${SITE}${target === './#fn-reverse' || target === './#fn-slice' ? `${target.slice(2)}` : ''}">
<meta http-equiv="refresh" content="0; url=${target}">
<script>location.replace(${JSON.stringify(target)})</script>
</head>
<body>
<p>${esc(t('redirect.text'))} <a href="${target}">${esc(t('redirect.link'))}</a>.</p>
</body>
</html>
`;
}

function sitemap(guideSlugs) {
  const slugs = ['index.html', ...guideSlugs];
  const alt = (slug) =>
    LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l === 'pt' ? 'pt-BR' : l}" href="${urlOf(l, slug)}"/>`).join('\n') + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${urlOf('en', slug)}"/>`;
  const urls = [];
  for (const slug of slugs) {
    for (const l of LANGS) {
      urls.push(`  <url>
    <loc>${urlOf(l, slug)}</loc>
    <lastmod>${UPDATED}</lastmod>
    <changefreq>${slug === 'index.html' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${slug === 'index.html' ? (l === 'en' ? '1.0' : '0.9') : '0.7'}</priority>
${alt(slug)}
  </url>`);
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}

// ------------------------------------------------------------ asset version
// Pages ask for site.js, style.css and the rest with ?v=<hash of their
// sources>, so a browser never mixes a cached old script with a new page.
const ASSET_SOURCES = ['site/client/site.js', 'site/client/style.css', 'docs/graphemely.js', 'docs/lint.js', 'docs/seasons.js', 'docs/seasons.css', 'docs/fonts/fonts.css'];
export function assetVersion() {
  const h = createHash('sha256');
  for (const rel of ASSET_SOURCES) {
    const file = join(root, rel);
    if (existsSync(file)) h.update(readFileSync(file));
  }
  return h.digest('hex').slice(0, 10);
}

// ------------------------------------------------------------ build
export async function buildSite() {
  const docs = join(root, 'docs');
  const written = [];
  const put = (rel, text) => {
    const file = join(docs, rel);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, rel.endsWith('.html') ? hardHyphens(text) : text);
    written.push(rel);
  };
  let guideSlugs = [];
  for (const lang of LANGS) {
    const t = strings(lang);
    const guides = await guidesFor(lang);
    guideSlugs = guides.map((g) => g.slug);
    codeId = 0;
    put(`${dirOf(lang)}index.html`, await homePage(lang, t, guides));
    for (const [i, g] of guides.entries()) {
      codeId = (i + 1) * 100;
      put(`${dirOf(lang)}${g.slug}`, await guidePage(lang, t, guides, g, i));
    }
  }
  const en = strings('en');
  codeId = 900;
  put('404.html', notFoundPage(en));
  put('reverse-string-unicode.html', redirectPage(en, './#fn-reverse'));
  put('substring-without-breaking-emoji.html', redirectPage(en, './#fn-slice'));
  put('sitemap.xml', sitemap(guideSlugs));
  put('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
  return written;
}

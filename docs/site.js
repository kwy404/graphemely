// graphemely docs site behaviour, written with Voodoo.js
// (https://kwy404.github.io/Voodoo.js/). Hand written, not generated.
//
// Voodoo.js loads from the CDN with `data-manual`, so this module can register
// its components first and then start the page. The components are
//   gx-table   the cutting table at the top of the home page (paste and see)
//   gx-lab     the Text Lab: patches, counts and native against graphemely
//   gx-lint    the live ESLint demo (the plugin's own rules, in the browser)
//   gx-tabs, gx-faq, gx-menu   tabs, accordion and the language menu
// Page wiring (copy buttons, command palette, special dates) comes after.
// Every visible string comes from the JSON block #gx-i18n the build writes in
// the page language, so nothing here is English only.
import * as lib from './graphemely.js?v=28552f256f';

const T = (() => {
  try {
    return JSON.parse(document.getElementById('gx-i18n').textContent);
  } catch {
    return null;
  }
})();
const V = window.V;

/* Shared helpers ---------------------------------------------------------- */

const cp = (...points) => String.fromCodePoint(...points);
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (s, vars) => String(s).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? String(vars[k]) : m));
const { graphemes, isWellFormed, slice, truncate, truncateBytes, reverse, at } = lib;
const encoder = new TextEncoder();
const bytesOf = (text) => encoder.encode(text).length;

/** Visible form of a piece of text: spaces, marks and invisible characters get a placeholder. */
function glyphOf(text) {
  if (text === ' ') return '\u{2423}';
  if (text === '\n' || text === '\r\n') return '\u{21B5}';
  if (!isWellFormed(text)) return '\u{FFFD}';
  if (/^\p{M}/u.test(text)) return '\u{25CC}' + text;
  if (/^[\p{Cf}\p{Cc}]+$/u.test(text)) return '\u{25CC}';
  return text;
}

/** Shows each lone surrogate as the replacement character a browser draws for it. */
function visible(text) {
  if (isWellFormed(text)) return text;
  return text.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '\u{FFFD}');
}

/** True when `value` is made of whole graphemes of `str`, starting at the beginning. */
function cleanPrefix(str, value) {
  if (!isWellFormed(value)) return false;
  let joined = '';
  for (const g of graphemes(str)) {
    if (joined === value) return true;
    joined += g;
  }
  return joined === value;
}

// Written as escapes, so no source file of the site contains a literal emoji.
const FAMILY = `Hi ${cp(0x1f468, 0x200d, 0x1f469, 0x200d, 0x1f467)}!`;
const SEASON_SAMPLES = {
  newyear: `Cheers ${cp(0x1f942)}${cp(0x1f386)}${cp(0x2728)}`,
  carnival: `Samba ${cp(0x1f483, 0x1f3fd)}${cp(0x1f941)}${cp(0x1f3ad)}`,
  easter: `Egg hunt ${cp(0x1f430)}${cp(0x1f95a)}${cp(0x1f423)}`,
  valentine: `Yours ${cp(0x1f469, 0x200d, 0x2764, 0xfe0f, 0x200d, 0x1f468)}${cp(0x1f48c)}`,
  junina: `Arrai\u{E1} ${cp(0x1f33d)}${cp(0x1f525)}${cp(0x1f3b6)}`,
  halloween: `Boo ${cp(0x1f383)}${cp(0x1f47b)}${cp(0x1f9d9, 0x1f3fd, 0x200d, 0x2640, 0xfe0f)}`,
  christmas: `Ho ho ${cp(0x1f385, 0x1f3fd)}${cp(0x1f384)}${cp(0x2603, 0xfe0f)}`,
};

/* The cutting table: paste and see ----------------------------------------- */

const MAX_TILES = 36;

function makePeek() {
  let memoKey = null;
  let memo = null;
  let lastKeys = new Set();

  /** Everything the table shows for one text and one cut position (-1 picks one). */
  return function peek(text, cut) {
    const str = String(text ?? '');
    const want = Number(cut);
    const key = `${want}\u{0}${str}`;
    if (key === memoKey) return memo;

    const parts = graphemes(str);
    const total = parts.length;
    const ends = new Set([0]);
    const starts = [];
    let offset = 0;
    for (const g of parts) {
      starts.push(offset);
      offset += g.length;
      ends.add(offset);
    }

    // Left alone, the cut goes to the first place where native slice breaks a character.
    let n = want >= 0 ? Math.min(want, total) : -1;
    if (n < 0) {
      for (let k = 1; k <= total && n < 0; k++) if (!ends.has(k)) n = k;
      if (n < 0) n = Math.min(total, 5);
    }

    // Only patches that were not on screen before animate in, staggered from the first new one.
    const keys = new Set();
    let firstNew = -1;
    const tiles = parts.slice(0, MAX_TILES).map((g, i) => {
      const k = `${i}:${g}`;
      keys.add(k);
      if (firstNew < 0 && !lastKeys.has(k)) firstNew = i;
      const points = Array.from(g).length;
      return {
        key: k,
        d: firstNew < 0 ? 0 : Math.min(i - firstNew, 14),
        glyph: glyphOf(g),
        n: points > 1 ? String(points) : '',
        kept: i < n,
        edge: i === n - 1 && n < total,
        torn: starts[i] < n && n < starts[i] + g.length,
      };
    });
    lastKeys = keys;

    const units = str.length;
    let verdict;
    if (!total) verdict = T.table.empty;
    else if (units === total) verdict = T.table.agree;
    else verdict = fmt(T.table.off, { units, total, diff: units - total });

    memoKey = key;
    memo = {
      total,
      units,
      tiles,
      rest: Math.max(0, total - MAX_TILES),
      n,
      max: total,
      ticks: total <= MAX_TILES ? Array.from({ length: Math.max(0, total - 1) }, (_, i) => i + 1) : [],
      verdict,
      native: visible(str.slice(0, n)),
      nativeOk: ends.has(n),
      mine: slice(str, 0, n),
    };
    return memo;
  };
}

function defineTable() {
  const peek = makePeek();
  V.component('gx-table', {
    state() {
      return { text: '', cut: -1, touched: false, T };
    },
    methods: {
      samples() {
        const season = document.documentElement.getAttribute('data-season');
        const base = [
          { id: 'family', label: T.table.family, value: FAMILY },
          { id: 'flags', label: T.table.flags, value: `Ol\u{E1} ${cp(0x1f1e7, 0x1f1f7)}${cp(0x1f1f5, 0x1f1f9)}` },
          { id: 'accents', label: T.table.accents, value: 'Cafe\u{301} cre\u{300}me' },
          { id: 'skin', label: T.table.skin, value: `Nice ${cp(0x1f44d, 0x1f3fd)}${cp(0x1f44b, 0x1f3ff)}` },
        ];
        if (season && SEASON_SAMPLES[season]) return [{ id: season, label: T.season.samples[season], value: SEASON_SAMPLES[season] }, ...base.slice(0, 3)];
        return base;
      },
      view() {
        return peek(this.text, this.cut);
      },
      more(n) {
        return fmt(T.table.more, { n });
      },
      pick(p) {
        this.text = p.value;
        this.cut = -1;
        this.touched = true;
      },
      typed() {
        this.cut = -1;
        this.touched = true;
      },
      step(d) {
        const v = this.view();
        this.cut = Math.max(0, Math.min(v.max, v.n + d));
        this.touched = true;
      },
      slide(e) {
        const v = this.view();
        const map = { ArrowLeft: v.n - 1, ArrowDown: v.n - 1, ArrowRight: v.n + 1, ArrowUp: v.n + 1, Home: 0, End: v.max, PageDown: v.n - 5, PageUp: v.n + 5 };
        if (!(e.key in map)) return;
        e.preventDefault();
        this.cut = Math.max(0, Math.min(v.max, map[e.key]));
        this.touched = true;
      },
      grab(e) {
        const el = e.currentTarget;
        const v = this.view();
        const move = (ev) => {
          const r = el.getBoundingClientRect();
          const f = (ev.clientX - r.left) / Math.max(1, r.width);
          this.cut = Math.max(0, Math.min(v.max, Math.round(f * v.max)));
          this.touched = true;
        };
        const up = () => {
          el.removeEventListener('pointermove', move);
          el.removeEventListener('pointerup', up);
          el.removeEventListener('pointercancel', up);
        };
        move(e);
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          /* synthetic events have no active pointer */
        }
        el.focus();
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
      },
    },
    mounted() {
      // Types the first example in, one character at a time, until the visitor takes over.
      const sample = this.samples()[0].value;
      if (reducedMotion()) {
        this.text = sample;
        return;
      }
      const parts = graphemes(sample);
      let shown = 0;
      const step = () => {
        if (this.touched) return;
        shown += 1;
        this.text = parts.slice(0, shown).join('');
        if (shown < parts.length) setTimeout(step, parts[shown - 1] === ' ' ? 130 : 80);
      };
      setTimeout(step, 450);
    },
  });
}

/* The Text Lab -------------------------------------------------------------- */

const PRESETS = [
  { id: 'family', key: 'pFamily', value: FAMILY },
  { id: 'flags', key: 'pFlags', value: `Flags ${cp(0x1f1e7, 0x1f1f7)}${cp(0x1f1fa, 0x1f1f8)}${cp(0x1f3f4, 0xe0067, 0xe0062, 0xe0065, 0xe006e, 0xe0067, 0xe007f)}` },
  { id: 'skin', key: 'pSkin', value: `Nice ${cp(0x1f44d, 0x1f3fd)} work ${cp(0x1f469, 0x1f3fd, 0x200d, 0x1f4bb)}` },
  { id: 'accents', key: 'pAccents', value: 'cafe\u{301} vs caf\u{e9}' },
  { id: 'scripts', key: 'pScripts', value: `${cp(0xd55c, 0xae00)} ${cp(0x1100, 0x1161, 0x11a8)} ${cp(0xe19, 0xe49, 0xe33)} ${cp(0x915, 0x93f, 0x924, 0x93e, 0x92c)}` },
  { id: 'keycaps', key: 'pKeycaps', value: `PIN ${cp(0x31, 0xfe0f, 0x20e3)}${cp(0x32, 0xfe0f, 0x20e3)}${cp(0x33, 0xfe0f, 0x20e3)}` },
  { id: 'hearts', key: 'pHearts', value: `I ${cp(0x2764, 0xfe0f)} JS ${cp(0x2764, 0xfe0f, 0x200d, 0x1f525)}` },
  { id: 'plain', key: 'pPlain', value: 'Hello world' },
];

const hex = (point) => 'U+' + point.toString(16).toUpperCase().padStart(4, '0');

/** A short tag key for the code points that build sequences. */
function roleOf(ch) {
  const p = ch.codePointAt(0);
  if (!isWellFormed(ch)) return 'lone';
  if (p === 0x200d) return 'joiner';
  if (p === 0xfe0f || p === 0xfe0e) return 'variation';
  if (p >= 0x1f3fb && p <= 0x1f3ff) return 'skin';
  if (p >= 0x1f1e6 && p <= 0x1f1ff) return 'regional';
  if (p >= 0xe0020 && p <= 0xe007f) return 'tag';
  if (p === 0x20e3) return 'keycap';
  if (/\p{M}/u.test(ch)) return 'mark';
  if (p >= 0x1100 && p <= 0x11ff) return 'jamo';
  return '';
}

function makeLab() {
  const V_ = T.lab.v;
  const ok = (label) => ({ cls: 'ok', label });
  const bad = (label) => ({ cls: 'bad', label });
  const warn = (label) => ({ cls: 'warn', label });
  const show = (text) => (text === undefined ? T.lab.undefined : text);
  let memoKey = null;
  let memo = null;

  return function lab(text, max, budget) {
    const str = String(text ?? '');
    const n = Math.max(0, Math.floor(Number(max) || 0));
    const b = Math.max(0, Math.floor(Number(budget) || 0));
    const key = `${n}\u{0}${b}\u{0}${str}`;
    if (key === memoKey) return memo;

    const parts = graphemes(str);
    const total = parts.length;
    const cutting = total > n;
    const keep = cutting ? Math.max(0, n - 1) : total;
    const nativeCut = str.length > n ? Math.max(0, n - 1) : str.length;

    let offset = 0;
    const tiles = parts.slice(0, 120).map((g, i) => {
      const start = offset;
      offset += g.length;
      return {
        key: `${i}:${g}`,
        n: String(i + 1).padStart(2, '0'),
        glyph: glyphOf(g),
        points: Array.from(g, (ch) => ({ hex: hex(ch.codePointAt(0)), role: roleOf(ch) })),
        meta: fmt(T.lab.meta, { units: g.length, bytes: bytesOf(g) }),
        kept: i < keep,
        torn: str.length > n && start < nativeCut && nativeCut < offset,
      };
    });

    const nSlice = str.slice(0, n);
    const nTrunc = str.length > n ? str.slice(0, Math.max(0, n - 1)) + '\u{2026}' : str;
    const nReverse = str.split('').reverse().join('');
    const gReverse = reverse(str);
    const pieces = str.split('').length;

    let truncVerdict = ok(V_.fits);
    if (str.length > n) {
      if (!cleanPrefix(str, str.slice(0, Math.max(0, n - 1)))) truncVerdict = bad(V_.cuts);
      else if (total <= n) truncVerdict = warn(V_.overcut);
      else truncVerdict = ok(V_.whole);
    }

    // Native byte cut: encode, keep b bytes, decode. A cut inside a character leaves U+FFFD.
    const nBytes = new TextDecoder().decode(encoder.encode(str).slice(0, b));
    let bytesVerdict;
    if (bytesOf(str) <= b) bytesVerdict = ok(V_.fits);
    else if (nBytes.includes('\u{FFFD}') && !str.includes('\u{FFFD}')) bytesVerdict = bad(V_.badBytes);
    else if (!cleanPrefix(str, nBytes)) bytesVerdict = bad(V_.cuts);
    else bytesVerdict = ok(V_.whole);

    const rows = [
      { id: 'length', native: 'str.length', nativeOut: String(str.length), verdict: str.length === total ? ok(V_.matches) : bad(V_.units), mine: 'length(str)', mineOut: String(total) },
      { id: 'slice', native: `str.slice(0, ${n})`, nativeOut: nSlice, verdict: cleanPrefix(str, nSlice) ? ok(V_.whole) : bad(V_.cuts), mine: `slice(str, 0, ${n})`, mineOut: slice(str, 0, n) },
      { id: 'truncate', native: `str.slice(0, ${Math.max(0, n - 1)}) + '\u{2026}'`, nativeOut: nTrunc, verdict: truncVerdict, mine: `truncate(str, ${n})`, mineOut: truncate(str, n) },
      { id: 'bytes', native: `decode(encode(str).slice(0, ${b}))`, nativeOut: nBytes, verdict: bytesVerdict, mine: `truncateBytes(str, ${b})`, mineOut: truncateBytes(str, b) },
      { id: 'reverse', native: "str.split('').reverse().join('')", nativeOut: nReverse, verdict: nReverse === gReverse ? ok(V_.matches) : bad(V_.scrambled), mine: 'reverse(str)', mineOut: gReverse },
      { id: 'last', native: 'str.at(-1)', nativeOut: show(str.at(-1)), verdict: str.at(-1) === at(str, -1) ? ok(V_.matches) : bad(V_.half), mine: 'at(str, -1)', mineOut: show(at(str, -1)) },
      { id: 'split', native: "str.split('')", nativeOut: fmt(T.lab.items, { n: pieces }), verdict: pieces === total ? ok(V_.matches) : bad(fmt(V_.pieces, { units: pieces, total })), mine: 'graphemes(str)', mineOut: fmt(T.lab.items, { n: total }) },
    ].map((r) => ({ ...r, op: T.lab.ops[r.id], note: T.lab.notes[r.id] }));

    memoKey = key;
    memo = { units: str.length, points: Array.from(str).length, total, bytesTotal: bytesOf(str), tiles, rows };
    return memo;
  };
}

function defineLab() {
  const lab = makeLab();
  V.component('gx-lab', {
    state() {
      return { text: FAMILY, max: 5, bytes: 10, presets: PRESETS, T };
    },
    methods: {
      view() {
        return lab(this.text, this.max, this.bytes);
      },
      bump(which, d) {
        this[which] = Math.max(0, Math.min(999, (Number(this[which]) || 0) + d));
      },
      setNum(which, e) {
        const v = String(e.target.value).replace(/\D/g, '').slice(0, 3);
        e.target.value = v;
        this[which] = v === '' ? 0 : Number(v);
      },
    },
  });
}

/* The ESLint demo ----------------------------------------------------------- */

const LINT_SAMPLE = [
  "import { truncate } from '@kwy404/graphemely';",
  '',
  'export function preview(post) {',
  "  const letters = post.title.split('');",
  "  const backwards = [...post.title].reverse().join('');",
  "  return post.body.slice(0, 80) + '...';",
  '}',
].join('\n');

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function defineLint(linter) {
  let memoCode = null;
  let memo = null;

  /** Problems plus the code split into lines and marked runs, for the overlay. */
  function check(code) {
    const text = String(code ?? '');
    if (text === memoCode) return memo;
    const result = linter.lint(text);
    const problems = result.problems.map((p) => {
      let message = p.message;
      if (p.rule && p.messageId && T.linter.messages[p.messageId]) message = fmt(T.linter.messages[p.messageId], p.data || {});
      else if (!p.rule) message = fmt(T.linter.parseError, { detail: p.message.replace(/^Parsing error:\s*/, '') });
      return { ...p, html: escapeHtml(message).replace(/`([^`]+)`/g, '<code>$1</code>') };
    });
    const marked = new Uint8Array(text.length + 1);
    for (const p of problems) {
      const end = Math.min(Math.max(p.end, p.start + 1), text.length);
      for (let i = p.start; i < end; i++) marked[i] = p.rule ? 1 : 2;
    }
    const lines = [];
    let offset = 0;
    for (const line of text.split('\n')) {
      const parts = [];
      let run = '';
      let kind = marked[offset] || 0;
      for (let i = 0; i < line.length; i++) {
        const k = marked[offset + i] || 0;
        if (k !== kind && run) {
          parts.push({ t: run, k: kind });
          run = '';
        }
        kind = k;
        run += line[i];
      }
      parts.push(run ? { t: run, k: kind } : { t: ' ', k: 0 });
      lines.push({ n: lines.length + 1, parts });
      offset += line.length + 1;
    }
    memoCode = text;
    memo = { problems, lines, count: problems.length };
    return memo;
  }

  V.component('gx-lint', {
    state() {
      return { code: LINT_SAMPLE, T };
    },
    methods: {
      view() {
        return check(this.code);
      },
      countText() {
        const c = this.view().count;
        return c === 0 ? '0' : c === 1 ? T.linter.count1 : fmt(T.linter.count, { n: c });
      },
      where(p) {
        return fmt(T.linter.line, { line: p.line, col: p.column });
      },
      sync(e) {
        const area = e.target;
        const layer = area.previousElementSibling;
        if (layer) {
          layer.scrollTop = area.scrollTop;
          layer.scrollLeft = area.scrollLeft;
        }
      },
    },
  });
}

/* Tabs, accordion and the language menu ------------------------------------ */

function defineSmall() {
  V.component('gx-tabs', {
    state() {
      return { tab: 0 };
    },
    methods: {
      keys(e) {
        const tabs = [].slice.call(e.currentTarget.querySelectorAll('[role=tab]'));
        const cur = this.tab;
        let next = cur;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (cur + 1) % tabs.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (cur - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        else return;
        e.preventDefault();
        this.tab = next;
        tabs[next].focus();
      },
    },
  });

  V.component('gx-faq', {
    state() {
      return { open: 0 };
    },
    methods: {
      toggle(i) {
        this.open = this.open === i ? -1 : i;
      },
    },
  });

  V.component('gx-menu', {
    state() {
      return { open: false };
    },
    mounted() {
      const el = this.$el;
      document.addEventListener('click', (e) => {
        if (this.open && el && !el.contains(e.target)) this.open = false;
      });
      el.addEventListener('focusout', (e) => {
        if (this.open && e.relatedTarget && !el.contains(e.relatedTarget)) this.open = false;
      });
      // Remember a language picked by hand, so the home page stops guessing.
      el.addEventListener('click', (e) => {
        const a = e.target instanceof Element ? e.target.closest('a[data-lang]') : null;
        if (!a) return;
        try {
          localStorage.setItem('graphemely:lang', a.getAttribute('data-lang'));
        } catch {
          /* storage blocked */
        }
      });
    },
    methods: {
      items() {
        return [].slice.call(this.$el.querySelectorAll('[role=menuitem]'));
      },
      focusItem(i) {
        this.$nextTick().then(() => {
          const list = this.items();
          if (!list.length) return;
          if (i < 0) i = list.findIndex((a) => a.getAttribute('aria-current'));
          list[Math.max(0, Math.min(list.length - 1, i))].focus();
        });
      },
      toggle() {
        this.open = !this.open;
      },
      btnKeys(e) {
        if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.open = true;
          this.focusItem(e.key === 'ArrowDown' ? 0 : -1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.open = true;
          this.focusItem(99);
        } else if (e.key === 'Escape') {
          this.open = false;
        }
      },
      listKeys(e) {
        const list = this.items();
        const cur = list.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          list[(cur + 1) % list.length].focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          list[(cur - 1 + list.length) % list.length].focus();
        } else if (e.key === 'Home') {
          e.preventDefault();
          list[0].focus();
        } else if (e.key === 'End') {
          e.preventDefault();
          list[list.length - 1].focus();
        } else if (e.key === 'Escape' || e.key === 'Tab') {
          this.open = false;
          if (e.key === 'Escape') {
            e.preventDefault();
            const b = this.$el.querySelector('.gx-lang-btn');
            if (b) b.focus();
          }
        }
      },
    },
  });
}

/* Page wiring -------------------------------------------------------------- */

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.append(area);
    area.select();
    let done = false;
    try {
      done = document.execCommand('copy');
    } catch {
      /* no clipboard at all */
    }
    area.remove();
    return done;
  }
}

function wirePage() {
  document.addEventListener('click', async (e) => {
    const t = e.target instanceof Element ? e.target : e.target.parentElement;
    if (!t) return;
    const copy = t.closest('.gx-copy[data-copy]');
    if (copy) {
      const target = document.querySelector(copy.getAttribute('data-copy'));
      if (target && (await copyText(target.textContent.replace(/\n$/, '')))) {
        copy.textContent = copy.getAttribute('data-done');
        copy.classList.add('is-done');
        clearTimeout(copy._gx);
        copy._gx = setTimeout(() => {
          copy.textContent = copy.getAttribute('data-label');
          copy.classList.remove('is-done');
        }, 1600);
      }
      return;
    }
    if (t.closest('[data-open-palette]')) {
      e.preventDefault();
      const d = document.getElementById('palette');
      if (!d) return;
      const cmd = d.querySelector('.command-palette');
      if (cmd && cmd.monsoon && cmd.monsoon.command) cmd.monsoon.command.open();
      else if (!d.open) d.showModal();
      return;
    }
    const item = t.closest('#palette .command-palette-item');
    if (item && item.dataset.action === 'theme') {
      const b = document.querySelector('.gx-theme');
      if (b) b.click();
      else if (V && V.theme) V.theme.toggle();
    }
  });
}

/* Special dates ------------------------------------------------------------ */
// seasons.js (loaded in the head) picks the season and sets data-season on
// <html>; the costume, the garland and the colors follow in CSS. Here: the chip
// with the off switch and the falling particles.

const isDark = () => {
  const theme = document.documentElement.getAttribute('data-theme');
  return theme === 'dark' || (theme !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
};

const FX = {
  newyear: { mode: 'burst', colors: ['#FBBF24', '#22D3EE', '#F472B6', '#A78BFA'] },
  carnival: { mode: 'fall', shape: 'rect', colors: ['#F43F5E', '#22D3EE', '#FBBF24', '#8B5CF6', '#10B981'] },
  easter: { mode: 'fall', shape: 'petal', colors: ['#F9A8D4', '#FDE68A', '#A5B4FC', '#86EFAC'] },
  valentine: { mode: 'fall', shape: 'heart', colors: ['#F43F5E', '#FB7185', '#FDA4AF'] },
  junina: { mode: 'rise', colors: ['#F97316', '#FBBF24', '#FDE047'] },
  halloween: { mode: 'fall', shape: 'leaf', colors: ['#E8772E', '#C2410C', '#D9A02B'], bats: true },
  christmas: { mode: 'fall', shape: 'dot', colors: ['#9DB8E0', '#B9CBE8'], dark: ['#E2E8F0', '#CBD5E1'] },
};

/** One light canvas behind the hero. Paused while hidden, never built for reduced motion. */
function seasonFx(id) {
  const cover = document.querySelector('.gx-hero');
  const spec = FX[id];
  if (!cover || !spec || reducedMotion()) return null;
  const canvas = document.createElement('canvas');
  canvas.className = 'season-fx';
  canvas.setAttribute('aria-hidden', 'true');
  cover.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  let w = 0;
  let h = 0;
  let parts = [];
  let bats = [];
  let raf = 0;
  let last = 0;
  let nextBurst = 0;
  let wanted = false;
  let onScreen = true;

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = cover.clientWidth;
    h = cover.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const palette = () => (isDark() && spec.dark ? spec.dark : spec.colors);

  function make(initial) {
    const color = pick(palette());
    if (spec.mode === 'rise') return { x: rand(0, w), y: initial ? rand(0, h) : h + 6, vx: rand(-6, 6), vy: rand(-46, -22), r: rand(1.2, 2.6), life: 0, max: rand(3, 6), color };
    const size = spec.shape === 'dot' ? rand(1.6, 3.4) : rand(4, 8);
    return { x: rand(0, w), y: initial ? rand(-h, h) : rand(-40, -10), vy: rand(14, 34), r: size, sway: rand(10, 28), phase: rand(0, 6.3), spin: rand(-1.6, 1.6), a: rand(0, 6.3), color };
  }

  function populate() {
    const count = Math.round(Math.min(42, Math.max(14, (w * h) / 32000)));
    parts = spec.mode === 'burst' ? [] : Array.from({ length: count }, () => make(true));
    bats = spec.bats ? [0, 1].map((i) => ({ x: rand(-80, w * 0.3), y: rand(70, 150), v: rand(28, 46), s: 0.55 + i * 0.2, t: rand(0, 6) })) : [];
  }

  function burst() {
    const x = rand(w * 0.1, w * 0.9);
    const y = rand(h * 0.08, h * 0.45);
    const color = pick(spec.colors);
    for (let i = 0; i < 26; i++) {
      const angle = (i / 26) * Math.PI * 2;
      const speed = rand(50, 95);
      parts.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r: rand(1.2, 2.2), life: 0, max: rand(1.1, 1.6), color });
    }
  }

  function draw(p) {
    ctx.fillStyle = p.color;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.a || 0);
    switch (spec.shape) {
      case 'rect':
        ctx.fillRect(-p.r * 0.6, -p.r * 0.3, p.r * 1.2, p.r * 0.6);
        break;
      case 'leaf':
      case 'petal':
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * (spec.shape === 'leaf' ? 0.45 : 0.6), 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'heart': {
        const s = p.r / 10;
        ctx.scale(s, s);
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.bezierCurveTo(-11, -1, -8, -10, 0, -5);
        ctx.bezierCurveTo(8, -10, 11, -1, 0, 6);
        ctx.fill();
        break;
      }
      default:
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
  }

  function drawBat(b) {
    const flap = Math.sin(b.t * 9) * 5;
    ctx.save();
    ctx.translate(b.x, b.y + Math.sin(b.t * 2) * 8);
    ctx.scale(b.s, b.s);
    ctx.fillStyle = isDark() ? '#A79BF2' : '#3A2E5C';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-12, -10 - flap, -26, -6 - flap);
    ctx.quadraticCurveTo(-18, 0, -14, 8);
    ctx.quadraticCurveTo(-6, 4, 0, 8);
    ctx.quadraticCurveTo(6, 4, 14, 8);
    ctx.quadraticCurveTo(18, 0, 26, -6 - flap);
    ctx.quadraticCurveTo(12, -10 - flap, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = 0.72;
    if (spec.mode === 'burst') {
      if (now > nextBurst) {
        burst();
        nextBurst = now + rand(1100, 2200);
      }
      parts = parts.filter((p) => (p.life += dt) < p.max);
      for (const p of parts) {
        p.vy += 40 * dt;
        p.vx *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = 0.8 * (1 - p.life / p.max);
        draw(p);
      }
    } else {
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (spec.mode === 'rise') {
          p.life += dt;
          p.x += (p.vx + Math.sin(p.life * 3) * 6) * dt;
          p.y += p.vy * dt;
          ctx.globalAlpha = 0.8 * Math.max(0, 1 - p.life / p.max);
          if (p.life > p.max || p.y < -10) parts[i] = make(false);
        } else {
          p.phase += dt;
          p.a += p.spin * dt;
          p.x += Math.cos(p.phase) * p.sway * dt;
          p.y += p.vy * dt;
          if (p.y > h + 12) parts[i] = make(false);
        }
        draw(p);
      }
      ctx.globalAlpha = 0.85;
      for (const b of bats) {
        b.t += dt;
        b.x += b.v * dt;
        if (b.x > w + 60) {
          b.x = -60;
          b.y = rand(70, 150);
        }
        drawBat(b);
      }
    }
    raf = requestAnimationFrame(frame);
  }

  function run() {
    const go = wanted && onScreen && !document.hidden;
    if (go && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else if (!go && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    if (!wanted) ctx.clearRect(0, 0, w, h);
  }

  resize();
  populate();
  new ResizeObserver(() => {
    resize();
    populate();
  }).observe(cover);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    run();
  }).observe(cover);
  document.addEventListener('visibilitychange', run);
  return {
    start() {
      wanted = true;
      run();
    },
    stop() {
      wanted = false;
      run();
    },
  };
}

/** The chip in the header and the particles. */
function seasonUi() {
  const api = window.GraphemelySeasons;
  const state = api && api.state;
  if (!state || !state.id) return;
  const brazil = /^pt-br$/i.test(document.documentElement.lang || '');
  const names = T.season.names;
  const name = state.id === 'junina' && brazil ? names.junina_br : names[state.id];
  const fx = seasonFx(state.id);
  const chip = document.querySelector('.gx-season');
  const sync = () => {
    if (chip) {
      chip.setAttribute('aria-pressed', String(state.on));
      chip.title = fmt(state.on ? T.season.turnOff : T.season.turnOn, { name });
    }
    if (fx) {
      if (state.on) fx.start();
      else fx.stop();
    }
  };
  if (chip) {
    chip.querySelector('.gx-season-name').textContent = fmt(T.season.chip, { name });
    chip.hidden = false;
    chip.addEventListener('click', () => {
      api.set(!state.on);
      sync();
    });
  }
  sync();
}

/* Start -------------------------------------------------------------------- */

wirePage();
seasonUi();

if (V && T) {
  defineSmall();
  if (document.querySelector('[v-component="gx-table"]')) defineTable();
  if (document.querySelector('[v-component="gx-lab"]')) defineLab();
  if (document.querySelector('[v-component="gx-lint"]')) {
    // lint.js bundles acorn and the real ESLint rules (run `npm run docs:build`).
    const linter = await import('./lint.js?v=28552f256f');
    defineLint(linter);
  }
  V.start();
}

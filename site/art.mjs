// The art of the atelier site: the glyphfox icon sprite and the hand drawn
// illustrations (patches stitched from clusters, shears, spools, a dress form,
// the guide figures, the 404 scene). Everything is plain SVG that takes its
// colors from the --gx-* custom properties in docs/style.css, so the same
// markup follows the light and the dark theme. Used by site/build.mjs.
// Pictograms (a face, a family, a flag) are drawn as shapes, so no source file
// contains an emoji.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const GLYPHFOX = JSON.parse(readFileSync(require.resolve('glyphfox/icons.json'), 'utf8'));

// Icon names on the page mapped to glyphfox icons.
const ICONS = {
  search: 'search',
  sun: 'sun',
  moon: 'moon',
  system: 'monitor',
  copy: 'copy',
  check: 'check',
  close: 'x',
  arrow: 'arrow-right',
  github: 'brand-github',
  linkedin: 'brand-linkedin',
  menu: 'menu',
  globe: 'globe',
  down: 'chevron-down',
  scissors: 'scissors',
  tape: 'tape-measure',
  ruler: 'ruler',
  package: 'package',
  book: 'book-open',
  terminal: 'terminal',
  shield: 'shield-check',
  braces: 'braces',
  plus: 'plus',
  minus: 'minus',
  type: 'type',
  cat: 'cat',
  cursor: 'text-cursor',
  wrap: 'wrap-text',
  hash: 'hash',
  list: 'list-ordered',
  spark: 'sparkles',
  out: 'external-link',
  code: 'code',
  layers: 'layers',
  shirt: 'shirt',
  puzzle: 'puzzle',
  file: 'file-text',
  link: 'link',
  eye: 'eye',
  pin: 'pin',
};

/** One hidden sprite per page; icons are then <svg><use href="#i-name"/></svg>. */
export function sprite() {
  const symbols = Object.entries(ICONS).map(([id, name]) => {
    const data = GLYPHFOX[name];
    if (!data) throw new Error(`glyphfox has no icon "${name}"`);
    return `<symbol id="i-${id}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${data.body}</g></symbol>`;
  });
  return `<svg class="gx-sprite" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><defs>
${symbols.join('\n')}
</defs></svg>`;
}

/** An icon from the sprite. */
export function icon(name, cls = 'gx-ic') {
  if (!ICONS[name]) throw new Error(`unknown icon ${name}`);
  return `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;
}

// ------------------------------------------------------------ small pieces
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** A wooden spool of thread, centered on x, standing on y. */
export function spool(x, y, w = 34, h = 44, cls = 'a-thread-fill') {
  const fl = Math.round(h * 0.16);
  const core = w - 12;
  const lines = [];
  for (let i = 1; i < 5; i++) {
    const ly = y - h + fl + ((h - fl * 2) / 5) * i;
    lines.push(`<path d="M${x - core / 2} ${ly}h${core}" class="a-thread-line"/>`);
  }
  return `<g class="a-spool">
    <rect x="${x - core / 2}" y="${y - h + fl}" width="${core}" height="${h - fl * 2}" class="${cls}"/>
    ${lines.join('')}
    <rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${fl}" rx="2" class="a-wood"/>
    <rect x="${x - w / 2}" y="${y - fl}" width="${w}" height="${fl}" rx="2" class="a-wood"/>
  </g>`;
}

/** Scissors, open by `open` degrees, pivot at 0 0, blades pointing up. */
export function shears(open = 18, scale = 1) {
  const half = (sign) => `<g transform="rotate(${sign * open})">
      <path d="M0 0 L${sign * 3.4} -92 L${sign * -1} -118 L${sign * -5.5} -88 Z" class="a-blade"/>
      <path d="M0 0 L${sign * -8} 34" class="a-handle-bar"/>
      <ellipse cx="${sign * -16}" cy="52" rx="13" ry="19" transform="rotate(${sign * 14} ${sign * -16} 52)" class="a-ring"/>
    </g>`;
  return `<g class="a-shears" transform="scale(${scale})">${half(1)}${half(-1)}<circle r="4.2" class="a-pivot"/></g>`;
}

/** A stitched patch: a swatch with a dashed thread border, centered on x, top at y. */
export function patch(x, y, w, h, inner, { cls = '', tone = 'a-patch' } = {}) {
  return `<g class="a-patch-g ${cls}" transform="translate(${x} ${y})">
    <rect width="${w}" height="${h}" rx="5" class="${tone}"/>
    <rect x="5" y="5" width="${w - 10}" height="${h - 10}" rx="3" class="a-seam"/>
    ${inner}
  </g>`;
}

const FACE = (cx, cy, r) =>
  `<g class="a-pict"><circle cx="${cx}" cy="${cy}" r="${r}" class="a-face"/><circle cx="${cx - r * 0.34}" cy="${cy - r * 0.15}" r="${r * 0.09}" class="a-fill"/><circle cx="${cx + r * 0.34}" cy="${cy - r * 0.15}" r="${r * 0.09}" class="a-fill"/><path d="M${cx - r * 0.42} ${cy + r * 0.2}Q${cx} ${cy + r * 0.62} ${cx + r * 0.42} ${cy + r * 0.2}" class="a-ink"/></g>`;
const FAMILY = (cx, cy, s = 1) =>
  `<g class="a-pict" transform="translate(${cx} ${cy}) scale(${s})">
    <circle cx="-11" cy="-8" r="7" class="a-face"/><path d="M-21 14q0-14 10-14t10 14z" class="a-teal"/>
    <circle cx="11" cy="-8" r="7" class="a-face"/><path d="M1 14q0-14 10-14t10 14z" class="a-red"/>
    <circle cx="0" cy="2" r="5.5" class="a-face"/><path d="M-8 18q0-11 8-11t8 11z" class="a-tape-fill"/>
  </g>`;
const FLAG = (cx, cy, s = 1) =>
  `<g class="a-pict" transform="translate(${cx} ${cy}) scale(${s})"><path d="M-14 -16V18" class="a-ink"/><path d="M-14 -16h30v10h-30zM-14 -6h30v10h-30zM-14 4h30v10h-30z" class="a-flag"/><path d="M-14 -16h30v10h-30z" class="a-teal"/><path d="M-14 4h30v10h-30z" class="a-red"/></g>`;

// ------------------------------------------------------------ figures
const svg = (view, label, body, cls = 'gx-fig') =>
  `<svg class="${cls}" viewBox="${view}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

/** Anatomy of one grapheme (home, the problem): e and an accent stitched into one patch. */
export function anatomy(L) {
  return svg('0 0 560 330', L.label, `
  <path d="M30 262H530" class="a-guide"/>
  ${patch(40, 70, 130, 150, `<text x="65" y="112" class="a-big a-display" text-anchor="middle">e</text>`, {})}
  ${patch(206, 70, 130, 150, `<text x="65" y="76" class="a-big a-display" text-anchor="middle" font-size="96">&#x0301;</text><path d="M46 42l30 -26" class="a-ink a-w4"/>`, {})}
  <text x="105" y="258" class="a-code" text-anchor="middle">U+0065</text>
  <text x="271" y="258" class="a-code" text-anchor="middle">U+0301</text>
  <path d="M170 140C186 112 190 112 206 140M170 150C186 178 190 178 206 150" class="a-thread-path"/>
  <path d="M340 145h74" class="a-thread-path a-arrow"/>
  <path d="M410 134l12 11l-12 11" class="a-thread-path"/>
  ${patch(430, 56, 100, 178, `<text x="50" y="108" class="a-display" text-anchor="middle" font-size="112">&#xe9;</text>`, { tone: 'a-patch a-patch-hot' })}
  <text x="480" y="258" class="a-code" text-anchor="middle">${esc(L.one)}</text>
  <text x="105" y="298" class="a-label" text-anchor="middle">${esc(L.cpA)}</text>
  <text x="271" y="298" class="a-label" text-anchor="middle">${esc(L.cpB)}</text>
  <text x="480" y="298" class="a-label a-hot" text-anchor="middle">${esc(L.cluster)}</text>
  <path d="M96 64l-16 -20M96 64l16 -20" class="a-pin-line"/>
  <circle cx="105" cy="58" r="7" class="a-pin"/><circle cx="271" cy="58" r="7" class="a-pin"/><circle cx="480" cy="44" r="7" class="a-pin"/>`);
}

/** Guide figure 1: shears cut the thread between clusters. */
export function figTruncate(L) {
  const letters = [
    ['T', 18],
    ['a', 110],
  ];
  const p1 = patch(28, 70, 78, 92, `<text x="39" y="62" class="a-display" text-anchor="middle" font-size="54">T</text>`);
  const p2 = patch(120, 70, 78, 92, `<text x="39" y="62" class="a-display" text-anchor="middle" font-size="54">a</text>`);
  const p3 = patch(212, 70, 78, 92, FACE(39, 46, 24));
  const dot = patch(304, 70, 78, 92, `<text x="39" y="68" class="a-display" text-anchor="middle" font-size="54">&#x2026;</text>`, { tone: 'a-patch a-patch-hot' });
  const fall = (x, inner, rot) => `<g class="a-fall" transform="translate(${x} 18) rotate(${rot} 39 46)">${patch(0, 0, 78, 92, inner, { tone: 'a-patch a-patch-off' })}</g>`;
  void letters;
  return svg('0 0 560 240', L.label, `
  <path d="M20 124H395" class="a-thread-path a-w2" />
  ${p1}${p2}${p3}${dot}
  <path d="M400 40v150" class="a-cut"/>
  <g transform="translate(400 196) rotate(8)">${shears(20, 0.8)}</g>
  ${fall(430, FAMILY(39, 48, 1.1), 9)}
  ${fall(500, FLAG(39, 48, 1.2), -7).replace('translate(500 18)', 'translate(488 100)')}
  <text x="206" y="204" class="a-code" text-anchor="middle">truncate(str, 4)</text>
  <text x="206" y="228" class="a-label" text-anchor="middle">${esc(L.cap)}</text>`);
}

/** Guide figure 2: one family measured three ways. */
export function figLength(L) {
  const bar = (y, n, max, label, count, hot) => {
    const unit = 48;
    const ticks = Array.from({ length: n }, (_, i) => `<path d="M${150 + (i + 1) * unit} ${y}v-9" class="a-tick"/>`).join('');
    return `<g>
      <rect x="150" y="${y - 24}" width="${n * unit}" height="24" class="a-tape${hot ? ' a-tape-hot' : ''}"/>
      ${ticks}
      <text x="140" y="${y - 7}" class="a-label" text-anchor="end">${esc(label)}</text>
      <text x="${150 + n * unit + 14}" y="${y - 5}" class="a-num ${hot ? 'a-hot' : ''}">${count}</text>
    </g>`;
  };
  return svg('0 0 560 270', L.label, `
  ${patch(20, 24, 92, 104, FAMILY(46, 50, 1.45), { tone: 'a-patch a-patch-hot' })}
  ${bar(176, 1, 8, L.graphemes, 1, true)}
  ${bar(214, 5, 8, L.codePoints, 5, false)}
  ${bar(252, 8, 8, L.units, 8, false)}
  <text x="136" y="86" class="a-hand">${esc(L.note)}</text>
  <path d="M120 92C128 96 132 100 140 100" class="a-ink a-w2"/>`);
}

/** Guide figure 3: code points threaded like beads, grouped in clusters. */
export function figSplit(L) {
  const cell = (x, ch, cps, w = 84) =>
    `${patch(x, 36, w, 100, `<text x="${w / 2}" y="68" class="a-display" text-anchor="middle" font-size="58">${ch}</text>`)}
    ${cps.map((c, i) => `<circle cx="${x + w / 2 + (i - (cps.length - 1) / 2) * 20}" cy="${164}" r="5.5" class="a-bead${cps.length > 1 ? ' a-bead-hot' : ''}"/><text x="${x + w / 2 + (i - (cps.length - 1) / 2) * 44}" y="194" class="a-code a-tiny" text-anchor="middle">${c}</text>`).join('')}`;
  return svg('0 0 560 250', L.label, `
  <path d="M20 164H540" class="a-thread-path a-w2"/>
  ${cell(24, 'c', ['U+0063'])}
  ${cell(126, 'a', ['U+0061'])}
  ${cell(228, 'f', ['U+0066'])}
  ${cell(330, 'e&#x0301;', ['U+0065', 'U+0301'], 150)}
  <text x="280" y="236" class="a-label" text-anchor="middle">${esc(L.cap)}</text>`);
}

/** Guide figure 4: an emoji torn into its two UTF-16 halves, and the repair patch. */
export function figSurrogates(L) {
  return svg('0 0 560 260', L.label, `
  <g transform="translate(24 40)">
    <path d="M0 5Q0 0 5 0H56L66 14L52 28L68 44L54 60L66 76L52 92L64 106H5Q0 106 0 101Z" class="a-patch"/>
    <path d="M10 10H50L58 20L46 30L60 44L48 58L58 72L46 86L56 96H10Z" class="a-seam"/>
    <path d="M30 70q-22 0 -22 -30q0 -26 22 -26h20" class="a-face-half"/>
    <text x="32" y="140" class="a-code" text-anchor="middle">\\uD83D</text>
  </g>
  <g transform="translate(108 52) rotate(5 40 50)">
    <path d="M10 -12L22 4L8 18L24 34L10 50L22 66L8 82L20 96H72Q78 96 78 90V-6Q78 -12 72 -12Z" class="a-patch"/>
    <path d="M22 -2L32 10L20 24L34 38L22 52L32 66L20 80L28 88H68V2H30Z" class="a-seam"/>
    <path d="M42 22q22 0 22 26q0 28 -22 28" class="a-face-half"/>
    <text x="46" y="128" class="a-code" text-anchor="middle">\\uDE00</text>
  </g>
  <path d="M236 100h80" class="a-thread-path a-arrow"/><path d="M312 89l12 11l-12 11" class="a-thread-path"/>
  <text x="280" y="82" class="a-code" text-anchor="middle">toWellFormed</text>
  ${patch(350, 40, 110, 110, `<text x="55" y="76" class="a-display" text-anchor="middle" font-size="64">&#xFFFD;</text>`, { tone: 'a-patch a-patch-hot' })}
  <g transform="translate(486 54) rotate(24)"><path d="M0 0V84" class="a-ink a-w3"/><ellipse cx="0" cy="8" rx="3.5" ry="9" class="a-needle-eye"/><path d="M0 84l-2.6 10l2.6 -3l2.6 3z" class="a-fill"/><path d="M0 14C-30 30 -4 54 -26 70" class="a-thread-path"/></g>
  <text x="280" y="232" class="a-label" text-anchor="middle">${esc(L.cap)}</text>`);
}

// ------------------------------------------------------------ the atelier
/** A dress form on a stand. */
function dressForm(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})" class="a-form">
    <path d="M0 -190v34" class="a-stand"/><circle cy="-196" r="7" class="a-wood"/>
    <path d="M-26 -150C-34 -134 -44 -112 -40 -78C-38 -56 -30 -40 -32 -18H32C30 -40 38 -56 40 -78C44 -112 34 -134 26 -150C14 -156 -14 -156 -26 -150Z" class="a-cloth"/>
    <path d="M-36 -78Q0 -70 36 -78M-31 -110Q0 -104 32 -110" class="a-seam-line"/>
    <path d="M0 -150V-18" class="a-seam-line"/>
    <path d="M0 -18V90" class="a-stand"/>
    <path d="M0 90L-34 126M0 90L34 126M0 90V132" class="a-stand"/>
  </g>`;
}

/** A small shelf of spools, with hanging tape. */
function shelf(x, y, w) {
  const cols = ['a-thread-fill', 'a-teal', 'a-tape-fill', 'a-lilac', 'a-red', 'a-teal', 'a-tape-fill', 'a-lilac'];
  const n = Math.floor((w - 20) / 40);
  const sp = Array.from({ length: n }, (_, i) => spool(x + 28 + i * 40, y, 28, 38, cols[i % cols.length])).join('');
  return `<g>${sp}<rect x="${x}" y="${y}" width="${w}" height="8" rx="3" class="a-wood"/></g>`;
}

/** The closing scene and the 404: the atelier with a dress form, shelf, lamp and a tangle of yarn. */
export function atelier(L, { gem = 'assets/mascot.svg', base = '' } = {}) {
  return svg('0 0 640 380', L.label, `
  <rect x="0" y="300" width="640" height="80" class="a-floor"/>
  <path d="M0 300H640" class="a-ink a-w3"/>
  <rect x="40" y="40" width="190" height="130" rx="10" class="a-window"/>
  <path d="M135 40V170M40 105H230" class="a-ink a-w2"/>
  <circle cx="190" cy="72" r="14" class="a-sun"/>
  ${shelf(300, 120, 240)}
  ${shelf(300, 70, 240).replace('<g>', '<g>')}
  <path d="M560 30V72M560 72l-26 34h52z" class="a-lamp"/>
  <path d="M534 106h52l26 190h-104z" class="a-beam"/>
  ${dressForm(84, 296, 0.9)}
  <g transform="translate(392 300)">
    <rect x="-80" y="-16" width="172" height="16" rx="4" class="a-wood"/>
    <rect x="-66" y="0" width="12" height="0" class="a-wood"/>
  </g>
  <image href="${base}${gem}" x="300" y="150" width="210" height="210"/>
  <path d="M286 340C260 322 262 296 292 300C320 304 300 332 270 328C240 324 230 346 258 352" class="a-thread-path a-w3"/>
  <text x="320" y="374" text-anchor="middle" class="a-hand a-big-hand">${esc(L.hand)}</text>`, 'gx-fig gx-fig-wide');
}

/** The brand seal: a spool badge used in the header and the footer. */
export function seal(size = 40) {
  return `<svg class="gx-seal" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <circle cx="24" cy="24" r="22" class="a-seal-bg"/>
    <rect x="15" y="14" width="18" height="20" class="a-thread-fill"/><path d="M15 19h18M15 24h18M15 29h18" class="a-thread-line"/>
    <rect x="11" y="10" width="26" height="5" rx="2" class="a-wood"/><rect x="11" y="33" width="26" height="5" rx="2" class="a-wood"/>
  </svg>`;
}

/** A cut pair of shears for the slider thumb: one drawn icon, no animation. */
export function shearsIcon() {
  return `<svg class="gx-shears-icon" viewBox="-30 -126 60 190" aria-hidden="true" focusable="false">${shears(14, 1)}</svg>`;
}

/** Tape measure ribbon used as a divider: ticks come from CSS, this is the little case at the end. */
export function tapeCase() {
  return `<svg class="gx-tapecase" viewBox="0 0 56 56" aria-hidden="true" focusable="false"><circle cx="28" cy="28" r="24" class="a-tape-fill"/><circle cx="28" cy="28" r="9" class="a-wood"/><path d="M28 4v10M28 42v10M4 28h10M42 28h10" class="a-ink a-w2"/></svg>`;
}

/** Pin used on the pattern pieces. */
export function pin() {
  return `<svg class="gx-pin" viewBox="0 0 20 28" aria-hidden="true" focusable="false"><circle cx="10" cy="8" r="7" class="a-pin"/><path d="M10 15v11" class="a-ink a-w2"/></svg>`;
}

// Writes the social image templates (scripts/templates/og.html and
// social-preview.html): the cutting table of the site, drawn as a card.
// Render them to PNG with: bash scripts/render-images.sh
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(join(here, '../package.json'), 'utf8'));
// The family emoji and the keycap are numeric character references, so this
// file holds no emoji.
const FAMILY = '&#x1F468;&#x200D;&#x1F469;&#x200D;&#x1F467;';

const CSS = `
*{box-sizing:border-box;margin:0}
html,body{width:var(--w);height:var(--h);overflow:hidden}
:root{--ink:#1c2748;--paper:#f4eee2;--paper2:#fbf7ee;--tape:#f5c518;--thread:#c8412f;--mat:#2b7a69}
body{position:relative;font-family:'Schibsted Grotesk',system-ui,sans-serif;color:var(--ink);background:
 linear-gradient(rgb(28 39 72/.05) 1px,transparent 1px) 0 0/24px 24px,
 linear-gradient(90deg,rgb(28 39 72/.05) 1px,transparent 1px) 0 0/24px 24px,var(--paper);display:grid;grid-template-columns:1.05fr 1fr;align-items:center;gap:40px;padding:0 64px 0 72px}
body::before{content:'';position:absolute;left:34px;top:0;bottom:0;border-left:3px dashed var(--thread);opacity:.7}
.copy{display:grid;gap:20px;justify-items:start}
.brand{display:flex;align-items:center;gap:14px;font:700 34px/1 'Bodoni Moda',Georgia,serif}
.brand img{width:54px;height:54px}.brand b{font-style:italic;color:var(--thread);font-weight:600}
.brand small{font:500 15px/1 'Sometype Mono',monospace;color:#4b5374;margin-left:6px;padding:5px 9px;border:2px dashed var(--thread);border-radius:8px}
h1{font:700 68px/1.02 'Bodoni Moda',Georgia,serif;letter-spacing:-.02em}
h1 em{font-style:italic;font-weight:600;color:#b3341f;background:linear-gradient(transparent 82%,rgb(245 197 24/.8) 82% 94%,transparent 94%)}
p.sub{font-size:25px;line-height:1.35;max-width:30ch;color:#2d3658}
p.url{font:600 20px/1 'Sometype Mono',monospace;padding:12px 18px;background:var(--tape);border:3px solid var(--ink);border-radius:999px;box-shadow:4px 5px 0 var(--ink)}
.mat{position:relative;display:grid;gap:22px;padding:30px 30px 26px;background:
 linear-gradient(rgb(255 255 255/.26) 1px,transparent 1px) 0 0/28px 28px,
 linear-gradient(90deg,rgb(255 255 255/.26) 1px,transparent 1px) 0 0/28px 28px,var(--mat);border:4px solid var(--ink);border-radius:22px;box-shadow:9px 11px 0 var(--ink);color:#f3f7ee}
.mat img.gem{position:absolute;right:18px;top:-72px;width:132px;height:132px}
.tag{justify-self:start;font:600 16px/1 'Sometype Mono',monospace;letter-spacing:.12em;text-transform:uppercase;padding:8px 12px;background:var(--ink);border-radius:5px}
.tiles{display:flex;gap:12px;align-items:flex-end}
.t{display:grid;place-items:center;width:74px;height:96px;font:500 46px/1 'Schibsted Grotesk',sans-serif;background:var(--paper2);color:var(--ink);border-radius:9px;outline:2px dashed var(--thread);outline-offset:-6px}
.t.fam{background:#f6d8cc;font-size:40px;position:relative}.t.rest{opacity:.34;transform:rotate(5deg)}
.read{display:grid;gap:6px;font-size:23px;font-weight:700}
.read span{display:flex;gap:14px;align-items:baseline}.read b{font:700 54px/1 'Bodoni Moda',serif;color:var(--tape)}.read code{font:500 18px/1 'Sometype Mono',monospace;padding:5px 9px;background:rgb(0 0 0/.22);border-radius:6px}
.rule{height:34px;border-radius:3px;border:3px solid var(--ink);background:repeating-linear-gradient(90deg,var(--ink) 0 2px,transparent 2px 12px) 0 100%/100% 14px no-repeat,var(--tape)}
.row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px;background:var(--paper2);color:var(--ink);border-radius:12px;font:500 19px/1 'Sometype Mono',monospace}
.row i{font:700 15px/1 'Sometype Mono',monospace;font-style:normal;padding:6px 10px;border-radius:999px}
.bad i{background:#f3cdc3;color:#8c2413}.ok i{background:#c3e3d9;color:#0c5546}
.bad span{text-decoration:underline wavy #c8412f}`;

function page(name, w, h) {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>graphemely ${name}</title>
<link rel="stylesheet" href="../../docs/fonts/fonts.css">
<style>:root{--w:${w}px;--h:${h}px}${CSS}</style></head>
<body>
  <div class="copy">
    <p class="brand"><img src="../../docs/assets/mascot.svg" alt=""><span>graphe<b>mely</b></span><small>v${pkg.version}</small></p>
    <h1>Cut text along the seam, <em>never through a character</em></h1>
    <p class="sub">Count, slice and truncate JavaScript strings by what people see. About 2 kB.</p>
    <p class="url">kwy404.github.io/graphemely</p>
  </div>
  <div class="mat">
    <img class="gem" src="../../docs/assets/mascot.svg" alt="">
    <span class="tag">Paste and see</span>
    <div class="tiles"><span class="t">H</span><span class="t">i</span><span class="t fam">${FAMILY}</span><span class="t rest">!</span></div>
    <div class="read"><span><b>5</b> characters you see</span><span><b>12</b> what .length says</span></div>
    <div class="rule" aria-hidden="true"></div>
    <div class="row bad"><span>text.slice(0, 4)</span><i>cuts a character</i></div>
    <div class="row ok"><span>slice(text, 0, 4)</span><i>whole characters</i></div>
  </div>
</body>
</html>
`;
}
mkdirSync(join(here, 'templates'), { recursive: true });
writeFileSync(join(here, 'templates/og.html'), page('og image', 1200, 630));
writeFileSync(join(here, 'templates/social-preview.html'), page('social preview', 1280, 640));
console.log('wrote scripts/templates/og.html and social-preview.html');

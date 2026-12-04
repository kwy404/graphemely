// Builds the docs site in docs/ (GitHub Pages) in four languages.
//
//   1. Special dates: draws the seasonal art (scripts/docs/seasons-art.mjs),
//      copies it to docs/assets/seasons, writes docs/seasons.css and a
//      minified docs/seasons.js.
//   2. Copies the built library (dist/index.js) to docs/graphemely.js and
//      bundles the ESLint demo (acorn plus the real rules from
//      dist/eslint-plugin.js) to docs/lint.js.
//   3. Copies the hand written site/client/style.css and site.js.
//   4. Writes every page from site/build.mjs (home, guides, 404, redirects,
//      sitemap, robots).
//
// Usage: npm run docs:build   (runs the library build first). Running it twice
// gives the same files. Fonts: npm run docs:fonts. Social images: npm run docs:social.
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build, transform } from 'esbuild';
import { assetVersion, buildSite } from '../site/build.mjs';
import { writeSeasonArt } from './docs/seasons-art.mjs';

const root = new URL('../', import.meta.url);
const docs = new URL('docs/', root);
const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));

// 1. Special dates.
{
  const css = writeSeasonArt(root);
  writeFileSync(new URL('seasons.css', docs), css);
  rmSync(new URL('assets/seasons/', docs), { recursive: true, force: true });
  cpSync(new URL('assets/seasons/', root), new URL('assets/seasons/', docs), { recursive: true, filter: (src) => !src.endsWith('.js') });
  const source = readFileSync(new URL('assets/seasons/seasons.js', root), 'utf8');
  const { code } = await transform(source, { minify: true, target: 'es2019' });
  writeFileSync(new URL('seasons.js', docs), `// graphemely special dates, minified from assets/seasons/seasons.js by scripts/build-docs.mjs.\n${code}`);
  console.log(`seasons: art, seasons.css and seasons.js (${code.length} bytes) written`);
}

// 2. The library and the ESLint demo.
{
  const lib = readFileSync(new URL('dist/index.js', root), 'utf8');
  writeFileSync(new URL('graphemely.js', docs), `// graphemely ${pkg.version}, MIT license, https://github.com/kwy404/graphemely\n// Copied from dist/index.js by scripts/build-docs.mjs, do not edit by hand.\n${lib}`);
  cpSync(new URL('assets/mascot.svg', root), new URL('assets/mascot.svg', docs));
  const bundle = await build({
    entryPoints: [fileURLToPath(new URL('scripts/docs/lint-demo.mjs', root))],
    bundle: true,
    minify: true,
    format: 'esm',
    target: 'es2020',
    write: false,
    legalComments: 'none',
  });
  writeFileSync(new URL('lint.js', docs), `// graphemely ${pkg.version} ESLint rules for the docs demo, bundled with acorn (MIT) by scripts/build-docs.mjs.\n${bundle.outputFiles[0].text}`);
  console.log('graphemely.js and lint.js written');
}

// 3. Hand written assets.
cpSync(new URL('site/client/style.css', root), new URL('style.css', docs));
{
  // site.js imports the library and the linter with the same ?v= as the pages.
  const v = assetVersion();
  const js = readFileSync(new URL('site/client/site.js', root), 'utf8')
    .replace("from './graphemely.js'", `from './graphemely.js?v=${v}'`)
    .replace("import('./lint.js')", `import('./lint.js?v=${v}')`);
  if (!js.includes(`graphemely.js?v=${v}`) || !js.includes(`lint.js?v=${v}`)) throw new Error('site.js imports changed: update scripts/build-docs.mjs');
  writeFileSync(new URL('site.js', docs), js);
}

// 4. Pages.
const pages = await buildSite();
console.log(`${pages.length} pages and files written`);

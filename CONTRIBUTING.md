# Contributing to graphemely

Thanks for helping. Bug reports with a failing input string are the most useful thing you can send.

## Setup

```sh
git clone https://github.com/kwy404/graphemely.git
cd graphemely
npm install
```

## Checks

```sh
npm test            # vitest
npm run coverage    # vitest with coverage thresholds
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm run build       # tsup, ESM + CJS + .d.ts in dist/
npm run size        # bundle size report (after build)
```

All of them run in CI on every pull request.

## Docs site

The site in `docs/` is generated. The source lives in `site/`: page text in `site/i18n/<lang>.json` and `site/guides/<lang>.mjs` (English, Portuguese, Spanish and Japanese), markup in `site/build.mjs`, drawings in `site/art.mjs`, styles in `site/client/style.css` and behavior in `site/client/site.js`. See `site/DESIGN.md` for the design.

```sh
npm run docs:build  # library build, then scripts/build-docs.mjs writes docs/
npm run check:i18n  # every translation must match English: keys, placeholders, guide code
npm run docs:fonts  # after changing Japanese text, to subset the Japanese display font
npm run docs:social # rewrite the social image templates and render docs/og.png
```

A new string goes into all four language files in the same change. The check fails otherwise.

## Guidelines

- Keep the public API small. New functions need a clear use case, TSDoc with an example, and tests.
- Write non-ASCII test data as escapes (`'\u{1F600}'`, `'e\u{301}'`) and name what it is in a comment or constant, see `test/fixtures.ts`.
- Changes to the fallback segmenter (`src/fallback.ts`) should come with cases in `test/fixtures.ts`. The randomized test compares the fallback with `Intl.Segmenter`.
- ESLint rules must stay conservative: no false positives on ordinary array code. Add both valid and invalid cases and update the matching file in `docs/rules/`.
- Add a line to `CHANGELOG.md` under "Unreleased".

## Reporting a bug

Open an issue with the input string (as escapes if possible), what you expected, what you got, and your runtime (Node version or browser).

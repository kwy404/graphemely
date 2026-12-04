# graphemely site: design note

## Direction: the tailor's atelier

A grapheme cluster is a piece of cloth sewn from several threads, and a safe
cut goes along the seam, never through the stitching. The page is the
workroom of a tailor. Gem the cat is the apprentice, and her one rule is to
cut the thread only between two characters.

- Every visible character is a stitched patch: a swatch with a dashed thread
  border. The code points sewn into it show underneath, and the patch that
  native `slice` would tear gets a zigzag edge.
- The cutting table is the home page demo. The hero sits on a green cutting
  mat with a printed grid, a yellow tape measure as the slider and a pair of
  shears for the handle. Paste text and it becomes patches.
- Section breaks are pinking shear zigzags between paper and cloth tones, and
  every section number is a button hole stitched in a dashed circle.
- The Text Lab is the pattern sheet: patches on top, a measurement strip
  (characters, code points, UTF-16 units, UTF-8 bytes) and a table that puts
  each native method beside its graphemely replacement.
- The linter is a fitting: the rule messages appear as pinned tags next to
  the line they mark.
- The guides are pattern envelopes with a drawing of the technique, the FAQ
  is a drawer of folded notes, and the 404 is the atelier with a dress form,
  a shelf of spools, a lamp and a tangle of yarn.
- Dark mode is the same room after closing time: deep indigo cloth, the same
  yellow tape and a warmer thread color.

## Type

- Display: Bodoni Moda (variable optical size), the high contrast didone of
  fashion mastheads. Italic is used for one word in a headline.
- Text: Schibsted Grotesk (variable), a sturdy newspaper grotesk that stays
  readable next to the hairlines of the display face.
- Code and labels: Sometype Mono, set small and tracked.
- Handwriting: Reenie Beanie, used only for chalk notes on the figures.
- Japanese headings: Yuji Syuku, a brush Mincho, subset at build time to the
  characters the Japanese pages use. Japanese body text uses the system
  Gothic.

All fonts are self hosted from `docs/fonts` (`scripts/fonts.mjs` copies them
from the Fontsource packages), so the site makes no font requests to anyone.

## Palette

| role | light (day) | dark (night) |
| --- | --- | --- |
| paper | #f4eee2 | #0e1630 |
| paper, raised | #fbf7ee | #17223f |
| ink | #1c2748 | #f1ece0 |
| ink, soft | #4b5374 | #b3bad3 |
| tape yellow | #f5c518 | #ffcf3f |
| thread red | #c8412f | #ff7a64 |
| cutting mat | #2b7a69 | #164549 |
| bobbin teal | #1f8a86 | #4fd1c9 |

Pairs used for text were checked for at least 4.5 to 1 contrast. The mat
uses light text on a deep green. Tape yellow is never used for small text on
paper.

## Layout

A single 72rem column with a dashed seam running down the left margin. The
hero is two columns (copy and the cutting mat) that stack below 980px. The
API is an index of functions in two columns, not a grid of cards. Guides are
four envelopes of different weight. No row of three equal cards.

## Motion

- New patches pop in one after another when the text changes. The tape
  measure slider moves the shears with the thumb.
- The first example types itself into the cutting table until the visitor
  touches something.
- Special dates dress Gem and add light particles; the chip in the header
  turns them off. All of it is off under `prefers-reduced-motion`.

## Signature interactions

1. The cutting table: paste text, drag the shears along the tape, and see
   where native `slice` tears a character and where graphemely cuts clean.
2. The Text Lab: one table, seven operations, native against graphemely,
   with a byte budget row for `truncateBytes`.
3. The live linter: edit the file and the plugin's own rules report in the
   browser on every key.

## Controls

No native look anywhere. The cut position is a custom slider with pointer
drag and arrow, Home, End and Page keys. The number fields are spin buttons
with drawn steppers. Examples are toggle chips, the package manager switch is
an ARIA tab list, the FAQ is an accordion, the language switcher is a menu
with arrow key navigation, and scrollbars are drawn in the palette. Text
fields stay real inputs and textareas, fully restyled.

## Light and dark in forced dark browsers

Both themes set `color-scheme: only light` or `only dark` with `!important`,
so Opera GX and Chromium's forced dark mode cannot recolor the page. The
theme switcher still works because it changes the `data-theme` attribute and
the same rules follow it.

## Languages

English, Portuguese (Brazil), Spanish and Japanese, each with its own
directory, hreflang links, localized structured data and sitemap entries. All
text comes from `site/i18n/<lang>.json` and `site/guides/<lang>.mjs`, and
`npm run check:i18n` fails when one language falls out of step.

// English text of the four guides. Other languages live next to this file
// (pt.mjs, es.mjs, ja.mjs) and must keep the same slugs, sections, questions
// and code blocks: node scripts/check-i18n.mjs fails otherwise.
//
// Section html may contain <pre data-lang="js" data-bad="3,5" data-ok="4"> code
// blocks (highlighted by the build) and <table class="gx-table">. Code is
// written with String.raw so \u escapes stay as typed; emoji never appear as
// literal characters.
const R = String.raw;

const FAMILY = R`'\u{1F468}\u{200D}\u{1F469}\u{200D}\u{1F467}'`;

export const GUIDES = [
  {
    slug: 'truncate-string-with-emoji.html',
    nav: 'Truncate',
    card: 'Truncating text',
    cardText: 'Shorten text to a length with an ellipsis, never half a character.',
    title: 'Truncate a string in JavaScript without breaking emoji',
    description: 'Shorten a string to a fixed length with an ellipsis, without cutting an emoji, a flag or an accent in half. Copy and paste code with graphemely.',
    h1: 'Truncating text without cutting characters',
    lede: 'Use <code>truncate(str, maxLength)</code> from graphemely. It counts grapheme clusters, the characters a person actually sees, so it never cuts an emoji, a flag, a skin tone or an accented letter in half. The ellipsis counts toward the limit, so the result always fits.',
    minutes: 3,
    figure: 'truncate',
    figCaption: 'Shears cut the thread between two clusters. Three characters and an ellipsis stay, the rest falls away whole.',
    quote: 'The ellipsis counts toward the limit, so the result always fits the space you have.',
    sections: [
      [
        'fix',
        'The fix, copy and paste',
        R`<p>Emoji in the code samples are written as JavaScript escapes, for example <code>\u{1F468}</code> for a man. In your own code you can type the emoji directly.</p>
<pre data-lang="js" data-title="truncate.js">import { truncate } from '@kwy404/graphemely';

truncate('Hello world', 8);                          // 'Hello w…'
truncate('Hello world', 8, { wordBoundary: true });  // 'Hello…'
truncate('Hello world', 8, { ellipsis: '...' });     // 'Hello...'

const str = 'Hi' + ${FAMILY} + '!';  // a family emoji between two words
truncate(str, 3);                                    // 'Hi…', the family is dropped whole</pre>`,
      ],
      [
        'why',
        "Why str.slice(0, n) + '...' breaks emoji",
        R`<p>JavaScript strings are sequences of UTF-16 code units. <code>slice</code>, <code>substring</code> and <code>substr</code> count code units, but most emoji take two code units (a surrogate pair), and many are built from several code points: a family of three is 8 code units, a flag is 4, a thumbs up with a skin tone is 4. Cutting at the wrong index leaves half an emoji behind.</p>
<div class="gx-pair">
<div><p class="gx-pair-tag is-bad">Broken: native slice</p>
<pre data-lang="js" data-bad="3,5">const str = 'Hi' + family + '!';
str.slice(0, 3) + '...';
// 'Hi\uD83D...'  half of an emoji
str.slice(0, 5) + '...';
// 'Hi' + man + ZWJ + '...'  one lonely person</pre></div>
<div><p class="gx-pair-tag is-ok">Fixed: graphemely</p>
<pre data-lang="js" data-ok="4,6">import { truncate } from '@kwy404/graphemely';

truncate(str, 3);
// 'Hi…'
truncate(str, 4);
// unchanged, it already fits</pre></div>
</div>
<p>The leftover <code>\uD83D</code> is a lone surrogate. It renders as a replacement box, makes <code>encodeURIComponent</code> throw a <code>URIError</code>, and can be rejected by APIs that validate UTF-8. See <a href="lone-surrogates.html">lone surrogates</a>.</p>`,
      ],
      [
        'options',
        'Options',
        R`<table class="gx-table"><thead><tr><th scope="col">Option</th><th scope="col">Default</th><th scope="col">What it does</th></tr></thead><tbody>
<tr><th scope="row"><code>ellipsis</code></th><td><code>'…'</code></td><td>Text appended when the string is cut. A single character by default. Counts toward <code>maxLength</code>.</td></tr>
<tr><th scope="row"><code>wordBoundary</code></th><td><code>false</code></td><td>Cut at the last space that fits instead of in the middle of a word, and drop trailing spaces. Falls back to a hard cut for one very long word.</td></tr>
<tr><th scope="row"><code>position</code></th><td><code>'end'</code></td><td>Where to cut: <code>'end'</code> keeps the beginning, <code>'start'</code> keeps the end, <code>'middle'</code> keeps both ends, which suits file names and paths.</td></tr>
</tbody></table>
<p>If the ellipsis does not leave room for any text, the string is cut to <code>maxLength</code> graphemes without an ellipsis. A negative or <code>NaN</code> limit throws a <code>RangeError</code>.</p>`,
      ],
      [
        'bytes',
        'Truncating to a byte limit',
        R`<p>Some limits are in bytes: a database column, an HTTP header, a push notification payload. Cutting the encoded bytes can leave half a character, and cutting by code unit does not respect the byte size. <code>truncateBytes(str, maxBytes)</code> keeps the UTF-8 size under the limit and cuts only between characters. The ellipsis counts toward the limit.</p>
<pre data-lang="js" data-title="bytes.js">import { truncateBytes } from '@kwy404/graphemely';

truncateBytes('Hello world', 8);            // 'Hello…', 5 + 3 bytes
truncateBytes('caf\u{E9} au lait', 7, { ellipsis: '...' }); // 'caf...'
truncateBytes('Hi ' + ${FAMILY}, 10);      // 'Hi …', the family needs 18 bytes</pre>`,
      ],
      [
        'without',
        'Without a library',
        R`<p>Modern runtimes have <code>Intl.Segmenter</code>, which graphemely uses under the hood. The minimal hand written version looks like this:</p>
<pre data-lang="js" data-title="plain.js">function truncate(str, max, ellipsis = '\u{2026}') {
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  const parts = Array.from(segmenter.segment(str), (s) => s.segment);
  if (parts.length <= max) return str;
  return parts.slice(0, max - 1).join('') + ellipsis;
}</pre>
<p>It works, but it does not handle runtimes without <code>Intl.Segmenter</code>, word boundaries, multi character ellipses, byte limits or invalid input. graphemely does, in about 1.5 kB gzipped when you only import <code>truncate</code>.</p>`,
      ],
    ],
    faq: [
      ['Does truncate count the ellipsis in the limit?', 'Yes. truncate(str, 10) returns at most 10 visible characters including the ellipsis, so the result always fits.'],
      ['How do I truncate text for a database column limited in bytes?', 'Use truncateBytes(str, maxBytes). It keeps the UTF-8 size under the limit and cuts only between characters.'],
    ],
  },
  {
    slug: 'string-length-emoji.html',
    nav: 'Length',
    card: 'Counting characters',
    cardText: 'Why an emoji can have a length of 2, and how to count what people see.',
    title: 'JavaScript string length with emoji: count what people see',
    description: 'Why an emoji has a length of 2 or more in JavaScript, and how to count the characters people see with grapheme clusters instead of code units.',
    h1: 'Counting characters',
    lede: 'Because <code>String.prototype.length</code> counts UTF-16 code units, not characters. Most emoji need two code units, and many are sequences of several code points. To count what a person sees, count grapheme clusters with <code>length(str)</code> from graphemely.',
    minutes: 2,
    figure: 'length',
    figCaption: 'One family emoji, measured three ways: one grapheme, five code points and eight UTF-16 code units.',
    quote: 'A family of three is eight code units, five code points and one character.',
    sections: [
      [
        'fix',
        'The fix, copy and paste',
        R`<p>Emoji in the code samples are written as JavaScript escapes, for example <code>\u{1F468}</code> for a man. In your own code you can type the emoji directly.</p>
<pre data-lang="js" data-title="length.js">import { length } from '@kwy404/graphemely';

length('hello');                                          // 5
length('\u{1F600}');                                      // 1 (grinning face)
length('\u{1F44D}\u{1F3FD}');                             // 1 (thumbs up, medium skin tone)
length('\u{1F468}\u{200D}\u{1F469}\u{200D}\u{1F467}');    // 1 (family of three)
length('e\u{301}');                                       // 1 (e with a combining accent)</pre>`,
      ],
      [
        'what',
        'What .length actually measures',
        R`<table class="gx-table"><thead><tr><th scope="col">Text (described)</th><th scope="col"><code>.length</code></th><th scope="col"><code>[...str].length</code></th><th scope="col"><code>length(str)</code></th></tr></thead><tbody>
<tr><th scope="row">Letter a</th><td>1</td><td>1</td><td>1</td></tr>
<tr><th scope="row">e with a combining acute accent</th><td>2</td><td>2</td><td>1</td></tr>
<tr><th scope="row">Grinning face emoji</th><td>2</td><td>1</td><td>1</td></tr>
<tr><th scope="row">Thumbs up with a skin tone</th><td>4</td><td>2</td><td>1</td></tr>
<tr><th scope="row">Flag of Brazil (two regional indicators)</th><td>4</td><td>2</td><td>1</td></tr>
<tr><th scope="row">Keycap digit one</th><td>3</td><td>3</td><td>1</td></tr>
<tr><th scope="row">Family: man, woman, girl with zero width joiners</th><td>8</td><td>5</td><td>1</td></tr>
<tr><th scope="row">Flag of England (tag sequence)</th><td>14</td><td>7</td><td>1</td></tr>
</tbody></table>
<p>The spread operator and <code>Array.from</code> iterate by code point, which fixes surrogate pairs but still counts every part of a sequence. Only grapheme segmentation, as defined by Unicode UAX #29, matches what users see.</p>`,
      ],
      [
        'bites',
        'Where this bites in real code',
        R`<ul>
<li>Character counters on text fields that disagree with what the user typed.</li>
<li>Validation like "username must be at most 20 characters" that rejects short names with emoji or accents.</li>
<li>Fixed width layouts and tables where padding is computed from <code>.length</code>. See <code>padStart</code> and <code>padEnd</code> in graphemely.</li>
</ul>
<p>Note that some limits are defined in bytes or code units on purpose, for example database column sizes. Use <code>measure(str)</code> to get graphemes, code points, UTF-16 units and UTF-8 bytes in one call, and <code>truncateBytes</code> to cut to a byte budget. Use <code>length(str)</code> for anything a human reads.</p>
<pre data-lang="js" data-title="measure.js">import { measure } from '@kwy404/graphemely';

measure('Hi ' + ${FAMILY});
// { graphemes: 4, codePoints: 8, codeUnits: 11, bytes: 21 }</pre>`,
      ],
    ],
    faq: [
      ['Why is the length of an emoji 2 in JavaScript?', 'Most emoji are outside the Basic Multilingual Plane, so UTF-16 stores them as a surrogate pair, and .length counts code units. Sequences such as families and flags take even more.'],
      ['How do I get the number of bytes of a string?', 'Use measure(str).bytes, which returns the UTF-8 size. It matches new TextEncoder().encode(str).length.'],
    ],
  },
  {
    slug: 'split-string-into-characters.html',
    nav: 'Split',
    card: 'Splitting text into characters',
    cardText: 'Visible characters instead of code units or code points.',
    title: 'Split a string into characters in JavaScript, emoji safe',
    description: 'How split(""), the spread operator and grapheme clusters differ, and which one to use to split text into the characters people see.',
    h1: 'Splitting text into characters',
    lede: 'The <code>split(\'\')</code> method gives you UTF-16 code units and <code>[...str]</code> gives you code points. Neither matches what a person calls a character. <code>graphemes(str)</code> from graphemely splits into grapheme clusters.',
    minutes: 2,
    figure: 'split',
    figCaption: 'Code points threaded like beads: graphemes(str) only cuts the thread between clusters.',
    quote: 'A character is whatever a person would point at with a finger.',
    sections: [
      [
        'fix',
        'The fix, copy and paste',
        R`<p>Emoji in the code samples are written as JavaScript escapes, for example <code>\u{1F468}</code> for a man. In your own code you can type the emoji directly.</p>
<pre data-lang="js" data-title="split.js">import { graphemes } from '@kwy404/graphemely';

graphemes('abc');                         // ['a', 'b', 'c']
graphemes('cafe\u{301}');                 // ['c', 'a', 'f', 'e\u{301}']
graphemes('\u{1F44D}\u{1F3FD}!');         // ['\u{1F44D}\u{1F3FD}', '!'], skin tone kept
graphemes('\u{D55C}\u{AE00}');            // 2 Hangul syllables
graphemes('a\r\nb');                      // ['a', '\r\n', 'b']</pre>`,
      ],
      [
        'compare',
        'Three ways to split, compared',
        R`<table class="gx-table"><thead><tr><th scope="col">Method</th><th scope="col">Unit</th><th scope="col">Thumbs up with a skin tone becomes</th></tr></thead><tbody>
<tr><th scope="row"><code>str.split('')</code></th><td>UTF-16 code unit</td><td>4 broken pieces (lone surrogates)</td></tr>
<tr><th scope="row"><code>[...str]</code>, <code>Array.from(str)</code></th><td>Code point</td><td>2 pieces: thumbs up, then a lone skin tone swatch</td></tr>
<tr><th scope="row"><code>graphemes(str)</code></th><td>Grapheme cluster</td><td>1 piece, exactly as displayed</td></tr>
</tbody></table>`,
      ],
      [
        'segmenter',
        'Using Intl.Segmenter directly',
        R`<p>Modern runtimes include <code>Intl.Segmenter</code>, and graphemely uses it when it is there. The direct version is:</p>
<pre data-lang="js" data-title="segmenter.js">const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const chars = Array.from(segmenter.segment(str), (s) => s.segment);</pre>
<p>graphemely adds a fast path for plain ASCII and Latin-1 text, a built-in fallback for runtimes without <code>Intl.Segmenter</code>, and the operations you usually need next: <code>truncate</code>, <code>slice</code>, <code>reverse</code>, <code>pad</code> and <code>wrap</code>.</p>`,
      ],
    ],
    faq: [
      ["Why does str.split('') break emoji?", 'It splits by UTF-16 code unit, and an emoji takes two or more code units, so the pieces are lone surrogates.'],
      ['What is the difference between a code point and a grapheme?', 'A code point is one Unicode value. A grapheme cluster is one or more code points shown as a single character, such as a letter with an accent or a family emoji.'],
    ],
  },
  {
    slug: 'lone-surrogates.html',
    nav: 'Surrogates',
    card: 'Lone surrogates',
    cardText: 'Find and repair the broken halves of emoji.',
    title: 'Lone surrogates in JavaScript: detect and fix half emoji',
    description: 'What a lone surrogate is, the errors it causes in encodeURIComponent and APIs, and how to detect and repair one with isWellFormed and toWellFormed.',
    h1: 'Lone surrogates',
    lede: 'A lone surrogate is half of an emoji (or any character outside the Basic Multilingual Plane) left behind when a string is cut by code unit. Detect it with <code>isWellFormed(str)</code> and replace it with U+FFFD using <code>toWellFormed(str)</code>.',
    minutes: 2,
    figure: 'surrogates',
    figCaption: 'One emoji torn into its two UTF-16 halves, and the replacement character that repairs it.',
    quote: 'Half an emoji is not a smaller emoji. It is invalid text.',
    sections: [
      [
        'fix',
        'The fix, copy and paste',
        R`<p>Emoji in the code samples are written as JavaScript escapes, for example <code>\u{1F468}</code> for a man. In your own code you can type the emoji directly.</p>
<pre data-lang="js" data-title="surrogates.js">import { isWellFormed, toWellFormed } from '@kwy404/graphemely';

const broken = '\u{1F600}'.slice(0, 1);   // '\uD83D'
isWellFormed(broken);                    // false
toWellFormed('ok' + broken);             // 'ok\u{FFFD}'
encodeURIComponent(toWellFormed(broken)); // '%EF%BF%BD', no URIError</pre>`,
      ],
      [
        'problem',
        'Why lone surrogates are a problem',
        R`<ul>
<li><code>encodeURIComponent</code> throws <code>URIError: URI malformed</code>.</li>
<li><code>TextEncoder</code> and most UTF-8 encoders silently replace them with U+FFFD, so data changes on its way to a server.</li>
<li>Some APIs and databases reject the request as invalid UTF-8.</li>
<li>They render as a replacement box or a question mark in a diamond.</li>
</ul>`,
      ],
      [
        'where',
        'Where they come from',
        R`<p>Almost always from cutting text with code unit indices: <code>str.slice(0, n)</code>, <code>str.substring</code>, <code>str[i]</code>, <code>str.split('')</code> or a maximum length enforced by an input field. The real fix is to cut by grapheme cluster with <code>truncate</code> or <code>slice</code>, so they never appear. <code>toWellFormed</code> is the safety net for data that is already broken.</p>`,
      ],
      [
        'native',
        'Native methods',
        R`<p>ES2024 added <code>String.prototype.isWellFormed</code> and <code>toWellFormed</code>. They are missing on Node 18 and older browsers. The graphemely versions behave the same and work everywhere.</p>`,
      ],
    ],
    faq: [
      ['What is a lone surrogate?', 'Half of a UTF-16 surrogate pair. Characters outside the Basic Multilingual Plane, such as most emoji, are stored as two code units, and cutting between them leaves one alone.'],
      ['How do I remove lone surrogates from a string?', 'Call toWellFormed(str), which replaces each one with U+FFFD. To avoid creating them, cut text with truncate or slice instead of String.prototype.slice.'],
    ],
  },
];

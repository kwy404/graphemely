<p align="center">
  <a href="https://github.com/kwy404/graphemely/blob/main/README.md">English</a> | <a href="https://github.com/kwy404/graphemely/blob/main/i18n/README.pt-BR.md">Português (Brasil)</a> | <a href="https://github.com/kwy404/graphemely/blob/main/i18n/README.es.md">Español</a> | <b>日本語</b>
</p>

<p align="center">
  <a href="https://kwy404.github.io/graphemely/ja/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://cdn.jsdelivr.net/gh/kwy404/graphemely@main/assets/banner-dark.svg">
      <img src="https://cdn.jsdelivr.net/gh/kwy404/graphemely@main/assets/banner.svg" width="880" alt="graphemelyのバナー: 毛糸玉と猫のジェム。標準のstr.sliceは家族の絵文字を壊し、graphemelyのsliceは1文字のまま保ちます。">
    </picture>
  </a>
</p>

<h1 align="center">graphemely</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/@kwy404/graphemely"><img src="https://img.shields.io/npm/v/@kwy404/graphemely?color=7B6CF6&label=npm" alt="npmのバージョン" height="20"></a>
  <a href="https://github.com/kwy404/graphemely/actions/workflows/ci.yml"><img src="https://github.com/kwy404/graphemely/actions/workflows/ci.yml/badge.svg" alt="CIの状態" height="20"></a>
  <a href="https://github.com/kwy404/graphemely/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-22A06B" alt="MITライセンス" height="20"></a>
</p>

JavaScriptの文字列はUTF-16のコード単位を数えるので、絵文字の`length`は2、8、14になることがあり、`str.slice(0, n)`は絵文字を途中で切ってしまうことがあります。**graphemely**は、書記素クラスタ、つまり人が実際に目にする文字の単位でテキストを数えて切ります。国旗、肌の色、家族の絵文字、キーキャップ、アクセント、ハングル、タイ文字、デーヴァナーガリーは、いつも1文字のままです。

小さく(gzipで約2kB)、依存はなく、ESM、CommonJS、TypeScriptの型を同梱しています。[ライブデモ](https://kwy404.github.io/graphemely/ja/)に自分の文字列を貼り付けて、違いを確かめてください。

```js
import { length, slice, truncate, truncateBytes, measure } from '@kwy404/graphemely';

const family = '\u{1F468}\u{200D}\u{1F469}\u{200D}\u{1F467}'; // 男性、女性、女の子を幅ゼロの結合子でつないだもの
const str = 'Hi' + family + '!';

str.length;            // 11
length(str);           // 4、人が見る文字数
str.slice(0, 3);       // 'Hi\uD83D'、絵文字の半分
slice(str, 0, 3);      // 'Hi' + family
truncate(str, 3);      // 'Hi\u{2026}'
truncateBytes(str, 8); // 'Hi\u{2026}'、UTF-8で8バイトまで。文字の途中では切らない
measure(str);          // { graphemes: 4, codePoints: 8, codeUnits: 11, bytes: 21 }
```

このREADMEの絵文字は、どこでも同じように読めるよう、`\u{1F680}`のようなエスケープで書いています。自分のコードでは、そのまま入力できます。

## インストール

```sh
npm install @kwy404/graphemely
```

Denoでは`npm:@kwy404/graphemely`からインポートします。CommonJSでは`const { truncate } = require('@kwy404/graphemely')`を使います。

## API

どの関数も[Unicode UAX #29](https://unicode.org/reports/tr29/)で定義された書記素クラスタで数え、`str`が文字列でなければ`TypeError`を投げます。標準のメソッドが負のインデックスを受け付ける場面では、同じように使えます。

| 関数 | 戻り値 | 置き換え対象 |
| --- | --- | --- |
| `graphemes(str)` | `string[]` | `str.split('')`、`[...str]` |
| `length(str)`、`count(str)` | `number` | `str.length` |
| `measure(str)` | `{ graphemes, codePoints, codeUnits, bytes }` | 各単位を手で数える処理 |
| `slice(str, start?, end?)` | `string` | `str.slice`、`str.substring` |
| `at(str, index)` | `string \| undefined` | `str.at`、`str[i]` |
| `splitAt(str, index)` | `[string, string]` | 2回のslice |
| `truncate(str, maxLength, options?)` | `string` | `str.slice(0, n) + '...'` |
| `truncateBytes(str, maxBytes, options?)` | `string` | エンコード後のバッファを手で切る処理 |
| `reverse(str)` | `string` | `str.split('').reverse().join('')` |
| `padStart(str, length, pad?)`、`padEnd(...)` | `string` | `str.padStart`、`str.padEnd` |
| `wrap(str, width, { hard }?)` | `string[]` | 手書きの折り返し処理 |
| `isWellFormed(str)`、`toWellFormed(str)` | `boolean`、`string` | ES2024のメソッドを、どの実行環境でも |

### truncate

`truncate(str, maxLength, options)`は、テキストを最大`maxLength`個の書記素まで短くします。省略記号も上限に含まれるので、結果は必ず収まります。

| オプション | 既定値 | 動作 |
| --- | --- | --- |
| `ellipsis` | `'\u{2026}'`(1文字) | 切った箇所に付けます。 |
| `wordBoundary` | `false` | 収まる場合、単語の途中ではなくスペースで切ります。 |
| `position` | `'end'` | `'start'`はテキストの末尾を残し、`'middle'`は両端を残します。 |

```js
truncate('Hello world', 8);                                       // 'Hello w\u{2026}'
truncate('Hello world', 8, { wordBoundary: true });               // 'Hello\u{2026}'
truncate('Hello world', 8, { ellipsis: '...' });                  // 'Hello...'
truncate('vacation-photo-0042.jpeg', 15, { position: 'middle' }); // 'vacatio\u{2026}42.jpeg'
```

### truncateBytes

`truncateBytes(str, maxBytes, options)`は、データベースの列、HTTPヘッダー、プッシュ通知のペイロードなど、UTF-8のバイト数で上限が決まる場面向けの`truncate`です。エンコード後のサイズを`maxBytes`以下に保ち、書記素のあいだだけで切り、省略記号もバイト数に含めて数えます。孤立したサロゲートは、エンコードされる置換文字と同じ3バイトとして数えます。省略記号だけでも収まらない場合は、省略記号なしで切ります。

```js
truncateBytes('Hello world', 8);                            // 'Hello\u{2026}'、5 + 3バイト
truncateBytes('caf\u{E9} au lait', 7, { ellipsis: '...' }); // 'caf...'
truncateBytes('Hi ' + family, 10);                          // 'Hi \u{2026}'、家族は18バイト必要
```

### measure

`measure(str)`は、文字列のサイズをすべての単位でまとめて返します。フォームの上限は多くの場合、書記素で考えますが、データベースやAPIはバイト数やUTF-16のコード単位で数えることがよくあります。

```js
measure('Hi \u{1F44B}\u{1F3FD}'); // { graphemes: 4, codePoints: 5, codeUnits: 7, bytes: 11 }
```

### wrap、pad、整形式のテキスト

```js
wrap('the quick brown fox', 10);   // ['the quick', 'brown fox']
padStart('\u{1F600}', 3);          // '  \u{1F600}'、str.padStartなら空白は1つだけ
toWellFormed('ok\uD83D');          // 'ok\u{FFFD}'
```

[ドキュメントサイト](https://kwy404.github.io/graphemely/ja/#api)には、詳しいリファレンスと4本の短いガイドがあります。[テキストを省略する](https://kwy404.github.io/graphemely/ja/truncate-string-with-emoji.html)、[文字数を数える](https://kwy404.github.io/graphemely/ja/string-length-emoji.html)、[テキストを文字に分割する](https://kwy404.github.io/graphemely/ja/split-string-into-characters.html)、[孤立したサロゲート](https://kwy404.github.io/graphemely/ja/lone-surrogates.html)です。

## ESLintプラグイン

パッケージには、既存のプロジェクトにある安全でない文字列処理を見つける3つのESLintルール(Flat config、ESLint 8.57以降)が含まれています。ESLintは任意のpeer dependencyです。

```js
// eslint.config.js
import graphemely from '@kwy404/graphemely/eslint-plugin';

export default [graphemely.configs.recommended];
```

| ルール | 検出するもの |
| --- | --- |
| [`no-unsafe-string-split`](https://github.com/kwy404/graphemely/blob/main/docs/rules/no-unsafe-string-split.md) | `str.split('')` |
| [`no-unsafe-reverse`](https://github.com/kwy404/graphemely/blob/main/docs/rules/no-unsafe-reverse.md) | `str.split('').reverse()`と`[...str].reverse().join('')` |
| [`prefer-graphemely-truncate`](https://github.com/kwy404/graphemely/blob/main/docs/rules/prefer-graphemely-truncate.md) | `str.slice(0, n) + '...'`とその類似の書き方 |

3つとも、`configs.recommended`では警告です。

## 対応環境

graphemelyは、Node.js 18以降、Chrome、Edge 87以降、Safari 14.1以降、Firefox 125以降、Deno、Bunで`Intl.Segmenter`を使います。それ以外の環境では、実際に重要なUAX #29のルールに従う内蔵の代替実装を使います。代替実装では、まれなPrependルールとUnicode 15.1のインド系文字の結合ルールを省いているため、一部のデーヴァナーガリーの合字は2つの書記素として数えられることがあります。出力はES2020で、パッケージは`sideEffects: false`としているので、バンドラーはインポートしたものだけを残します。正確な数値は`npm run size`で確認できます。

## ウェブサイト

[ドキュメントサイト](https://kwy404.github.io/graphemely/ja/)は、英語、ポルトガル語、スペイン語、日本語で読めます。実際のライブラリをブラウザで動かします。裁ち台にテキストを貼り付け、テキストラボで測り、コードを編集してESLintルールの反応を確かめられます。スタイルは[Monsoon](https://kwy404.github.io/monsoon/)、対話部分は[Voodoo.js](https://kwy404.github.io/Voodoo.js/)、アイコンは[glyphfox](https://kwy404.github.io/glyphfox/)で作っています。再生成するには`npm run docs:build`を実行します。

## コントリビュート

IssueとPull Requestを歓迎します。[CONTRIBUTING.md](https://github.com/kwy404/graphemely/blob/main/CONTRIBUTING.md)を参照してください。

```sh
npm install
npm test
npm run lint
npm run typecheck
```

## kwy404のほかのプロジェクト

- [Monsoon](https://kwy404.github.io/monsoon/): ビルド不要、1ファイルのユーティリティファーストCSS。
- [Voodoo.js](https://kwy404.github.io/Voodoo.js/): HTMLファーストのJavaScriptフレームワーク。
- [breakhound](https://kwy404.github.io/breakhound/): テストなしで、あらゆるJavaScript、TypeScriptライブラリのバグを見つける。
- [vueleap](https://kwy404.github.io/vueleap/): Vue 2からVue 3へ、コマンド1つで移行。
- [numberparrot](https://kwy404.github.io/numberparrot/): 各国の表記の数値や金額の文字列を、数値に戻す。
- [edgegoat](https://kwy404.github.io/edgegoat/): タイムゾーン、Unicode、NaN、URLなどのエッジケースのテスト入力。
- [cookieowl](https://kwy404.github.io/cookieowl/): トラッカーを本当にブロックする、LGPDとGDPR対応のCookie同意。
- [installkite](https://kwy404.github.io/installkite/): どんなサイトもインストール可能でオフライン対応に。
- [a11ymedic](https://kwy404.github.io/a11ymedic/): 問題ごとに説明し、修正方法を示すアクセシビリティチェッカー。
- [fontsketch](https://kwy404.github.io/fontsketch/): 手書き文字をブラウザ上でフォントに変換。
- [kastor](https://kwy404.github.io/kastor/): ほぼすべてのデータベースに対応するTypeScript ORM。

## 作者

Alexandre Kohler ([GitHub](https://github.com/kwy404)、[LinkedIn](https://www.linkedin.com/in/alexandre-silva-173687256/))が作りました。

## ライセンス

[MIT](https://github.com/kwy404/graphemely/blob/main/LICENSE) © 2026 [Alexandre Kohler](https://github.com/kwy404)。マスコットのジェムとアートワークも同じライセンスです。

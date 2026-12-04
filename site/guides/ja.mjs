// 4つのガイドの日本語版です。スラッグ、セクション、質問、コードブロックは
// 英語版(en.mjs)から取り込みます。コードブロックはそこから読み込むので、
// ずれることはありません。残りはnode scripts/check-i18n.mjsで確認します。
import { GUIDES as EN } from './en.mjs';

const pre = (g, s, k) => [...EN[g].sections[s][2].matchAll(/<pre[\s\S]*?<\/pre>/g)][k][0];
const NOTE = '<p>コード例の絵文字は、たとえば男性なら<code>\\u{1F468}</code>のように、JavaScriptのエスケープで書いています。自分のコードでは、絵文字をそのまま入力できます。</p>';

export const GUIDES = [
  {
    slug: EN[0].slug,
    nav: '省略',
    card: 'テキストを省略する',
    cardText: '文字の途中で切らずに、省略記号付きで文字列を短くします。',
    title: '絵文字を壊さずJavaScriptで文字列を省略する方法',
    description: '絵文字、国旗、アクセントを途中で切らずに、文字列を固定の長さまで省略記号付きで短くします。graphemelyでそのままコピーして使えます。',
    h1: '文字を切らずにテキストを省略する',
    lede: 'graphemelyの<code>truncate(str, maxLength)</code>を使います。人が実際に見る文字である書記素クラスタで数えるので、絵文字、国旗、肌の色、アクセント付きの文字を途中で切ることはありません。省略記号も上限に含まれるので、結果は必ず収まります。',
    minutes: 3,
    figure: 'truncate',
    figCaption: 'はさみが2つのクラスタのあいだの糸を切ります。3文字と省略記号が残り、残りはまるごと落ちます。',
    quote: '省略記号も上限に含まれるので、結果は必ず使える幅に収まります。',
    sections: [
      ['fix', '解決策(コピーして使えます)', `${NOTE}\n${pre(0, 0, 0)}`],
      [
        'why',
        "str.slice(0, n) + '...'が絵文字を壊す理由",
        `<p>JavaScriptの文字列はUTF-16のコード単位の並びです。<code>slice</code>、<code>substring</code>、<code>substr</code>はコード単位で数えますが、ほとんどの絵文字は2つのコード単位(サロゲートペア)を使い、多くは複数のコードポイントから組み立てられています。3人家族は8コード単位、国旗は4、肌の色付きのサムズアップは4です。途中の位置で切ると、絵文字の半分が残ります。</p>
<div class="gx-pair">
<div><p class="gx-pair-tag is-bad">壊れる: 標準のslice</p>
${pre(0, 1, 0)}</div>
<div><p class="gx-pair-tag is-ok">直った: graphemely</p>
${pre(0, 1, 1)}</div>
</div>
<p>残った<code>&#92;uD83D</code>は孤立したサロゲートです。置換用の四角で表示され、<code>encodeURIComponent</code>は<code>URIError</code>を投げ、UTF-8を検証するAPIには拒否されることがあります。<a href="lone-surrogates.html">孤立したサロゲート</a>を参照してください。</p>`,
      ],
      [
        'options',
        'オプション',
        `<table class="gx-table"><thead><tr><th scope="col">オプション</th><th scope="col">既定値</th><th scope="col">動作</th></tr></thead><tbody>
<tr><th scope="row"><code>ellipsis</code></th><td><code>'…'</code></td><td>文字列を切ったときに付ける文字列。既定では1文字です。<code>maxLength</code>に含まれます。</td></tr>
<tr><th scope="row"><code>wordBoundary</code></th><td><code>false</code></td><td>単語の途中ではなく、収まる最後のスペースで切り、末尾のスペースを取り除きます。とても長い単語が1つだけの場合は、そのまま切ります。</td></tr>
<tr><th scope="row"><code>position</code></th><td><code>'end'</code></td><td>切る位置です。<code>'end'</code>は先頭を残し、<code>'start'</code>は末尾を残し、<code>'middle'</code>は両端を残します。ファイル名やパスに向いています。</td></tr>
</tbody></table>
<p>省略記号を入れると本文の余地がなくなる場合は、省略記号なしで<code>maxLength</code>個の書記素に切ります。負の値や<code>NaN</code>を上限にすると<code>RangeError</code>を投げます。</p>`,
      ],
      [
        'bytes',
        'バイト数の上限で省略する',
        `<p>上限がバイト数で決まっていることもあります。データベースの列、HTTPヘッダー、プッシュ通知のペイロードなどです。エンコード後のバイトで切ると文字の半分が残ることがあり、コード単位で切るとバイト数を守れません。<code>truncateBytes(str, maxBytes)</code>はUTF-8のサイズを上限以下に保ち、文字と文字のあいだだけで切ります。省略記号も上限に含まれます。</p>
${pre(0, 3, 0)}`,
      ],
      [
        'without',
        'ライブラリなしで',
        `<p>最近の実行環境には<code>Intl.Segmenter</code>があり、graphemelyも内部で使っています。手書きの最小版は次のとおりです。</p>
${pre(0, 4, 0)}
<p>動きますが、<code>Intl.Segmenter</code>のない環境、単語境界、複数文字の省略記号、バイト数の上限、不正な入力には対応していません。graphemelyは、<code>truncate</code>だけをインポートした場合のgzip後で約1.5kBでこれらに対応します。</p>`,
      ],
    ],
    faq: [
      ['truncateは省略記号も上限に含めますか。', 'はい。truncate(str, 10)は省略記号を含めて最大10文字を返すので、結果は必ず収まります。'],
      ['バイト数に上限があるデータベースの列向けにテキストを省略するには。', 'truncateBytes(str, maxBytes)を使います。UTF-8のサイズを上限以下に保ち、文字と文字のあいだだけで切ります。'],
    ],
  },
  {
    slug: EN[1].slug,
    nav: '長さ',
    card: '文字数を数える',
    cardText: '絵文字のlengthが2になる理由と、人が見る文字数の数え方。',
    title: '絵文字を含むJavaScript文字列の長さ: 見たままを数える',
    description: 'JavaScriptで絵文字のlengthが2以上になる理由と、コード単位ではなく書記素クラスタで人が見る文字数を数える方法を説明します。',
    h1: '文字数を数える',
    lede: '<code>String.prototype.length</code>が数えているのは文字ではなく、UTF-16のコード単位だからです。ほとんどの絵文字は2つのコード単位を使い、多くは複数のコードポイントの連なりです。人が見る文字数を数えるには、graphemelyの<code>length(str)</code>で書記素クラスタを数えます。',
    minutes: 2,
    figure: 'length',
    figCaption: '家族の絵文字を3通りに測ると、書記素1つ、コードポイント5個、UTF-16コード単位8個になります。',
    quote: '3人家族は、コード単位8個、コードポイント5個、そして1文字です。',
    sections: [
      ['fix', '解決策(コピーして使えます)', `${NOTE}\n${pre(1, 0, 0)}`],
      [
        'what',
        '.lengthが実際に測っているもの',
        `<table class="gx-table"><thead><tr><th scope="col">テキスト(説明)</th><th scope="col"><code>.length</code></th><th scope="col"><code>[...str].length</code></th><th scope="col"><code>length(str)</code></th></tr></thead><tbody>
<tr><th scope="row">文字a</th><td>1</td><td>1</td><td>1</td></tr>
<tr><th scope="row">結合アキュートアクセント付きのe</th><td>2</td><td>2</td><td>1</td></tr>
<tr><th scope="row">にっこり顔の絵文字</th><td>2</td><td>1</td><td>1</td></tr>
<tr><th scope="row">肌の色付きのサムズアップ</th><td>4</td><td>2</td><td>1</td></tr>
<tr><th scope="row">ブラジルの国旗(2つの地域指示記号)</th><td>4</td><td>2</td><td>1</td></tr>
<tr><th scope="row">数字の1のキーキャップ</th><td>3</td><td>3</td><td>1</td></tr>
<tr><th scope="row">家族: 男性、女性、女の子を幅ゼロの結合子でつないだもの</th><td>8</td><td>5</td><td>1</td></tr>
<tr><th scope="row">イングランドの国旗(タグシーケンス)</th><td>14</td><td>7</td><td>1</td></tr>
</tbody></table>
<p>スプレッド演算子と<code>Array.from</code>はコードポイント単位で反復するので、サロゲートペアの問題は解消しますが、連なりの各部分を数えてしまいます。ユーザーが見る文字数と一致するのは、UnicodeのUAX #29で定義された書記素の分割だけです。</p>`,
      ],
      [
        'bites',
        '実際のコードで困る場面',
        `<ul>
<li>入力欄の文字数カウンターが、ユーザーが入力した内容と合わない。</li>
<li>「ユーザー名は20文字以内」のような検証が、絵文字やアクセントを含む短い名前を拒否する。</li>
<li>パディングを<code>.length</code>で計算している固定幅のレイアウトや表。graphemelyの<code>padStart</code>と<code>padEnd</code>を参照してください。</li>
</ul>
<p>データベースの列サイズなど、上限があえてバイト数やコード単位で決められている場合もあります。<code>measure(str)</code>を使うと書記素、コードポイント、UTF-16単位、UTF-8バイトを1回で取得でき、<code>truncateBytes</code>でバイト数の上限に合わせて切れます。人が読むものには<code>length(str)</code>を使ってください。</p>
${pre(1, 2, 0)}`,
      ],
    ],
    faq: [
      ['JavaScriptで絵文字の長さが2になるのはなぜですか。', 'ほとんどの絵文字は基本多言語面の外にあり、UTF-16ではサロゲートペアとして保存され、.lengthはコード単位を数えます。家族や国旗のような連なりはさらに多くを使います。'],
      ['文字列のバイト数を取得するには。', 'measure(str).bytesを使います。UTF-8でのサイズを返し、new TextEncoder().encode(str).lengthと一致します。'],
    ],
  },
  {
    slug: EN[2].slug,
    nav: '分割',
    card: 'テキストを文字に分割する',
    cardText: 'コード単位でもコードポイントでもなく、見えている文字で分割します。',
    title: 'JavaScriptで文字列を文字に分割する、絵文字対応の方法',
    description: 'split("")、スプレッド演算子、書記素クラスタの違いと、人が見る文字の単位でテキストを分割するにはどれを使うべきかを説明します。',
    h1: 'テキストを文字に分割する',
    lede: '<code>split(\'\')</code>はUTF-16のコード単位を、<code>[...str]</code>はコードポイントを返します。どちらも人が「文字」と呼ぶものとは一致しません。graphemelyの<code>graphemes(str)</code>は書記素クラスタで分割します。',
    minutes: 2,
    figure: 'split',
    figCaption: '糸に通したビーズのようなコードポイント。graphemes(str)はクラスタのあいだの糸だけを切ります。',
    quote: '文字とは、人が指でさせるもののことです。',
    sections: [
      ['fix', '解決策(コピーして使えます)', `${NOTE}\n${pre(2, 0, 0)}`],
      [
        'compare',
        '3つの分割方法の比較',
        `<table class="gx-table"><thead><tr><th scope="col">方法</th><th scope="col">単位</th><th scope="col">肌の色付きのサムズアップは次のようになる</th></tr></thead><tbody>
<tr><th scope="row"><code>str.split('')</code></th><td>UTF-16コード単位</td><td>壊れた4つの断片(孤立したサロゲート)</td></tr>
<tr><th scope="row"><code>[...str]</code>、<code>Array.from(str)</code></th><td>コードポイント</td><td>2つの断片: サムズアップと、孤立した肌の色の見本</td></tr>
<tr><th scope="row"><code>graphemes(str)</code></th><td>書記素クラスタ</td><td>表示どおりの1つの断片</td></tr>
</tbody></table>`,
      ],
      [
        'segmenter',
        'Intl.Segmenterを直接使う',
        `<p>最近の実行環境には<code>Intl.Segmenter</code>が含まれており、graphemelyも利用できるときはそれを使います。直接使う場合は次のとおりです。</p>
${pre(2, 2, 0)}
<p>graphemelyは、ふつうのASCIIとLatin-1のテキスト向けの高速な経路、<code>Intl.Segmenter</code>のない環境向けの内蔵の代替実装、そして次によく必要になる操作(<code>truncate</code>、<code>slice</code>、<code>reverse</code>、<code>pad</code>、<code>wrap</code>)を加えています。</p>`,
      ],
    ],
    faq: [
      ["str.split('')が絵文字を壊すのはなぜですか。", 'UTF-16のコード単位で分割するためです。絵文字は2つ以上のコード単位を使うので、断片が孤立したサロゲートになります。'],
      ['コードポイントと書記素の違いは何ですか。', 'コードポイントはUnicodeの値1つです。書記素クラスタは、アクセント付きの文字や家族の絵文字のように、1つ以上のコードポイントが1文字として表示されるものです。'],
    ],
  },
  {
    slug: EN[3].slug,
    nav: 'サロゲート',
    card: '孤立したサロゲート',
    cardText: '絵文字の壊れた半分を見つけて直します。',
    title: 'JavaScriptの孤立したサロゲート: 検出と修復',
    description: '孤立したサロゲートとは何か、encodeURIComponentやAPIで起きるエラー、isWellFormedとtoWellFormedで検出して直す方法を説明します。',
    h1: '孤立したサロゲート',
    lede: '孤立したサロゲートは、文字列をコード単位で切ったときに残る、絵文字(または基本多言語面の外にある文字)の半分です。<code>isWellFormed(str)</code>で検出し、<code>toWellFormed(str)</code>でU+FFFDに置き換えます。',
    minutes: 2,
    figure: 'surrogates',
    figCaption: 'UTF-16の2つの半分に裂けた絵文字と、それを直す置換文字。',
    quote: '絵文字の半分は、小さな絵文字ではありません。不正なテキストです。',
    sections: [
      ['fix', '解決策(コピーして使えます)', `${NOTE}\n${pre(3, 0, 0)}`],
      [
        'problem',
        '孤立したサロゲートが問題になる理由',
        `<ul>
<li><code>encodeURIComponent</code>は<code>URIError: URI malformed</code>を投げます。</li>
<li><code>TextEncoder</code>やほとんどのUTF-8エンコーダーは、黙ってU+FFFDに置き換えるので、サーバーに届くまでにデータが変わります。</li>
<li>不正なUTF-8として、リクエストを拒否するAPIやデータベースがあります。</li>
<li>置換用の四角や、ひし形の中の疑問符として表示されます。</li>
</ul>`,
      ],
      [
        'where',
        '発生する原因',
        '<p>ほとんどの場合、コード単位のインデックスでテキストを切ることが原因です。<code>str.slice(0, n)</code>、<code>str.substring</code>、<code>str[i]</code>、<code>str.split(\'\')</code>、入力欄の最大文字数の制限などです。根本的な解決策は、<code>truncate</code>や<code>slice</code>で書記素クラスタ単位に切り、そもそも発生させないことです。<code>toWellFormed</code>は、すでに壊れてしまったデータのための安全網です。</p>',
      ],
      [
        'native',
        '標準のメソッド',
        '<p>ES2024で<code>String.prototype.isWellFormed</code>と<code>toWellFormed</code>が追加されました。Node 18や古いブラウザにはありません。graphemelyのバージョンは同じ動作で、どこでも使えます。</p>',
      ],
    ],
    faq: [
      ['孤立したサロゲートとは何ですか。', 'UTF-16のサロゲートペアの片方です。ほとんどの絵文字のように基本多言語面の外にある文字は2つのコード単位で保存され、その間で切ると片方だけが残ります。'],
      ['文字列から孤立したサロゲートを取り除くには。', 'toWellFormed(str)を呼ぶと、それぞれがU+FFFDに置き換わります。そもそも発生させないためには、String.prototype.sliceではなくtruncateやsliceでテキストを切ってください。'],
    ],
  },
];

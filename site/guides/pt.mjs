// Texto em português dos quatro guias. Slugs, seções, perguntas e blocos de
// código vêm do inglês (en.mjs): os blocos de código são lidos de lá, para que
// nunca saiam de sincronia. node scripts/check-i18n.mjs confere o resto.
import { GUIDES as EN } from './en.mjs';

const pre = (g, s, k) => [...EN[g].sections[s][2].matchAll(/<pre[\s\S]*?<\/pre>/g)][k][0];
const NOTE = '<p>Os emoji nos exemplos de código são escritos como escapes do JavaScript, por exemplo <code>\\u{1F468}</code> para um homem. No seu código você pode digitar o emoji diretamente.</p>';

export const GUIDES = [
  {
    slug: EN[0].slug,
    nav: 'Truncar',
    card: 'Truncar texto',
    cardText: 'Encurte um texto com reticências, nunca no meio de um caractere.',
    title: 'Truncar string em JavaScript sem quebrar emoji',
    description: 'Encurte uma string para um tamanho fixo com reticências, sem partir ao meio um emoji, uma bandeira ou um acento. Código para copiar com o graphemely.',
    h1: 'Truncar texto sem cortar caracteres',
    lede: 'Use <code>truncate(str, maxLength)</code> do graphemely. Ele conta clusters de grafema, os caracteres que a pessoa realmente vê, então nunca parte ao meio um emoji, uma bandeira, um tom de pele ou uma letra acentuada. As reticências entram na conta do limite, então o resultado sempre cabe.',
    minutes: 3,
    figure: 'truncate',
    figCaption: 'A tesoura corta o fio entre dois clusters. Três caracteres e as reticências ficam, o resto cai inteiro.',
    quote: 'As reticências entram na conta do limite, então o resultado sempre cabe no espaço que você tem.',
    sections: [
      ['fix', 'A solução, para copiar e colar', `${NOTE}\n${pre(0, 0, 0)}`],
      [
        'why',
        "Por que str.slice(0, n) + '...' quebra emoji",
        `<p>Strings JavaScript são sequências de unidades de código UTF-16. <code>slice</code>, <code>substring</code> e <code>substr</code> contam unidades de código, mas a maioria dos emoji usa duas (um par substituto), e muitos são montados com vários code points: uma família de três tem 8 unidades de código, uma bandeira tem 4, um joinha com tom de pele tem 4. Cortar no índice errado deixa meio emoji para trás.</p>
<div class="gx-pair">
<div><p class="gx-pair-tag is-bad">Quebrado: slice nativo</p>
${pre(0, 1, 0)}</div>
<div><p class="gx-pair-tag is-ok">Corrigido: graphemely</p>
${pre(0, 1, 1)}</div>
</div>
<p>O <code>&#92;uD83D</code> que sobra é um substituto solto. Ele aparece como um quadrado de substituição, faz o <code>encodeURIComponent</code> lançar um <code>URIError</code> e pode ser rejeitado por APIs que validam UTF-8. Veja <a href="lone-surrogates.html">substitutos soltos</a>.</p>`,
      ],
      [
        'options',
        'Opções',
        `<table class="gx-table"><thead><tr><th scope="col">Opção</th><th scope="col">Padrão</th><th scope="col">O que faz</th></tr></thead><tbody>
<tr><th scope="row"><code>ellipsis</code></th><td><code>'…'</code></td><td>Texto acrescentado quando a string é cortada. Por padrão, um único caractere. Conta para o <code>maxLength</code>.</td></tr>
<tr><th scope="row"><code>wordBoundary</code></th><td><code>false</code></td><td>Corta no último espaço que cabe em vez de no meio de uma palavra e remove os espaços do fim. Recorre a um corte seco quando há uma palavra muito longa.</td></tr>
<tr><th scope="row"><code>position</code></th><td><code>'end'</code></td><td>Onde cortar: <code>'end'</code> mantém o começo, <code>'start'</code> mantém o fim, <code>'middle'</code> mantém as duas pontas, o que combina com nomes de arquivo e caminhos.</td></tr>
</tbody></table>
<p>Se as reticências não deixam espaço para nenhum texto, a string é cortada em <code>maxLength</code> grafemas, sem reticências. Um limite negativo ou <code>NaN</code> lança um <code>RangeError</code>.</p>`,
      ],
      [
        'bytes',
        'Truncar em um limite de bytes',
        `<p>Alguns limites são em bytes: uma coluna de banco de dados, um cabeçalho HTTP, o payload de uma notificação push. Cortar os bytes codificados pode deixar meio caractere, e cortar por unidade de código não respeita o tamanho em bytes. <code>truncateBytes(str, maxBytes)</code> mantém o tamanho UTF-8 abaixo do limite e corta só entre caracteres. As reticências entram na conta do limite.</p>
${pre(0, 3, 0)}`,
      ],
      [
        'without',
        'Sem biblioteca',
        `<p>Os ambientes modernos têm o <code>Intl.Segmenter</code>, que o graphemely usa por baixo. A versão mínima feita à mão fica assim:</p>
${pre(0, 4, 0)}
<p>Funciona, mas não trata ambientes sem <code>Intl.Segmenter</code>, limites de palavra, reticências de vários caracteres, limites em bytes nem entradas inválidas. O graphemely trata, em cerca de 1,5 kB com gzip quando você importa só o <code>truncate</code>.</p>`,
      ],
    ],
    faq: [
      ['O truncate conta as reticências no limite?', 'Sim. truncate(str, 10) devolve no máximo 10 caracteres visíveis, incluindo as reticências, então o resultado sempre cabe.'],
      ['Como truncar um texto para uma coluna de banco limitada em bytes?', 'Use truncateBytes(str, maxBytes). Ele mantém o tamanho UTF-8 abaixo do limite e corta só entre caracteres.'],
    ],
  },
  {
    slug: EN[1].slug,
    nav: 'Tamanho',
    card: 'Contar caracteres',
    cardText: 'Por que um emoji pode ter length 2, e como contar o que as pessoas veem.',
    title: 'Length de string com emoji em JavaScript: conte o que se vê',
    description: 'Por que um emoji tem length 2 ou mais em JavaScript, e como contar os caracteres que as pessoas veem com clusters de grafema em vez de unidades de código.',
    h1: 'Contar caracteres',
    lede: 'Porque <code>String.prototype.length</code> conta unidades de código UTF-16, não caracteres. A maioria dos emoji precisa de duas unidades de código, e muitos são sequências de vários code points. Para contar o que a pessoa vê, conte clusters de grafema com <code>length(str)</code> do graphemely.',
    minutes: 2,
    figure: 'length',
    figCaption: 'Um emoji de família, medido de três jeitos: um grafema, cinco code points e oito unidades de código UTF-16.',
    quote: 'Uma família de três são oito unidades de código, cinco code points e um caractere.',
    sections: [
      ['fix', 'A solução, para copiar e colar', `${NOTE}\n${pre(1, 0, 0)}`],
      [
        'what',
        'O que o .length realmente mede',
        `<table class="gx-table"><thead><tr><th scope="col">Texto (descrito)</th><th scope="col"><code>.length</code></th><th scope="col"><code>[...str].length</code></th><th scope="col"><code>length(str)</code></th></tr></thead><tbody>
<tr><th scope="row">Letra a</th><td>1</td><td>1</td><td>1</td></tr>
<tr><th scope="row">e com acento agudo combinante</th><td>2</td><td>2</td><td>1</td></tr>
<tr><th scope="row">Emoji de rosto sorridente</th><td>2</td><td>1</td><td>1</td></tr>
<tr><th scope="row">Joinha com tom de pele</th><td>4</td><td>2</td><td>1</td></tr>
<tr><th scope="row">Bandeira do Brasil (dois indicadores regionais)</th><td>4</td><td>2</td><td>1</td></tr>
<tr><th scope="row">Tecla com o dígito um</th><td>3</td><td>3</td><td>1</td></tr>
<tr><th scope="row">Família: homem, mulher e menina com joiners de largura zero</th><td>8</td><td>5</td><td>1</td></tr>
<tr><th scope="row">Bandeira da Inglaterra (sequência de tags)</th><td>14</td><td>7</td><td>1</td></tr>
</tbody></table>
<p>O operador spread e o <code>Array.from</code> iteram por code point, o que resolve os pares substitutos, mas ainda conta cada parte de uma sequência. Só a segmentação por grafemas, como definida no UAX #29 do Unicode, bate com o que os usuários veem.</p>`,
      ],
      [
        'bites',
        'Onde isso morde em código de verdade',
        `<ul>
<li>Contadores de caracteres em campos de texto que discordam do que o usuário digitou.</li>
<li>Validações como "o nome de usuário deve ter no máximo 20 caracteres" que rejeitam nomes curtos com emoji ou acentos.</li>
<li>Layouts de largura fixa e tabelas em que o preenchimento é calculado com <code>.length</code>. Veja <code>padStart</code> e <code>padEnd</code> no graphemely.</li>
</ul>
<p>Note que alguns limites são definidos em bytes ou em unidades de código de propósito, por exemplo o tamanho de colunas de banco. Use <code>measure(str)</code> para obter grafemas, code points, unidades UTF-16 e bytes UTF-8 em uma chamada, e <code>truncateBytes</code> para cortar em um limite de bytes. Use <code>length(str)</code> para tudo o que uma pessoa lê.</p>
${pre(1, 2, 0)}`,
      ],
    ],
    faq: [
      ['Por que o length de um emoji é 2 em JavaScript?', 'A maioria dos emoji fica fora do Plano Multilíngue Básico, então o UTF-16 os guarda como um par substituto, e .length conta unidades de código. Sequências como famílias e bandeiras ocupam ainda mais.'],
      ['Como obter o número de bytes de uma string?', 'Use measure(str).bytes, que devolve o tamanho em UTF-8. É igual a new TextEncoder().encode(str).length.'],
    ],
  },
  {
    slug: EN[2].slug,
    nav: 'Dividir',
    card: 'Dividir texto em caracteres',
    cardText: 'Caracteres visíveis em vez de unidades de código ou code points.',
    title: 'Dividir string em caracteres em JS sem quebrar emoji',
    description: 'Como split(""), o operador spread e os clusters de grafema se diferenciam, e qual usar para dividir o texto nos caracteres que as pessoas veem.',
    h1: 'Dividir texto em caracteres',
    lede: 'O método <code>split(\'\')</code> devolve unidades de código UTF-16 e <code>[...str]</code> devolve code points. Nenhum dos dois bate com o que uma pessoa chama de caractere. <code>graphemes(str)</code> do graphemely divide em clusters de grafema.',
    minutes: 2,
    figure: 'split',
    figCaption: 'Code points enfiados como contas: graphemes(str) só corta o fio entre clusters.',
    quote: 'Um caractere é aquilo que uma pessoa apontaria com o dedo.',
    sections: [
      ['fix', 'A solução, para copiar e colar', `${NOTE}\n${pre(2, 0, 0)}`],
      [
        'compare',
        'Três jeitos de dividir, comparados',
        `<table class="gx-table"><thead><tr><th scope="col">Método</th><th scope="col">Unidade</th><th scope="col">Um joinha com tom de pele vira</th></tr></thead><tbody>
<tr><th scope="row"><code>str.split('')</code></th><td>Unidade de código UTF-16</td><td>4 pedaços quebrados (substitutos soltos)</td></tr>
<tr><th scope="row"><code>[...str]</code>, <code>Array.from(str)</code></th><td>Code point</td><td>2 pedaços: o joinha e depois uma amostra de tom de pele solta</td></tr>
<tr><th scope="row"><code>graphemes(str)</code></th><td>Cluster de grafema</td><td>1 pedaço, exatamente como é exibido</td></tr>
</tbody></table>`,
      ],
      [
        'segmenter',
        'Usando o Intl.Segmenter diretamente',
        `<p>Os ambientes modernos incluem o <code>Intl.Segmenter</code>, e o graphemely o usa quando ele está disponível. A versão direta é:</p>
${pre(2, 2, 0)}
<p>O graphemely acrescenta um caminho rápido para texto ASCII e Latin-1 simples, um fallback embutido para ambientes sem <code>Intl.Segmenter</code> e as operações de que você costuma precisar em seguida: <code>truncate</code>, <code>slice</code>, <code>reverse</code>, <code>pad</code> e <code>wrap</code>.</p>`,
      ],
    ],
    faq: [
      ["Por que str.split('') quebra emoji?", 'Ele divide por unidade de código UTF-16, e um emoji ocupa duas ou mais unidades, então os pedaços viram substitutos soltos.'],
      ['Qual a diferença entre um code point e um grafema?', 'Um code point é um valor Unicode. Um cluster de grafema é um ou mais code points mostrados como um único caractere, como uma letra com acento ou um emoji de família.'],
    ],
  },
  {
    slug: EN[3].slug,
    nav: 'Substitutos',
    card: 'Substitutos soltos',
    cardText: 'Encontre e conserte as metades quebradas de emoji.',
    title: 'Substitutos soltos em JavaScript: detecte e conserte',
    description: 'O que é um substituto solto, os erros que ele causa no encodeURIComponent e em APIs, e como detectar e consertar com isWellFormed e toWellFormed.',
    h1: 'Substitutos soltos',
    lede: 'Um substituto solto é a metade de um emoji (ou de qualquer caractere fora do Plano Multilíngue Básico) que sobra quando uma string é cortada por unidade de código. Detecte com <code>isWellFormed(str)</code> e troque por U+FFFD com <code>toWellFormed(str)</code>.',
    minutes: 2,
    figure: 'surrogates',
    figCaption: 'Um emoji rasgado nas suas duas metades UTF-16, e o caractere de substituição que o conserta.',
    quote: 'Meio emoji não é um emoji menor. É um texto inválido.',
    sections: [
      ['fix', 'A solução, para copiar e colar', `${NOTE}\n${pre(3, 0, 0)}`],
      [
        'problem',
        'Por que substitutos soltos são um problema',
        `<ul>
<li><code>encodeURIComponent</code> lança <code>URIError: URI malformed</code>.</li>
<li><code>TextEncoder</code> e a maioria dos codificadores UTF-8 os trocam em silêncio por U+FFFD, então os dados mudam no caminho até o servidor.</li>
<li>Algumas APIs e bancos de dados rejeitam a requisição por UTF-8 inválido.</li>
<li>Eles aparecem como um quadrado de substituição ou um ponto de interrogação em um losango.</li>
</ul>`,
      ],
      [
        'where',
        'De onde eles vêm',
        '<p>Quase sempre de cortar o texto por índices de unidade de código: <code>str.slice(0, n)</code>, <code>str.substring</code>, <code>str[i]</code>, <code>str.split(\'\')</code> ou um tamanho máximo imposto por um campo de entrada. A solução de verdade é cortar por cluster de grafema com <code>truncate</code> ou <code>slice</code>, para que eles nunca apareçam. O <code>toWellFormed</code> é a rede de segurança para dados que já estão quebrados.</p>',
      ],
      [
        'native',
        'Métodos nativos',
        '<p>O ES2024 acrescentou <code>String.prototype.isWellFormed</code> e <code>toWellFormed</code>. Eles não existem no Node 18 nem em navegadores antigos. As versões do graphemely se comportam do mesmo jeito e funcionam em qualquer lugar.</p>',
      ],
    ],
    faq: [
      ['O que é um substituto solto?', 'Metade de um par substituto UTF-16. Caracteres fora do Plano Multilíngue Básico, como a maioria dos emoji, são guardados como duas unidades de código, e cortar entre elas deixa uma sozinha.'],
      ['Como remover substitutos soltos de uma string?', 'Chame toWellFormed(str), que troca cada um por U+FFFD. Para não criá-los, corte o texto com truncate ou slice em vez de String.prototype.slice.'],
    ],
  },
];

// Texto en español de las cuatro guías. Los slugs, las secciones, las preguntas
// y los bloques de código vienen del inglés (en.mjs): los bloques de código se
// leen de allí para que nunca se desincronicen. node scripts/check-i18n.mjs
// comprueba el resto.
import { GUIDES as EN } from './en.mjs';

const pre = (g, s, k) => [...EN[g].sections[s][2].matchAll(/<pre[\s\S]*?<\/pre>/g)][k][0];
const NOTE = '<p>Los emoji de los ejemplos de código están escritos como escapes de JavaScript, por ejemplo <code>\\u{1F468}</code> para un hombre. En tu propio código puedes escribir el emoji directamente.</p>';

export const GUIDES = [
  {
    slug: EN[0].slug,
    nav: 'Truncar',
    card: 'Truncar texto',
    cardText: 'Acorta un texto con puntos suspensivos, nunca por la mitad de un carácter.',
    title: 'Truncar una string en JavaScript sin romper emoji',
    description: 'Acorta una string a una longitud fija con puntos suspensivos, sin partir por la mitad un emoji, una bandera o un acento. Código para copiar con graphemely.',
    h1: 'Truncar texto sin cortar caracteres',
    lede: 'Usa <code>truncate(str, maxLength)</code> de graphemely. Cuenta clústeres de grafemas, los caracteres que una persona realmente ve, así que nunca parte por la mitad un emoji, una bandera, un tono de piel o una letra con acento. Los puntos suspensivos cuentan para el límite, así que el resultado siempre cabe.',
    minutes: 3,
    figure: 'truncate',
    figCaption: 'Las tijeras cortan el hilo entre dos clústeres. Tres caracteres y los puntos suspensivos se quedan, el resto cae entero.',
    quote: 'Los puntos suspensivos cuentan para el límite, así que el resultado siempre cabe en el espacio que tienes.',
    sections: [
      ['fix', 'La solución, para copiar y pegar', `${NOTE}\n${pre(0, 0, 0)}`],
      [
        'why',
        "Por qué str.slice(0, n) + '...' rompe los emoji",
        `<p>Las strings de JavaScript son secuencias de unidades de código UTF-16. <code>slice</code>, <code>substring</code> y <code>substr</code> cuentan unidades de código, pero la mayoría de los emoji usan dos (un par sustituto), y muchos se forman con varios code points: una familia de tres tiene 8 unidades de código, una bandera tiene 4, un pulgar hacia arriba con tono de piel tiene 4. Cortar en el índice equivocado deja medio emoji atrás.</p>
<div class="gx-pair">
<div><p class="gx-pair-tag is-bad">Roto: slice nativo</p>
${pre(0, 1, 0)}</div>
<div><p class="gx-pair-tag is-ok">Arreglado: graphemely</p>
${pre(0, 1, 1)}</div>
</div>
<p>El <code>&#92;uD83D</code> que queda es un sustituto suelto. Se dibuja como un cuadro de reemplazo, hace que <code>encodeURIComponent</code> lance un <code>URIError</code> y puede ser rechazado por APIs que validan UTF-8. Mira <a href="lone-surrogates.html">sustitutos sueltos</a>.</p>`,
      ],
      [
        'options',
        'Opciones',
        `<table class="gx-table"><thead><tr><th scope="col">Opción</th><th scope="col">Por defecto</th><th scope="col">Qué hace</th></tr></thead><tbody>
<tr><th scope="row"><code>ellipsis</code></th><td><code>'…'</code></td><td>Texto que se añade cuando la string se corta. Por defecto, un solo carácter. Cuenta para <code>maxLength</code>.</td></tr>
<tr><th scope="row"><code>wordBoundary</code></th><td><code>false</code></td><td>Corta en el último espacio que cabe en lugar de a mitad de palabra y quita los espacios del final. Si hay una palabra muy larga, hace un corte seco.</td></tr>
<tr><th scope="row"><code>position</code></th><td><code>'end'</code></td><td>Dónde cortar: <code>'end'</code> conserva el principio, <code>'start'</code> conserva el final, <code>'middle'</code> conserva ambos extremos, lo que va bien para nombres de archivo y rutas.</td></tr>
</tbody></table>
<p>Si los puntos suspensivos no dejan espacio para ningún texto, la string se corta en <code>maxLength</code> grafemas sin puntos suspensivos. Un límite negativo o <code>NaN</code> lanza un <code>RangeError</code>.</p>`,
      ],
      [
        'bytes',
        'Truncar a un límite de bytes',
        `<p>Algunos límites son en bytes: una columna de base de datos, una cabecera HTTP, el payload de una notificación push. Cortar los bytes codificados puede dejar medio carácter, y cortar por unidad de código no respeta el tamaño en bytes. <code>truncateBytes(str, maxBytes)</code> mantiene el tamaño UTF-8 por debajo del límite y corta solo entre caracteres. Los puntos suspensivos cuentan para el límite.</p>
${pre(0, 3, 0)}`,
      ],
      [
        'without',
        'Sin librería',
        `<p>Los entornos modernos tienen <code>Intl.Segmenter</code>, que graphemely usa por debajo. La versión mínima escrita a mano es así:</p>
${pre(0, 4, 0)}
<p>Funciona, pero no cubre los entornos sin <code>Intl.Segmenter</code>, los límites de palabra, los puntos suspensivos de varios caracteres, los límites en bytes ni las entradas inválidas. graphemely sí, en unos 1,5 kB con gzip cuando solo importas <code>truncate</code>.</p>`,
      ],
    ],
    faq: [
      ['¿truncate cuenta los puntos suspensivos en el límite?', 'Sí. truncate(str, 10) devuelve como máximo 10 caracteres visibles, incluidos los puntos suspensivos, así que el resultado siempre cabe.'],
      ['¿Cómo trunco un texto para una columna de base de datos limitada en bytes?', 'Usa truncateBytes(str, maxBytes). Mantiene el tamaño UTF-8 por debajo del límite y corta solo entre caracteres.'],
    ],
  },
  {
    slug: EN[1].slug,
    nav: 'Longitud',
    card: 'Contar caracteres',
    cardText: 'Por qué un emoji puede tener length 2, y cómo contar lo que ve la gente.',
    title: 'Longitud de una string con emoji en JavaScript',
    description: 'Por qué un emoji tiene length 2 o más en JavaScript, y cómo contar los caracteres que ve la gente con clústeres de grafemas en lugar de unidades de código.',
    h1: 'Contar caracteres',
    lede: 'Porque <code>String.prototype.length</code> cuenta unidades de código UTF-16, no caracteres. La mayoría de los emoji necesitan dos unidades de código, y muchos son secuencias de varios code points. Para contar lo que ve una persona, cuenta clústeres de grafemas con <code>length(str)</code> de graphemely.',
    minutes: 2,
    figure: 'length',
    figCaption: 'Un emoji de familia, medido de tres formas: un grafema, cinco code points y ocho unidades de código UTF-16.',
    quote: 'Una familia de tres son ocho unidades de código, cinco code points y un carácter.',
    sections: [
      ['fix', 'La solución, para copiar y pegar', `${NOTE}\n${pre(1, 0, 0)}`],
      [
        'what',
        'Qué mide realmente .length',
        `<table class="gx-table"><thead><tr><th scope="col">Texto (descrito)</th><th scope="col"><code>.length</code></th><th scope="col"><code>[...str].length</code></th><th scope="col"><code>length(str)</code></th></tr></thead><tbody>
<tr><th scope="row">Letra a</th><td>1</td><td>1</td><td>1</td></tr>
<tr><th scope="row">e con acento agudo combinante</th><td>2</td><td>2</td><td>1</td></tr>
<tr><th scope="row">Emoji de cara sonriente</th><td>2</td><td>1</td><td>1</td></tr>
<tr><th scope="row">Pulgar hacia arriba con tono de piel</th><td>4</td><td>2</td><td>1</td></tr>
<tr><th scope="row">Bandera de Brasil (dos indicadores regionales)</th><td>4</td><td>2</td><td>1</td></tr>
<tr><th scope="row">Tecla con el dígito uno</th><td>3</td><td>3</td><td>1</td></tr>
<tr><th scope="row">Familia: hombre, mujer y niña con joiners de ancho cero</th><td>8</td><td>5</td><td>1</td></tr>
<tr><th scope="row">Bandera de Inglaterra (secuencia de etiquetas)</th><td>14</td><td>7</td><td>1</td></tr>
</tbody></table>
<p>El operador spread y <code>Array.from</code> iteran por code point, lo que arregla los pares sustitutos pero sigue contando cada parte de una secuencia. Solo la segmentación por grafemas, tal como la define el UAX #29 de Unicode, coincide con lo que ven los usuarios.</p>`,
      ],
      [
        'bites',
        'Dónde duele esto en código real',
        `<ul>
<li>Contadores de caracteres en campos de texto que no coinciden con lo que escribió el usuario.</li>
<li>Validaciones como "el nombre de usuario debe tener como máximo 20 caracteres" que rechazan nombres cortos con emoji o acentos.</li>
<li>Maquetaciones de ancho fijo y tablas donde el relleno se calcula con <code>.length</code>. Mira <code>padStart</code> y <code>padEnd</code> en graphemely.</li>
</ul>
<p>Ten en cuenta que algunos límites se definen en bytes o en unidades de código a propósito, por ejemplo el tamaño de las columnas de una base de datos. Usa <code>measure(str)</code> para obtener grafemas, code points, unidades UTF-16 y bytes UTF-8 en una llamada, y <code>truncateBytes</code> para cortar a un límite de bytes. Usa <code>length(str)</code> para todo lo que lee una persona.</p>
${pre(1, 2, 0)}`,
      ],
    ],
    faq: [
      ['¿Por qué el length de un emoji es 2 en JavaScript?', 'La mayoría de los emoji están fuera del Plano Multilingüe Básico, así que UTF-16 los guarda como un par sustituto, y .length cuenta unidades de código. Las secuencias como familias y banderas ocupan aún más.'],
      ['¿Cómo obtengo el número de bytes de una string?', 'Usa measure(str).bytes, que devuelve el tamaño en UTF-8. Coincide con new TextEncoder().encode(str).length.'],
    ],
  },
  {
    slug: EN[2].slug,
    nav: 'Dividir',
    card: 'Dividir texto en caracteres',
    cardText: 'Caracteres visibles en lugar de unidades de código o code points.',
    title: 'Dividir una string en caracteres sin romper emoji',
    description: 'En qué se diferencian split(""), el operador spread y los clústeres de grafemas, y cuál usar para dividir el texto en los caracteres que ve la gente.',
    h1: 'Dividir texto en caracteres',
    lede: 'El método <code>split(\'\')</code> te da unidades de código UTF-16 y <code>[...str]</code> te da code points. Ninguno coincide con lo que una persona llama carácter. <code>graphemes(str)</code> de graphemely divide en clústeres de grafemas.',
    minutes: 2,
    figure: 'split',
    figCaption: 'Code points ensartados como cuentas: graphemes(str) solo corta el hilo entre clústeres.',
    quote: 'Un carácter es lo que una persona señalaría con el dedo.',
    sections: [
      ['fix', 'La solución, para copiar y pegar', `${NOTE}\n${pre(2, 0, 0)}`],
      [
        'compare',
        'Tres formas de dividir, comparadas',
        `<table class="gx-table"><thead><tr><th scope="col">Método</th><th scope="col">Unidad</th><th scope="col">Un pulgar hacia arriba con tono de piel se convierte en</th></tr></thead><tbody>
<tr><th scope="row"><code>str.split('')</code></th><td>Unidad de código UTF-16</td><td>4 trozos rotos (sustitutos sueltos)</td></tr>
<tr><th scope="row"><code>[...str]</code>, <code>Array.from(str)</code></th><td>Code point</td><td>2 trozos: el pulgar y luego una muestra de tono de piel suelta</td></tr>
<tr><th scope="row"><code>graphemes(str)</code></th><td>Clúster de grafemas</td><td>1 trozo, exactamente como se muestra</td></tr>
</tbody></table>`,
      ],
      [
        'segmenter',
        'Usar Intl.Segmenter directamente',
        `<p>Los entornos modernos incluyen <code>Intl.Segmenter</code>, y graphemely lo usa cuando está disponible. La versión directa es:</p>
${pre(2, 2, 0)}
<p>graphemely añade una vía rápida para texto ASCII y Latin-1 simple, un respaldo integrado para entornos sin <code>Intl.Segmenter</code> y las operaciones que sueles necesitar después: <code>truncate</code>, <code>slice</code>, <code>reverse</code>, <code>pad</code> y <code>wrap</code>.</p>`,
      ],
    ],
    faq: [
      ["¿Por qué str.split('') rompe los emoji?", 'Divide por unidad de código UTF-16, y un emoji ocupa dos o más unidades, así que los trozos son sustitutos sueltos.'],
      ['¿Cuál es la diferencia entre un code point y un grafema?', 'Un code point es un valor de Unicode. Un clúster de grafemas es uno o más code points mostrados como un solo carácter, como una letra con acento o un emoji de familia.'],
    ],
  },
  {
    slug: EN[3].slug,
    nav: 'Sustitutos',
    card: 'Sustitutos sueltos',
    cardText: 'Encuentra y repara las mitades rotas de los emoji.',
    title: 'Sustitutos sueltos en JavaScript: detecta y repara',
    description: 'Qué es un sustituto suelto, los errores que causa en encodeURIComponent y en APIs, y cómo detectarlo y repararlo con isWellFormed y toWellFormed.',
    h1: 'Sustitutos sueltos',
    lede: 'Un sustituto suelto es la mitad de un emoji (o de cualquier carácter fuera del Plano Multilingüe Básico) que queda cuando una string se corta por unidad de código. Detéctalo con <code>isWellFormed(str)</code> y sustitúyelo por U+FFFD con <code>toWellFormed(str)</code>.',
    minutes: 2,
    figure: 'surrogates',
    figCaption: 'Un emoji partido en sus dos mitades UTF-16, y el carácter de reemplazo que lo repara.',
    quote: 'Medio emoji no es un emoji más pequeño. Es texto inválido.',
    sections: [
      ['fix', 'La solución, para copiar y pegar', `${NOTE}\n${pre(3, 0, 0)}`],
      [
        'problem',
        'Por qué los sustitutos sueltos son un problema',
        `<ul>
<li><code>encodeURIComponent</code> lanza <code>URIError: URI malformed</code>.</li>
<li><code>TextEncoder</code> y la mayoría de los codificadores UTF-8 los sustituyen en silencio por U+FFFD, así que los datos cambian de camino al servidor.</li>
<li>Algunas APIs y bases de datos rechazan la petición por UTF-8 inválido.</li>
<li>Se dibujan como un cuadro de reemplazo o un signo de interrogación dentro de un rombo.</li>
</ul>`,
      ],
      [
        'where',
        'De dónde vienen',
        '<p>Casi siempre de cortar el texto con índices de unidad de código: <code>str.slice(0, n)</code>, <code>str.substring</code>, <code>str[i]</code>, <code>str.split(\'\')</code> o una longitud máxima impuesta por un campo de entrada. La solución real es cortar por clúster de grafemas con <code>truncate</code> o <code>slice</code>, para que nunca aparezcan. <code>toWellFormed</code> es la red de seguridad para datos que ya están rotos.</p>',
      ],
      [
        'native',
        'Métodos nativos',
        '<p>ES2024 añadió <code>String.prototype.isWellFormed</code> y <code>toWellFormed</code>. No existen en Node 18 ni en navegadores antiguos. Las versiones de graphemely se comportan igual y funcionan en todas partes.</p>',
      ],
    ],
    faq: [
      ['¿Qué es un sustituto suelto?', 'La mitad de un par sustituto UTF-16. Los caracteres fuera del Plano Multilingüe Básico, como la mayoría de los emoji, se guardan como dos unidades de código, y cortar entre ellas deja una sola.'],
      ['¿Cómo quito los sustitutos sueltos de una string?', 'Llama a toWellFormed(str), que sustituye cada uno por U+FFFD. Para no crearlos, corta el texto con truncate o slice en lugar de String.prototype.slice.'],
    ],
  },
];

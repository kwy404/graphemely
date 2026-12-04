<p align="center">
  <a href="https://github.com/kwy404/graphemely/blob/main/README.md">English</a> | <a href="https://github.com/kwy404/graphemely/blob/main/i18n/README.pt-BR.md">Português (Brasil)</a> | <b>Español</b> | <a href="https://github.com/kwy404/graphemely/blob/main/i18n/README.ja.md">日本語</a>
</p>

<p align="center">
  <a href="https://kwy404.github.io/graphemely/es/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://cdn.jsdelivr.net/gh/kwy404/graphemely@main/assets/banner-dark.svg">
      <img src="https://cdn.jsdelivr.net/gh/kwy404/graphemely@main/assets/banner.svg" width="880" alt="Banner de graphemely: la gata Gem con un ovillo de lana. El str.slice nativo rompe un emoji de familia, el slice de graphemely mantiene el carácter entero.">
    </picture>
  </a>
</p>

<h1 align="center">graphemely</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/@kwy404/graphemely"><img src="https://img.shields.io/npm/v/@kwy404/graphemely?color=7B6CF6&label=npm" alt="versión en npm" height="20"></a>
  <a href="https://github.com/kwy404/graphemely/actions/workflows/ci.yml"><img src="https://github.com/kwy404/graphemely/actions/workflows/ci.yml/badge.svg" alt="estado del CI" height="20"></a>
  <a href="https://github.com/kwy404/graphemely/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-22A06B" alt="licencia MIT" height="20"></a>
</p>

Las strings de JavaScript cuentan unidades de código UTF-16, así que un emoji puede tener `length` 2, 8 o 14, y `str.slice(0, n)` puede partirlo por la mitad. **graphemely** cuenta y corta el texto por grafemas: los caracteres que la gente realmente ve. Las banderas, los tonos de piel, los emoji de familia, las teclas, los acentos, el hangul, el tailandés y el devanagari se quedan siempre enteros.

Es pequeño (unos 2 kB con gzip), no tiene dependencias e incluye ESM, CommonJS y tipos de TypeScript. Pega tu propio texto en la [demostración en vivo](https://kwy404.github.io/graphemely/es/) para ver la diferencia.

```js
import { length, slice, truncate, truncateBytes, measure } from '@kwy404/graphemely';

const familia = '\u{1F468}\u{200D}\u{1F469}\u{200D}\u{1F467}'; // hombre, mujer y niña unidos por zero width joiners
const str = 'Hola' + familia + '!';

str.length;            // 13
length(str);           // 6, lo que ve una persona
str.slice(0, 5);       // 'Hola\uD83D', medio emoji
slice(str, 0, 5);      // 'Hola' + familia
truncate(str, 5);      // 'Hola\u{2026}'
truncateBytes(str, 8); // 'Hola\u{2026}', corta en 8 bytes UTF-8, nunca dentro de un carácter
measure(str);          // { graphemes: 6, codePoints: 10, codeUnits: 13, bytes: 23 }
```

Los emoji de este README están escritos como escapes, por ejemplo `\u{1F680}`, para que los ejemplos se lean igual en todas partes. En tu código puedes escribirlos directamente.

## Instalación

```sh
npm install @kwy404/graphemely
```

En Deno, importa desde `npm:@kwy404/graphemely`. En CommonJS, usa `const { truncate } = require('@kwy404/graphemely')`.

## API

Todas las funciones cuentan en grafemas, tal como los define el [Unicode UAX #29](https://unicode.org/reports/tr29/), y lanzan un `TypeError` cuando `str` no es una string. Los índices aceptan valores negativos donde el método nativo los acepta.

| Función | Devuelve | Úsala en lugar de |
| --- | --- | --- |
| `graphemes(str)` | `string[]` | `str.split('')`, `[...str]` |
| `length(str)`, `count(str)` | `number` | `str.length` |
| `measure(str)` | `{ graphemes, codePoints, codeUnits, bytes }` | contar cada unidad a mano |
| `slice(str, start?, end?)` | `string` | `str.slice`, `str.substring` |
| `at(str, index)` | `string \| undefined` | `str.at`, `str[i]` |
| `splitAt(str, index)` | `[string, string]` | dos slices |
| `truncate(str, maxLength, options?)` | `string` | `str.slice(0, n) + '...'` |
| `truncateBytes(str, maxBytes, options?)` | `string` | cortar un buffer codificado a mano |
| `reverse(str)` | `string` | `str.split('').reverse().join('')` |
| `padStart(str, length, pad?)`, `padEnd(...)` | `string` | `str.padStart`, `str.padEnd` |
| `wrap(str, width, { hard }?)` | `string[]` | ajuste de línea hecho a mano |
| `isWellFormed(str)`, `toWellFormed(str)` | `boolean`, `string` | los métodos de ES2024, en cualquier runtime |

### truncate

`truncate(str, maxLength, options)` acorta el texto a como máximo `maxLength` grafemas. Los puntos suspensivos cuentan para el límite, así que el resultado siempre cabe.

| Opción | Por defecto | Qué hace |
| --- | --- | --- |
| `ellipsis` | `'\u{2026}'` (un carácter) | Se añade donde se cortó el texto. |
| `wordBoundary` | `false` | Corta en un espacio en lugar de a mitad de palabra, cuando cabe uno. |
| `position` | `'end'` | `'start'` conserva el final del texto, `'middle'` conserva ambos extremos. |

```js
truncate('Hello world', 8);                                       // 'Hello w\u{2026}'
truncate('Hello world', 8, { wordBoundary: true });               // 'Hello\u{2026}'
truncate('Hello world', 8, { ellipsis: '...' });                  // 'Hello...'
truncate('vacation-photo-0042.jpeg', 15, { position: 'middle' }); // 'vacatio\u{2026}42.jpeg'
```

### truncateBytes

`truncateBytes(str, maxBytes, options)` es `truncate` para límites en bytes UTF-8, como las columnas de una base de datos, las cabeceras HTTP y los payloads de push. Mantiene el tamaño codificado en `maxBytes` o menos, corta solo entre grafemas y cuenta los puntos suspensivos dentro del presupuesto. Un sustituto suelto cuenta como 3 bytes, el tamaño del carácter de reemplazo en el que se codifica. Si los puntos suspensivos solos no caben, el texto se corta sin ellos.

```js
truncateBytes('Hello world', 8);                            // 'Hello\u{2026}', 5 + 3 bytes
truncateBytes('caf\u{E9} au lait', 7, { ellipsis: '...' }); // 'caf...'
truncateBytes('Hi ' + familia, 10);                         // 'Hi \u{2026}', la familia necesita 18 bytes
```

### measure

`measure(str)` devuelve el tamaño de una string en todas las unidades a la vez. Los límites de un formulario suelen referirse a grafemas, mientras que las bases de datos y las APIs a menudo cuentan bytes o unidades de código UTF-16.

```js
measure('Hi \u{1F44B}\u{1F3FD}'); // { graphemes: 4, codePoints: 5, codeUnits: 7, bytes: 11 }
```

### wrap, pad y texto bien formado

```js
wrap('the quick brown fox', 10);   // ['the quick', 'brown fox']
padStart('\u{1F600}', 3);          // '  \u{1F600}', dos espacios donde str.padStart añade uno
toWellFormed('ok\uD83D');          // 'ok\u{FFFD}'
```

El [sitio de documentación](https://kwy404.github.io/graphemely/es/#api) tiene la referencia completa y cuatro guías cortas: [truncar texto](https://kwy404.github.io/graphemely/es/truncate-string-with-emoji.html), [contar caracteres](https://kwy404.github.io/graphemely/es/string-length-emoji.html), [dividir texto en caracteres](https://kwy404.github.io/graphemely/es/split-string-into-characters.html) y [sustitutos sueltos](https://kwy404.github.io/graphemely/es/lone-surrogates.html).

## Plugin de ESLint

El paquete incluye tres reglas de ESLint (flat config, ESLint 8.57 o más reciente) que encuentran código de strings inseguro en un proyecto existente. ESLint es una peer dependency opcional.

```js
// eslint.config.js
import graphemely from '@kwy404/graphemely/eslint-plugin';

export default [graphemely.configs.recommended];
```

| Regla | Avisa de |
| --- | --- |
| [`no-unsafe-string-split`](https://github.com/kwy404/graphemely/blob/main/docs/rules/no-unsafe-string-split.md) | `str.split('')` |
| [`no-unsafe-reverse`](https://github.com/kwy404/graphemely/blob/main/docs/rules/no-unsafe-reverse.md) | `str.split('').reverse()` y `[...str].reverse().join('')` |
| [`prefer-graphemely-truncate`](https://github.com/kwy404/graphemely/blob/main/docs/rules/prefer-graphemely-truncate.md) | `str.slice(0, n) + '...'` y formas parecidas |

Las tres son advertencias en `configs.recommended`.

## Compatibilidad

graphemely usa `Intl.Segmenter` en Node.js 18 o más reciente, Chrome y Edge 87+, Safari 14.1+, Firefox 125+, Deno y Bun. En los demás entornos usa un respaldo integrado que sigue las reglas del UAX #29 que importan en la práctica. El respaldo omite la rara regla Prepend y la regla de conjuntos consonánticos índicos de Unicode 15.1, así que algunos conjuntos del devanagari pueden contar como dos grafemas allí. La salida es ES2020 y el paquete está marcado como `sideEffects: false`, así que los bundlers conservan solo lo que importas. Ejecuta `npm run size` para ver las cifras exactas.

## Sitio web

El [sitio de documentación](https://kwy404.github.io/graphemely/es/) está en inglés, portugués, español y japonés. Ejecuta la librería real en tu navegador: pega texto en la mesa de corte, mídelo en el Laboratorio de Texto y edita código para ver cómo reaccionan las reglas de ESLint. Está hecho con [Monsoon](https://kwy404.github.io/monsoon/) para los estilos, [Voodoo.js](https://kwy404.github.io/Voodoo.js/) para las partes interactivas y [glyphfox](https://kwy404.github.io/glyphfox/) para los iconos. Ejecuta `npm run docs:build` para generarlo de nuevo.

## Cómo contribuir

Los issues y los pull requests son bienvenidos. Mira [CONTRIBUTING.md](https://github.com/kwy404/graphemely/blob/main/CONTRIBUTING.md).

```sh
npm install
npm test
npm run lint
npm run typecheck
```

## Más de kwy404

- [Monsoon](https://kwy404.github.io/monsoon/): CSS utilitario en un solo archivo, sin paso de build.
- [Voodoo.js](https://kwy404.github.io/Voodoo.js/): el framework de JavaScript que empieza por el HTML.
- [breakhound](https://kwy404.github.io/breakhound/): encuentra errores en cualquier librería de JavaScript o TypeScript, sin necesitar tests.
- [vueleap](https://kwy404.github.io/vueleap/): migra de Vue 2 a Vue 3 con un comando.
- [numberparrot](https://kwy404.github.io/numberparrot/): convierte de nuevo en números las cadenas con números e importes localizados.
- [edgegoat](https://kwy404.github.io/edgegoat/): entradas de casos límite para tests de zonas horarias, unicode, NaN, URLs y más.
- [cookieowl](https://kwy404.github.io/cookieowl/): consentimiento de cookies para LGPD y GDPR que bloquea los rastreadores de verdad.
- [installkite](https://kwy404.github.io/installkite/): haz que cualquier sitio web sea instalable y funcione sin conexión.
- [a11ymedic](https://kwy404.github.io/a11ymedic/): un verificador de accesibilidad que explica cada problema y da la corrección.
- [fontsketch](https://kwy404.github.io/fontsketch/): convierte tu letra a mano en una fuente, en el navegador.
- [kastor](https://kwy404.github.io/kastor/): el ORM de TypeScript para casi cualquier base de datos.

## Autor

Hecho por Alexandre Kohler ([GitHub](https://github.com/kwy404), [LinkedIn](https://www.linkedin.com/in/alexandre-silva-173687256/)).

## Licencia

[MIT](https://github.com/kwy404/graphemely/blob/main/LICENSE) © 2026 [Alexandre Kohler](https://github.com/kwy404). Gem, la mascota, y las ilustraciones comparten la misma licencia.

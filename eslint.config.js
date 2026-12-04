import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const node = { console: 'readonly', process: 'readonly', URL: 'readonly', performance: 'readonly' };
const browser = {
  window: 'readonly',
  document: 'readonly',
  navigator: 'readonly',
  location: 'readonly',
  localStorage: 'readonly',
  console: 'readonly',
  Element: 'readonly',
  TextEncoder: 'readonly',
  TextDecoder: 'readonly',
  ResizeObserver: 'readonly',
  IntersectionObserver: 'readonly',
  performance: 'readonly',
  setTimeout: 'readonly',
  clearTimeout: 'readonly',
  requestAnimationFrame: 'readonly',
  cancelAnimationFrame: 'readonly',
};

export default tseslint.config(
  {
    ignores: ['dist/', 'coverage/', 'docs/', 'node_modules/'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['scripts/**/*.mjs', 'site/**/*.mjs'],
    languageOptions: { globals: node },
  },
  {
    files: ['site/client/**/*.js'],
    languageOptions: { globals: browser },
  },
);

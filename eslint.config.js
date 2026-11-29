import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'content/', 'reference/', 'node_modules/'] },
  js.configs.recommended,
  { files: ['src/**/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['*.config.js', 'tools/**/*.mjs'], languageOptions: { globals: globals.node } },
  // An empty catch is used where storage or autoplay may simply be refused.
  { rules: { 'no-empty': ['error', { allowEmptyCatch: true }] } },
];

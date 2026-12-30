const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expo,
  { ignores: ['node_modules/', '.expo/', 'ios/', 'android/', 'dist/'] },
  {
    files: ['src/**/*.tsx'],
    ignores: ['**/*.test.tsx'],
    // All screen text lives in src/shared/i18n, so other languages can be added.
    rules: { 'react/jsx-no-literals': 'error' },
  },
]);

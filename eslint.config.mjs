// ESLint flat config for the IVN Foundations repo.
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/coverage/**',
      'docs/**',
      'skill/**',
      'releases/**',
      '**/*.generated.ts',
      '_site/**',
      // copies of release files (theme and motion scripts, GSAP), kept unchanged
      'site/*.global.js',
      'site/vendor/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ['scripts/**/*.mjs', '**/*.config.{js,mjs,ts}', 'eslint.config.mjs'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    // page.evaluate callbacks run in the browser
    files: ['scripts/lib/browser.mjs', 'scripts/lib/surface-markup.mjs', 'tests/**/*.mjs'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    // the showcase site's own script runs in the browser
    files: ['site/**/*.js'],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    files: ['packages/foundations/src/**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-console': 'off',
    },
  },
);

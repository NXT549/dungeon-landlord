import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const banned = (names, why) => names.map((name) => ({ name, message: why }));

export default defineConfig(
  { ignores: ['dist/', 'node_modules/', 'test-results/', 'playwright-report/', '.vitest/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
    },
  },
  {
    // The simulation has to run headless and give the same result every time.
    files: ['src/sim/**/*.ts', 'src/data/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['phaser', 'preact', 'preact/*', '**/render/**', '**/ui/**', '**/app/**', '**/audio/**'],
              message: 'src/sim and src/data must stay free of rendering, UI and browser code.',
            },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        ...banned(
          ['window', 'document', 'localStorage', 'navigator', 'performance', 'setTimeout', 'setInterval', 'requestAnimationFrame', 'fetch', 'Date'],
          'The sim has no clock and no browser. Use state.tick or pass the value in.',
        ),
      ],
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Use the seeded RNG in src/sim/rng.ts.' },
      ],
    },
  },
  {
    files: ['src/data/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['phaser', 'preact', 'preact/*', '**/render/**', '**/ui/**', '**/app/**', '**/audio/**', '**/sim/**'], message: 'src/data is plain content. It imports nothing but its own types.' },
          ],
        },
      ],
    },
  },
  {
    files: ['tools/worker.js'],
    languageOptions: { globals: globals.serviceworker },
  },
  {
    files: ['tools/**/*.ts', 'tests/**/*.ts'],
    rules: { 'no-console': 'off' },
  },
);

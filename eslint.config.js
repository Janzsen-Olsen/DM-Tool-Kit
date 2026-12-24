// Code rules checked by ESLint. Formatting is left to Prettier.
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/', 'coverage/'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ['src/client/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  {
    files: [
      'src/server/**/*.ts',
      'scripts/**/*.ts',
      '*.config.{js,ts}',
      '.dependency-cruiser.cjs',
      'tools/**/*.ts',
    ],
    languageOptions: { globals: globals.node },
  },
);

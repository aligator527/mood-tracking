import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // HMR-only nicety; conventionally disabled for shadcn-style ui modules
      // and context/provider files that also export hooks.
      'react-refresh/only-export-components': 'off',
      // The following are preview React Compiler advisory rules (new in
      // eslint-plugin-react-hooks v7). The compiler is enabled and handles
      // these safely; the rules produce false positives for legitimate
      // external-sync effects and manual memoization, so we relax them while
      // keeping rules-of-hooks and exhaustive-deps as hard errors.
      'react-hooks/preserve-manual-memoization': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/purity': 'off',
    },
  },
])

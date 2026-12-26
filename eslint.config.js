import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // .agents and .claude hold tools for AI assistants, launch-film and vesper-reel make videos: not app code
  globalIgnores(['dist', '.agents', '.claude', 'launch-film', 'vesper-reel']),
  {
    files: ['**/*.{js,jsx,mjs}'],
    extends: [js.configs.recommended],
    plugins: { 'react-hooks': reactHooks },
    languageOptions: {
      globals: { ...globals.browser, __SITE_URL__: 'readonly' },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      // ESLint does not see <motion.div> or <Icon /> as a use of the import
      'no-unused-vars': ['error', { varsIgnorePattern: '^(motion$|[A-Z_])', argsIgnorePattern: '^(_|[A-Z])', caughtErrors: 'none' }],
    },
  },
  { files: ['scripts/**', '*.config.js', 'src/entry-server.jsx'], languageOptions: { globals: globals.node } },
])

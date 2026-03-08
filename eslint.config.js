import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import tseslint from 'typescript-eslint'
import vueParser from 'vue-eslint-parser'

export default [
  { ignores: ['dist', 'node_modules', '*.config.js', '*.config.ts'] },
  {
    languageOptions: {
      globals: {
        AbortController: 'readonly',
      },
    },
  },
  js.configs.recommended,
  ...(pluginVue.configs['flat/recommended'] ?? []),
  {
    files: ['**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: ['.vue'],
      },
    },
  },
  {
    rules: {
      'vue/multi-word-component-names': 'off',
    },
  },
]

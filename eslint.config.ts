import { globalIgnores } from 'eslint/config'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import pluginVue from 'eslint-plugin-vue'
import pluginOxlint from 'eslint-plugin-oxlint'
import eslintPluginVueScopedCSS from 'eslint-plugin-vue-scoped-css'

export default defineConfigWithVueTs(
  globalIgnores(['**/dist/**', '**/dist-ssr/**', '**/coverage/**']),

  {
    name: 'app/files-to-lint',
    files: ['**/*.{vue,ts,mts,tsx}'],
    plugins: {
      'vue-scoped-css': eslintPluginVueScopedCSS
    },
    rules: {
      "indent": ["error", 2, { "SwitchCase": 1 }],
      "vue/html-indent": ["error", 2],
      "vue/script-indent": ["error", 2, { "baseIndent": 1 }],
      "vue-scoped-css/no-unused-selector": "error"
    }
  },

  {
    files: ['**/*.vue'],
    rules: {
      "indent": "off",
      "semi": ["error", "always"]
    }
  },

  ...pluginVue.configs['flat/essential'],
  vueTsConfigs.recommended,

  ...pluginOxlint.buildFromOxlintConfigFile('.oxlintrc.json')
)

import js from '@eslint/js';
import pluginVue from 'eslint-plugin-vue';
import globals from 'globals';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
    globalIgnores(['dist/', '.wrangler/', 'playwright-report/', 'test-results/']),
    {
        files: ['**/*.{js,mjs,vue}'],
        extends: [js.configs.recommended]
    },
    pluginVue.configs['flat/essential'],
    {
        files: ['src/**/*.{js,vue}', 'tests/e2e/**/*.spec.js'],
        languageOptions: { globals: globals.browser }
    },
    {
        files: ['*.config.js', 'tests/**/*.{js,mjs}'],
        languageOptions: { globals: globals.nodeBuiltin }
    },
    {
        files: ['signaling/**/*.js'],
        languageOptions: { globals: { ...globals.serviceworker, WebSocketPair: 'readonly' } }
    }
]);

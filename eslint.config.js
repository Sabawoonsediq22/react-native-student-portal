// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // Generated output is not source: never lint it.
    ignores: [
      'dist/*',
      '.expo/*',
      '.expo-export-check/*',
      'android/*',
      'ios/*',
      'node_modules/*',
    ],
  },
]);

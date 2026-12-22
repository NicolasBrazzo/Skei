// https://docs.expo.dev/guides/using-eslint/
const { defineConfig, globalIgnores } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  // example/ è il vecchio template di Expo, non fa parte dell'app.
  globalIgnores(["dist/*", ".expo/*", "example/*"]),
  expoConfig,
]);

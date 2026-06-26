const expoConfig = require("eslint-config-expo/flat");

module.exports = [
  ...expoConfig,
  {
    ignores: [
      "dist/*",
      ".expo/*",
      "node_modules/*",
      ".agents/**",
      ".claude/**",
      "expo-env.d.ts",
      "uniwind-types.d.ts",
    ],
  },
];

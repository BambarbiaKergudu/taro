const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const boundaries = require("eslint-plugin-boundaries");

const features = ["spreads", "reference", "journal", "account", "settings"];

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*", "node_modules/*", ".expo/*"],
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { boundaries },
    settings: {
      "boundaries/elements": [
        { type: "app", pattern: "src/app" },
        { type: "kernel", pattern: "src/kernel" },
        ...features.map((name) => ({
          type: `feature-${name}`,
          pattern: `src/features/${name}`,
        })),
      ],
    },
    rules: {
      "boundaries/dependencies": [
        2,
        {
          default: "disallow",
          policies: [
            {
              from: { element: { type: "app" } },
              allow: {
                to: { element: { types: ["kernel", ...features.map((n) => `feature-${n}`)] } },
              },
            },
            ...features.map((name) => ({
              from: { element: { type: `feature-${name}` } },
              allow: { to: { element: { type: "kernel" } } },
            })),
            {
              from: { element: { type: "kernel" } },
              allow: { to: { element: { type: "kernel" } } },
            },
          ],
        },
      ],
    },
  },
]);

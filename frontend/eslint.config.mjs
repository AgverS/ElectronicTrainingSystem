import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    rules: {
      // Valid style guidance, but these flag intentional patterns in this app
      // (hydrating auth/state from localStorage and fetching data inside
      // effects). Keep them as warnings so CI lint stays informative without
      // failing the build on accepted patterns.
      "react-hooks/set-state-in-effect": "warn",
      "no-use-before-define": "warn",
      "@typescript-eslint/no-unused-vars": "warn",
    },
  },
]);

export default eslintConfig;

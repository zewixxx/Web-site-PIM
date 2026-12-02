import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      /* Images servies telles quelles, avec leurs dimensions, srcset et chargement différé d'origine (rendu identique à la maquette) */
      "@next/next/no-img-element": "off",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/ban-ts-comment": "error",
    },
  },
  globalIgnores([".next/**", ".next-test/**", "out/**", "build/**", "next-env.d.ts", "data/**", "logs/**", ".claude/**"]),
]);


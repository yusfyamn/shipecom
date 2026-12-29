import astro from "eslint-plugin-astro"
import ts from "typescript-eslint"

export default [
  ...ts.configs.recommended.map(config => ({ ...config, files: ["src/**/*.{ts,tsx}"] })),
  ...astro.configs.recommended,
  {
    files: ["src/**/*.astro"],
    languageOptions: { parserOptions: { parser: ts.parser } },
  },
]

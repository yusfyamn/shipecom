import nextCoreWebVitals from "eslint-config-next/core-web-vitals"
import nextTypescript from "eslint-config-next/typescript"
import noHardcodedUiText from "./eslint/rules/no-hardcoded-ui-text.js"

const shipecomPlugin = {
  rules: {
    "no-hardcoded-ui-text": noHardcodedUiText,
  },
}

/** @type {import('eslint').Linter.Config[]} */
const eslintConfig = [
  {
    // theme/ is a separate package (Astro) with its own toolchain; the Next
    // ruleset does not apply there. Generated output is never linted.
    ignores: [".data/**", ".next/**", "node_modules/**", "eslint/rules/**", "theme/**", "**/dist/**"],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      "max-lines": [
        "error",
        { max: 300, skipBlankLines: true, skipComments: true },
      ],
// React Compiler readiness: these flag established patterns (state
 // synced from URL/props, refs for callbacks). Tracked as warnings
 // until each call site is migrated.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
    },
  },
 // Files past 300 code lines, and why each stays. Counts are what ESLint
 // sees (blanks and comments dropped), measured 23 Oct 2026. Extend this note
 // when a file is exempted; do not raise the limit instead.
 //
 // src/components/ui/** — vendored shadcn primitives, not written here:
 // sidebar.tsx (665), dropdown-menu.tsx (279).
 // src/lib/admin/icons/** — the Lucide icon map is generated.
 // src/server/db/schema/** — index.ts (311) is one table per declaration, so
 // its length is the number of tables. Splitting it scatters the columns.
 //
 // theme/** is not linted at all (ignored above). Inside it,
 // theme/src/islands/account/Account.tsx is 394 lines because login, register,
 // and the account page share one file. That one should be split; sitting
 // outside this rule is not a reason to leave it.
 {
 files: ["src/components/ui/**", "src/lib/admin/icons/**", "src/server/db/schema/**"],
    rules: {
      "max-lines": "off",
    },
  },
  {
    files: ["src/server/db/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [{
          regex: "(?:^|/)features(?:/|$)",
          message: "The database layer must not depend on features. Map database records in the feature instead.",
        }],
      }],
    },
  },
  {
    files: ["src/components/admin/**/*.{ts,tsx}", "src/app/(panel)/**/*.{ts,tsx}"],
    plugins: { shipecom: shipecomPlugin },
    rules: {
      // Warn until each feature owns a copy.ts. New modules must not add literals.
      "shipecom/no-hardcoded-ui-text": "warn",
    },
  },
]

export default eslintConfig

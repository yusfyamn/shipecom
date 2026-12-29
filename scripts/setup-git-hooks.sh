#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

chmod +x .githooks/pre-commit scripts/pre-commit-check.sh

git config core.hooksPath .githooks

echo "Git hooksPath → .githooks (pre-commit: npm run check + npm run build)"
echo "Run once per clone. Undo: git config --unset core.hooksPath"

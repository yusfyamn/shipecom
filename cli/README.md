# Local project creator

Use Node 22.23.4 or newer and npm 9.6.5 or newer. Work in the source root.
This package is private. All commands below use local files.

```sh
npm run create -- ../my-store
npm run --silent create -- ../second-store --no-start --json
npm run test:cli
npm run cli:build
npm run cli:pack
```

Use different target directories for each experiment. The parent must already
exist. The final directory must be new. Its name becomes the generated project's
private package name. Use lowercase letters, digits, hyphens and underscores.
The creator accepts both a direct path and `create <path>`. No prompts are needed.

By default the process stays attached, installs dependencies from lockfiles and
starts the isolated development demo. Wait for the ready event to get the real
URLs. Ctrl+C stops the servers and discards demo data. Source edits stay on disk.
If installation fails after creation, enter the new folder and run
`npm run dev:agent` to resume. For a persistent database follow the generated README.

## Rename rehearsal

Edit `src/config/brand.json` in the source checkout. The command field determines
the private package name, executable and archive filename. The displayName field
sets the admin app name, creator messages and generated documentation. Rebuild
after changes. The merchant's storefront name remains a store setting. Existing
projects, database identifiers, demo credentials, cookie names and storage keys
stay unchanged. No public name reservation or availability check is performed.

The build output is in `.data/cli`. The pack command makes a fresh archive in
`.data/` and prints its path. To run the archive without resolving the creator
from the network, use this from the source root.

```sh
command_name=$(node -p "require('./src/config/brand.json').command")
archive=$(npm run --silent cli:pack)
npx --offline --yes --package "$archive" "$command_name" ../packed-store --no-start
```

The archive contains a snapshot of the app sources, assets and lockfiles.
Local databases, .env files except .env.example, caches, installed dependencies
and creator tooling are excluded. Changes in the source template require a
new build. Review source assets before distributing any archive.

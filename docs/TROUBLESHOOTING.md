# Troubleshooting

Find the first error code or symptom. Work from the project root and use the same checkout for every command.

## First checks

If the launcher already printed `ready`, leave it running. Use the returned `panel` and `storefront` URLs. In a second terminal, run this read-only check.

```sh
npm run smoke -- --session
```

If no demo is running, check the environment first.

```sh
npm run --silent doctor -- --json
```

Read the first entry in `errors` and its `fix`. Once `ok` is true, start the demo and wait for the `ready` event.

```sh
npm run --silent dev:agent -- --json
```

Stopping this demo discards its temporary database. Keep your source edits. Never delete locks, overwrite an existing environment file or reset a database to retry setup.

## Local setup

### Another session owns this checkout
`CHECKOUT_BUSY`

**Check** Look for an active demo, Next.js panel or Astro server in this directory.

**Fix** Reuse the running demo. If you need an independent session, use a separate writable checkout. Stop only a session you own and can discard.

**Verify** Run the session check after ready, or run doctor in the idle checkout.

### Node or npm is out of date
`NODE_VERSION` `NPM_VERSION`

**Check** Run `node -v` and `npm -v` in the shell that launches the store.

**Fix** Select Node.js 22.23.4 or later and npm 9.6.5 or later. Reopen the terminal if it still resolves an older binary.

**Verify** Run doctor again and check both version errors are gone.

### A port is unavailable
`INVALID_PORT` `PORT_BUSY` `PORT_CHECK`

**Check** Inspect PANEL_PORT, THEME_PORT and POSTGRES_PORT. A permission error such as EPERM can mean the environment blocks local listeners.

**Fix** Unset invalid overrides or export distinct free ports from 1 to 65535. Run in a shell that permits local connections. Leave unrelated services running.

**Verify** Check the ports in the doctor report and use the actual URLs printed at startup.

### Dependencies fail to install
`LOCK_MISSING` `INSTALL_FAILED` `THEME_INSTALL`

**Check** Identify the failing package directory in the logs. Check its lockfile, registry access and available disk space.

**Fix** Restore any missing package-lock.json from the matching revision without overwriting edits. Only in an idle checkout, run `npm ci` in the failing directory. This replaces its installed packages.

**Verify** Confirm the install exits successfully and the launcher advances past dependency setup.

### Project creation fails
`USAGE` `INVALID_NAME` `TARGET_EXISTS` `PARENT_MISSING` `INVALID_TEMPLATE` `CREATE_FAILED`

**Check** Check the command arguments, template contents and write access to the parent directory.

**Fix** From a complete source checkout, choose a new path under an existing parent, for example `npm run create -- ../my-store`. Use a short lowercase name with hyphens. Preserve any partial output for inspection.

**Verify** Run doctor from the newly created directory.

## Database

### No database provider is available
`DATABASE_UNAVAILABLE` `DB_BINARY`

**Check** Run `docker info`. The embedded fallback requires a non-root user on macOS or Linux with arm64 or x64 architecture.

**Fix** Start Docker or, on a supported host with an idle checkout, restore optional binaries with `npm ci --prefix scripts/local-db --include=optional`.

**Verify** Doctor should report docker or embedded. Confirm startup actually reaches ready.

### PostgreSQL fails to start
`DOCKER_START` `DB_TIMEOUT` `DB_INIT` `DB_START`

**Check** Run `npm run dev:agent` without JSON on the next attempt to see the underlying database error.

**Fix** For Docker, check daemon access and whether it can pull postgres:16-alpine. For embedded PostgreSQL, check free space and write permissions in the temporary directory.

**Verify** Confirm startup reaches migrations. For the persistent Compose demo, inspect `docker compose ps -a` separately.

### Migration or sample data fails
`MIGRATE_FAILED` `SEED_FAILED`

**Check** Locate the first failing migration or seed operation in the human-readable launcher output.

**Fix** Check that dependencies and migrations match the source revision. Resolve the reported error in an isolated demo. If the target is persistent, pause and review the database state with its owner.

**Verify** Wait for ready and confirm sample products appear at `/shop`.

## Running the demo

### The panel or storefront never becomes ready
`APP_EXIT` `APP_TIMEOUT` `SETUP_FAILED`

**Check** Read the first child-process error before the timeout. Check workspace permissions and which service failed.

**Fix** Fix the reported build, permission or dependency error. Retry once from an idle writable checkout with `npm run dev:agent`.

**Verify** Check the panel login form at `/login`, storefront at `/shop` and panel response at `/api/store/products?limit=1`. Run the session check.

### Smoke cannot find a live session
`ENOENT` `ESRCH`

**Check** Confirm the launcher reached ready in this checkout and is still running. The session check reads `.data/dev-session.json`.

**Fix** Switch to the launch directory in your second terminal. If the launcher exited, resolve its first error and start a fresh demo. Do not fabricate a session file.

**Verify** Run `npm run smoke -- --session` and check for exit code zero.

### The launcher cannot clean up
`CLEANUP_FAILED` `DB_STOP` `DOCKER_STOP`

**Check** Identify the remaining process or container from the launcher output and confirm ownership.

**Fix** Restore Docker access if needed. Stop only the confirmed disposable resource. If ownership is unclear, ask the operator before continuing.

**Verify** Confirm the resource stopped and doctor can inspect the checkout again.

### Browser tests fail
`E2E_FAILED`

**Check** Inspect the first failing step and local diagnostics under `.data/e2e`. Check whether Chromium could launch.

**Fix** Use an idle isolated checkout with the required browser available. Resolve the first browser or application error before rerunning.

**Verify** Run `npm run test:e2e` and check the exit status.

## Checkout and access

### Payment is not set up yet, so checkout is closed.
`HTTP 400`

**Check** Match the full message. Other validation errors also return 400.

**Fix** The temporary demo disables Stripe. Use it for catalog and cart work. To test payments, configure Stripe test credentials in a separate development environment.

**Verify** In that environment, confirm checkout opens a test payment session. Never retry a payment blindly.

### A customer request is unauthorized
`HTTP 401`

**Check** Confirm the request targets a customer endpoint and carries the customer session cookie.

**Fix** Sign in as the customer on the same origin and preserve cookies on subsequent requests. An admin login does not create a customer session.

**Verify** Repeat a read-only customer request and confirm it returns the expected account.

### Too many requests
`HTTP 429`

**Check** Inspect the Retry-After response header and look for parallel retries.

**Fix** Pause the caller for the indicated number of seconds. If absent, back off and limit concurrency.

**Verify** Send one read-only request after the delay. Stop if throttling continues.

## Report an unresolved issue

Include the command, first error code, operating system, architecture, Node and npm versions, provider, expected result and actual result. List changes attempted and the last successful check. Redact credentials, cookies, private paths and customer data. Never attach a full .env file.

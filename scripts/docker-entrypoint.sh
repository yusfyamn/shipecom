#!/bin/sh
# Apply the schema, optionally populate an empty store, then start.
set -e

if [ "$NODE_ENV" = "production" ] && [ -z "$ADMIN_SESSION_SECRET" ]; then
 echo "[shipecom] ADMIN_SESSION_SECRET is required in production." >&2
 exit 1
fi

if [ "$SKIP_DB_PUSH" != "true" ]; then
  case "${DB_SCHEMA_MODE:-migrate}" in
    migrate) npm run db:migrate ;;
    push) npm run db:push ;;
    skip) ;;
    *) echo "[shipecom] DB_SCHEMA_MODE must be migrate, push, or skip." >&2; exit 1 ;;
  esac
fi

if [ "$SEED_DEMO" = "true" ]; then
  npm run db:seed
fi

exec "$@"

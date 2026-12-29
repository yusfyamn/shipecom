#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

if ! docker compose version >/dev/null 2>&1 || ! docker info >/dev/null 2>&1; then
  echo "Start Docker Desktop (or Docker Engine with Compose v2) and run this again." >&2
  exit 1
fi

if [ ! -f .env ]; then
  if ! command -v openssl >/dev/null 2>&1; then
    echo "Install OpenSSL or set ADMIN_SESSION_SECRET in .env before running quickstart." >&2
    exit 1
  fi
  secret=$(openssl rand -hex 32)
  # Never rewrite an existing developer configuration.
  (umask 077; set -C; { awk '!/^ADMIN_SESSION_SECRET=/' .env.example; printf '\nADMIN_SESSION_SECRET=%s\n' "$secret"; } > .env)
fi

compose_env=$(docker compose config --environment)
if ! printf '%s\n' "$compose_env" | awk -F= '$1 == "ADMIN_SESSION_SECRET" && $2 ~ /[^[:space:]]/ { ok=1 } END { exit !ok }'; then
  echo "Set ADMIN_SESSION_SECRET in .env (generate one with: openssl rand -hex 32)." >&2
  exit 1
fi

# The first run builds both packages. The wait covers service startup after build.
if ! LOCAL_DEMO=true SEED_DEMO=true docker compose up --build --wait --wait-timeout 180; then
  docker compose logs --tail=80 >&2
  exit 1
fi

panel_port=$(docker compose port app 3000)
theme_port=$(docker compose port theme 4322)
printf '\nPanel: http://localhost:%s/login\nStorefront: http://localhost:%s\n' "${panel_port##*:}" "${theme_port##*:}"
printf 'Local demo login: admin@shipecom.local / shipecom\n'

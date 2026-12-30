#!/usr/bin/env bash
# Runs every migration and the access tests on a throwaway local Postgres. Needs Postgres 15 or newer.
set -euo pipefail
cd "$(dirname "$0")/.."

bin="${PG_BIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1 || true)}"
[ -n "$bin" ] || bin="$(dirname "$(command -v initdb)")"

work="$(mktemp -d)"
as=()
if [ "$(id -u)" = 0 ]; then # Postgres refuses to run as root.
  chown postgres "$work"
  as=(runuser -u postgres --)
fi
pg() { (cd "$work" && ${as[@]+"${as[@]}"} "$bin/$@"); }
cleanup() {
  pg pg_ctl -D "$work/db" -m immediate stop >/dev/null 2>&1 || true
  rm -rf "$work"
}
trap cleanup EXIT

pg initdb -D "$work/db" -U postgres -A trust >/dev/null
pg pg_ctl -D "$work/db" -o "-k $work -c listen_addresses=''" -l "$work/log" -w start >/dev/null

run() { "$bin/psql" -h "$work" -U postgres -d postgres -v ON_ERROR_STOP=1 -q -t -A -f "$1" 2>&1; }
run tests/supabase-stand-in.sql
for file in migrations/*.sql; do run "$file"; done
run tests/access.test.sql | sed -n 's/.*NOTICE: *//p; /ERROR\|FAILED/p'
echo "Database access tests passed."

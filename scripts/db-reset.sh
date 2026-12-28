#!/usr/bin/env bash
# Drops and rebuilds the LOCAL database from migrations plus sample data.
set -euo pipefail
[ -f .env ] && set -a && . ./.env && set +a
case "${DATABASE_URL:?}" in *@127.0.0.1[:/]*|*@localhost[:/]*) ;; *) echo "Refusing: not a local database." >&2; exit 1;; esac
db="${DATABASE_URL##*/}"; admin="${DATABASE_URL%/*}/postgres"
psql "$admin" -qv ON_ERROR_STOP=1 -c "drop database if exists \"$db\" with (force)" -c "create database \"$db\""
for f in supabase/local/roles.sql supabase/migrations/*.sql supabase/local/logins.sql; do psql "$DATABASE_URL" -qv ON_ERROR_STOP=1 -f "$f"; done
node scripts/seed.mjs

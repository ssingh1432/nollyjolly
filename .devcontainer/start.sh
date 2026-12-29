#!/usr/bin/env bash
# Starts the test store. After a code update it reinstalls, rebuilds and RESETS the sample data.
set -euo pipefail
cd "$(dirname "$0")/.."
if curl -s -o /dev/null http://127.0.0.1:3000/robots.txt; then echo "The store is already running."; exit 0; fi
# Everything shows in the terminal and is kept in codespace-start.log, so a failure can be read.
exec > >(tee codespace-start.log) 2>&1
trap 'echo "SETUP FAILED. Send a screenshot of this screen."' ERR
if [ ! -x /usr/lib/postgresql/16/bin/postgres ]; then
  echo "Installing the database. This takes a few minutes."
  bash .devcontainer/setup.sh
fi
sudo pg_ctlcluster 16 main start 2>/dev/null || true
for _ in $(seq 30); do pg_isready -q -h 127.0.0.1 && break; sleep 1; done
# Local sample database inside this private Codespace only. The image lets this user sudo to root only,
# so "sudo -u postgres" asks for a password that does not exist: become root first, then postgres.
sudo su postgres -c "psql -qc \"alter user postgres password 'postgres'\""
version=$(git rev-parse HEAD)
if [ "$(cat .next/built-commit 2>/dev/null)" != "$version" ]; then
  echo "Preparing the store. This takes a few minutes."
  cp .env.example .env
  npm ci
  npm run db:reset
  npm run build
  echo "$version" > .next/built-commit
fi
echo "Store starting. Open the PORTS tab and tap the link for port 3000. Keep the port PRIVATE."
exec npm start

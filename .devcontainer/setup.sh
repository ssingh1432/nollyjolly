#!/usr/bin/env bash
# Runs once when a Codespace is created: installs PostgreSQL 16, the same major version as CI.
set -euo pipefail
sudo apt-get update -qq
sudo apt-get install -y -qq postgresql-common
sudo /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y >/dev/null
sudo apt-get install -y -qq postgresql-16
sudo pg_ctlcluster 16 main start || true
# Local sample database inside this private Codespace only.
sudo -u postgres psql -qc "alter user postgres password 'postgres'"

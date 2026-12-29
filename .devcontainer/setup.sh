#!/usr/bin/env bash
# Run by start.sh until PostgreSQL 16 (the same major version as CI) is installed.
set -euo pipefail
# The base image lists a Yarn package source whose expired key can stop every install. Yarn is not used.
sudo rm -f /etc/apt/sources.list.d/yarn.list
sudo apt-get update -qq
sudo apt-get install -y -qq postgresql-common
sudo /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y >/dev/null
sudo apt-get install -y -qq postgresql-16
sudo pg_ctlcluster 16 main start || true
# Local sample database inside this private Codespace only.
sudo -u postgres psql -qc "alter user postgres password 'postgres'"

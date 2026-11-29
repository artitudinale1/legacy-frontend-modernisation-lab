#!/usr/bin/env bash
# Stops containers and deletes the database and WordPress volumes.
# Theme files in this repository are not deleted.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
cd "${root}"

docker compose --profile tools down -v
echo "Volumes removed. Run scripts/up.sh to install WordPress and import fixtures again."

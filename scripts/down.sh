#!/usr/bin/env bash
# Stops containers and keeps the database and WordPress volumes.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
cd "${root}"

docker compose --profile tools down

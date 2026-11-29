#!/usr/bin/env bash
# Imports fixtures with WP-CLI. WordPress must already be starting or healthy.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
cd "${root}"

docker compose --profile tools run --rm --entrypoint sh wpcli /fixtures/import.sh

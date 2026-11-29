#!/usr/bin/env bash
# Run the screenshot suite in the same image locally and in CI.
set -euo pipefail
cd "$(dirname "$0")/.."

snapshot_mode=,readonly
case "${1:-compare}" in
	compare) update=none ;;
	update)
		[[ -z "${CI:-}" ]] || { echo "Reference updates are disabled in CI." >&2; exit 2; }
		snapshot_mode=
		update=all
		;;
	*) echo "Usage: $0 [compare|update]" >&2; exit 2 ;;
esac

mkdir -p test-results/visual
image=mcr.microsoft.com/playwright:v1.65.1-noble@sha256:1507cbfc550a63a6b7396791ca4f00df17beb56342d2447b3f106c306f525579
docker run --rm --init --platform linux/amd64 --network host --ipc host \
	--user "$(id -u):$(id -g)" --env HOME=/tmp --env CI \
	--tmpfs "/work:uid=$(id -u),gid=$(id -g)" --workdir /work \
	--mount "type=bind,source=$PWD/package.json,target=/work/package.json,readonly" \
	--mount "type=bind,source=$PWD/package-lock.json,target=/work/package-lock.json,readonly" \
	--mount "type=bind,source=$PWD/playwright.config.js,target=/work/playwright.config.js,readonly" \
	--mount "type=bind,source=$PWD/playwright.visual.config.js,target=/work/playwright.visual.config.js,readonly" \
	--mount "type=bind,source=$PWD/tests/visual,target=/work/tests/visual$snapshot_mode" \
	--mount "type=bind,source=$PWD/test-results,target=/work/test-results" \
	"$image" bash -euc '
		npm ci --no-audit --no-fund
		exec node ./node_modules/playwright/cli.js test --config playwright.visual.config.js --update-snapshots="$1"
	' bash "$update"

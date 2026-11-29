#!/usr/bin/env bash
# Run axe and Playwright in the same pinned browser image as the visual suite.
set -euo pipefail
cd "$(dirname "$0")/.."

mkdir -p test-results
image=mcr.microsoft.com/playwright:v1.65.1-noble@sha256:1507cbfc550a63a6b7396791ca4f00df17beb56342d2447b3f106c306f525579
docker run --rm --init --platform linux/amd64 --network host --ipc host \
	--user "$(id -u):$(id -g)" --env HOME=/tmp --env CI \
	--workdir /work \
	--mount "type=bind,source=$PWD/node_modules,target=/work/node_modules,readonly" \
	--mount "type=bind,source=$PWD/playwright.config.js,target=/work/playwright.config.js,readonly" \
	--mount "type=bind,source=$PWD/playwright.accessibility.config.js,target=/work/playwright.accessibility.config.js,readonly" \
	--mount "type=bind,source=$PWD/tests/accessibility,target=/work/tests/accessibility,readonly" \
	--mount "type=bind,source=$PWD/test-results,target=/work/test-results" \
	"$image" node ./node_modules/playwright/cli.js test --config playwright.accessibility.config.js "$@"

#!/usr/bin/env bash
# Start or stop the dedicated functional test project, retaining its volumes.
set -euo pipefail
cd "$(dirname "$0")/.."

compose() {
	THEME_ARM="${THEME_ARM:-twentysixteen-original}" WORDPRESS_PORT=18080 WORDPRESS_URL=http://127.0.0.1:18080 \
		docker compose --env-file .env --project-name twentysixteen-lab-functional "$@"
}

case "${1:-up}" in
	up)
		scripts/init-env.sh
		compose up -d --wait
		compose --profile tools run --rm --entrypoint sh wpcli /fixtures/import.sh
		curl --fail --silent --show-error --output /dev/null http://127.0.0.1:18080/fixture-index/
		;;
	down)
		compose --profile tools down
		;;
	*)
		echo "Usage: $0 [up|down]" >&2
		exit 2
		;;
esac

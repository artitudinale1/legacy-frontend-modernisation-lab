#!/usr/bin/env bash
# Starts MariaDB and WordPress, then imports fixtures.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
cd "${root}"

"${root}/scripts/init-env.sh"

set -a
# shellcheck disable=SC1091
source "${root}/.env"
set +a

docker compose up -d --wait

echo "Waiting for ${WORDPRESS_URL}"
ready=0
for _ in $(seq 1 60); do
	code="$(curl -s -o /dev/null -w "%{http_code}" "${WORDPRESS_URL}" || true)"
	if [[ "${code}" != "000" && -n "${code}" ]]; then
		ready=1
		break
	fi
	sleep 2
done
if [[ "${ready}" -ne 1 ]]; then
	echo "WordPress did not accept HTTP connections at ${WORDPRESS_URL}" >&2
	exit 1
fi

"${root}/scripts/import.sh"
echo "WordPress is ready at ${WORDPRESS_URL}"

#!/usr/bin/env bash
# Creates a gitignored .env with local passwords. Does not replace an existing file.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
env_file="${root}/.env"

if [[ -f "${env_file}" ]]; then
	echo ".env already exists at ${env_file}"
	exit 0
fi

db_password="$(openssl rand -hex 16)"
root_password="$(openssl rand -hex 16)"
admin_password="$(openssl rand -hex 16)"

umask 077
cat > "${env_file}" << EOF
COMPOSE_PROJECT_NAME=twentysixteen-lab
THEME_ARM=twentysixteen-original
WORDPRESS_PORT=8080
WORDPRESS_URL=http://127.0.0.1:8080
WORDPRESS_TITLE="Twenty Sixteen Comparison Lab"
WORDPRESS_DB_NAME=wordpress
WORDPRESS_DB_USER=wordpress
WORDPRESS_DB_PASSWORD=${db_password}
MARIADB_ROOT_PASSWORD=${root_password}
WORDPRESS_ADMIN_USER=labadmin
WORDPRESS_ADMIN_PASSWORD=${admin_password}
WORDPRESS_ADMIN_EMAIL=admin@example.com
EOF

echo "Wrote ${env_file}"
echo "Passwords are only in that file."

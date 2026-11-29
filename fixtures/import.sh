#!/bin/sh
# Runs inside the wpcli container. Requires wp-config.php on the shared volume.
set -eu

cd /var/www/html

wp_cli() {
	wp --allow-root "$@"
}

i=0
until wp_cli db query "SELECT 1" >/dev/null 2>&1; do
	i=$((i + 1))
	if [ "$i" -gt 60 ]; then
		echo "MariaDB did not accept queries." >&2
		exit 1
	fi
	sleep 2
done

if ! wp_cli core is-installed >/dev/null 2>&1; then
	wp_cli core install \
		--url="${WORDPRESS_URL}" \
		--title="${WORDPRESS_TITLE}" \
		--admin_user="${WORDPRESS_ADMIN_USER}" \
		--admin_password="${WORDPRESS_ADMIN_PASSWORD}" \
		--admin_email="${WORDPRESS_ADMIN_EMAIL}" \
		--skip-email
fi

wp_cli theme activate twentysixteen
wp_cli eval-file /fixtures/import.php

# Legacy Frontend Modernisation Lab

Controlled before-and-after environment for the public frontend of the official WordPress Twenty Sixteen theme. The modernised arm removes the public theme scripts' dependency on jQuery while preserving the original design and behaviour.

The original environment has been validated with fixture version 2 in an isolated Compose project. `themes/twentysixteen-original/` is an unmodified copy, and `themes/twentysixteen-modernised/` contains the native JavaScript port.

## Architecture

One Compose project runs MariaDB, WordPress, and a WP-CLI service. MariaDB has no published host port. WordPress is bound to `127.0.0.1` only.

Both experimental arms are this same project. `THEME_ARM` selects a directory under `themes/` and mounts it at `wp-content/themes/twentysixteen`, so the theme slug, database, uploads, permalinks, and server settings stay the same. Change `THEME_ARM`, then recreate the `wordpress` service. Run one arm at a time.

`SCRIPT_DEBUG` is false. Public core JavaScript is the minified production files.

Credentials live in `.env`, which is gitignored. `scripts/init-env.sh` creates it. The database is not reachable from outside the Compose network.

| Path | Role |
| --- | --- |
| `themes/twentysixteen-original/` | Audited Twenty Sixteen 3.9, mounted read-only |
| `themes/twentysixteen-modernised/` | Twenty Sixteen 3.9 with native public theme scripts |
| `fixtures/` | Local media and the importer |
| `tests/functional/` | Chromium functional regression baseline |
| `tests/visual/` | Chromium visual regression baseline and reference PNGs |
| `tests/accessibility/` | Chromium and axe accessibility regression baseline |
| `benchmarks/before/` | Original arm browser measurements |
| `benchmarks/after/` | Modernised arm browser measurements |
| `docs/source-comparison.md` | Audit checkout versus WordPress 7.1.5 and the theme zip |
| `docs/twentysixteen-original.sha256` | Checksums for the copied theme |
| `docs/validation.md` | Runtime validation of the original environment |

The original theme keeps its copyright notices, attribution, and GPL-2.0-or-later licence. A byte-for-byte copy of the theme from WordPress develop commit `f3a49308be55603048ace4322bd8453f354a8c5a` was checked with `diff -rq` before use. Details of the two non-public differences from the wordpress.org 3.9 zip are in `docs/source-comparison.md`.

## Versions

Compose pins each image to the digest verified locally on 29 November 2026 and selects the `linux/amd64` platform.

| Component | Version or digest |
| --- | --- |
| WordPress | `wordpress:7.1.5-php8.3-apache` |
| WordPress image digest | `sha256:5514072bf6fadd563e98959724880fbc0afb99455a8644e878d373aabf7706d5` |
| MariaDB | `mariadb:11.8.10` |
| MariaDB image digest | `sha256:73c35e8483b56390cc98f8d6d9840244bd03c929aea7109490641b9389a18088` |
| WP-CLI | `wordpress:cli-2.12.0-php8.3` |
| WP-CLI image digest | `sha256:fc50189ac8d3256891d0d964f8d80cf62189eb6262f53c7fd8bfc40debd71029` |
| Image platform | `linux/amd64` |
| Twenty Sixteen | 3.9, from the audited commit above |
| Theme slug | `twentysixteen` |
| jQuery in WordPress 7.1.5 | 3.7.1 |
| jQuery Migrate in WordPress 7.1.5 | 3.4.1 |
| Docker Engine used for validation | 29.10.0 (API 1.57) |
| Docker Compose used for validation | v5.8.1 |

The audited develop checkout declares jQuery Migrate 3.6.0 and `wp_version` `7.3-alpha-65762-src`. This lab uses the stable 7.1.5 package instead. The original theme script dependencies match the audit. See `docs/source-comparison.md`.

The earlier static audit predicted a saving of about 35–37 KB gzip of public JavaScript. The WordPress 7.1.5 package files `jquery.min.js` and `jquery-migrate.min.js` are 87,553 and 13,577 bytes. A local `gzip -9` of those files is 30,342 and 4,869 bytes (35,211 combined). The estimate uses file compression. See the measured HTTP payload below. The audited Migrate 3.6.0 build is absent from the source checkout.

PHP and MariaDB patch strings reported by the running containers are in `docs/validation.md`.

## Installation and startup

Requires Docker Engine and Docker Compose v2 (`docker compose`). The legacy `docker-compose` 1.24.0 client speaks API 1.38. This daemon requires API 1.40 or newer, so that client cannot start the stack.

Compose v5.8.1 used here is installed as a user plugin:

```bash
mkdir -p ~/.docker/cli-plugins
curl -fL -o ~/.docker/cli-plugins/docker-compose \
  https://github.com/docker/compose/releases/download/v5.8.1/docker-compose-linux-x86_64
chmod 755 ~/.docker/cli-plugins/docker-compose
docker compose version
```

From this repository:

```bash
scripts/init-env.sh
scripts/up.sh
```

`scripts/up.sh` creates `.env` when it is missing, starts MariaDB and WordPress, waits until the site accepts HTTP, and imports fixtures.

Equivalent commands:

```bash
docker compose up -d --wait
docker compose --profile tools run --rm --entrypoint sh wpcli /fixtures/import.sh
```

The site is `http://127.0.0.1:8080`. The admin username is `labadmin`. The password is `WORDPRESS_ADMIN_PASSWORD` in `.env`.

To switch arms, set `THEME_ARM` in `.env` and recreate WordPress without deleting volumes:

```bash
docker compose up -d --force-recreate wordpress
```

The slug mounted into WordPress remains `twentysixteen`.

Check the original theme against the recorded checksums:

```bash
sha256sum -c docs/twentysixteen-original.sha256
```

### Isolated validation on port 18080

From the repository root, run the following commands in Bash. They read local credentials from the ignored `.env` and use a separate Compose project with its own database and WordPress volumes.

If the earlier `twentysixteen-lab-phase2` validation stack still owns port 18080, free that port with `docker compose --project-name twentysixteen-lab-phase2 stop wordpress`. This stops only the earlier validation web container and retains its volumes.

```bash
scripts/init-env.sh

isolated_compose() {
  THEME_ARM=twentysixteen-original \
  WORDPRESS_PORT=18080 \
  WORDPRESS_URL=http://127.0.0.1:18080 \
    docker compose --env-file .env --project-name twentysixteen-lab-isolated "$@"
}

isolated_compose up -d --wait &&
  isolated_compose --profile tools run --rm --entrypoint sh wpcli /fixtures/import.sh &&
  curl --fail --silent --show-error --output /dev/null http://127.0.0.1:18080/fixture-index/
```

The isolated site runs at `http://127.0.0.1:18080`. Use `isolated_compose --profile tools down` to stop it and keep its data. Use the same function for subsequent Compose commands so they target the isolated project.

## Fixtures

`fixtures/import.php` loads a fixed dataset. A second run with the same fixture version skips the import. When the stored version differs, the importer can replace fixture content and menus. `scripts/reset.sh` deletes both named volumes, including the database and uploads, so the next start installs WordPress and imports the dataset again.

Uploads are stored without year/month folders. Two copies of each PNG are imported, so the second file name gains a numeric suffix.

| Item | What it provides |
| --- | --- |
| Primary menu | Home, then Fixture index with nested children. Image widths has a further child, Image attachments |
| Social menu | Custom links whose URLs match Twenty Sixteen's Genericon selectors: `https://wordpress.org/`, `https://github.com/wordpress`, `mailto:social@example.com`. Icons come from the theme font. Those pages are not used as images |
| Pages | Fixture index, About |
| Posts | Image widths, Aligned blockquotes, Image attachments, Threaded comments, Video control |
| `fixtures/assets/wide-1200x800.png` | 1200×800, above the theme's 840px content width. Used inline and as an attachment |
| `fixtures/assets/narrow-400x300.png` | 400×300, below 840px. Used inline and as an attachment |
| Image attachments | Both images share the parent post Image attachments, with `menu_order` 1 then 2, so previous and next links resolve. Attachment pages are enabled (`wp_attachment_pages_enabled=1`) because a new WordPress 7.1 site leaves them off and redirects those URLs to the file |
| Aligned blockquotes | `alignleft`, `alignright`, and `aligncenter` quotations |
| Threaded comments | Parent, child, and grandchild on Threaded comments. Threading is enabled to depth 5 |
| Search | `/?s=threshold` matches Image widths |
| 404 | `/not-a-real-fixture/` |
| Video control | One-second local H.264 file in `fixtures/assets/negative-control.mp4`, inserted with the `[video]` shortcode. MediaElement depends on jQuery and loads on the video post and the posts homepage, which includes that post |

The default Hello World post and sample page are removed. Permalinks are `/%postname%/`. The site timezone is UTC. Search-engine visibility is discouraged.

## Shutdown and reset

Stop containers and keep the database and uploads:

```bash
scripts/down.sh
```

That runs `docker compose --profile tools down`.

Delete the database and WordPress volumes, then import again on the next start:

```bash
scripts/reset.sh
scripts/up.sh
```

`scripts/reset.sh` runs `docker compose --profile tools down -v`. It does not modify theme files in this repository.

## Validation

See [runtime validation](docs/validation.md) for the observed WordPress versions and fixture checks.

### Functional regression baseline

Run from the repository root with Node.js 24 and Docker Compose. Free port 18080 if the earlier Phase 2 or isolated validation project is using it. Stop only that project's WordPress container. The functional script uses the separate `twentysixteen-lab-functional` Compose project.

```bash
sha256sum --quiet -c docs/twentysixteen-original.sha256
npm ci
npx playwright install chromium
bash scripts/functional-env.sh up
npm test
bash scripts/functional-env.sh down
```

On a fresh Linux machine, use `npx playwright install --with-deps chromium` to install the browser and its system dependencies. The shutdown command retains functional test volumes. The default port 8080 project is independent of these commands.

Coverage, fixture limitations, and original-theme defects are recorded in the [functional baseline](docs/functional-baseline.md).

### Visual regression baseline

See the [visual baseline](docs/visual-baseline.md) for the pinned screenshot environment and reference generation and comparison commands.

### Accessibility baseline

See the [accessibility baseline](docs/accessibility-baseline.md) for scan commands, existing findings, and manual checks.

### Modernised arm and performance comparison

On the isolated stack, select the modernised arm and run the existing suites against the original baselines:

```bash
THEME_ARM=twentysixteen-modernised bash scripts/functional-env.sh up
THEME_ARM=twentysixteen-modernised npm test
bash scripts/visual-test.sh compare
bash scripts/accessibility-test.sh
bash scripts/functional-env.sh down
```

The functional suite expects the original arm by default. The modernised arm omits jQuery and Migrate where the two theme scripts were their only consumers. MediaElement and the Customizer retain their dependencies. The modernised arm passed all 48 existing tests against the original baselines.

The [original measurements](benchmarks/before/fixture-index.json) and [modernised measurements](benchmarks/after/fixture-index.json) record three navigations per arm to `/fixture-index/`, after one unrecorded warm-up. Both used the pinned Playwright Chromium container, mobile emulation at 390 × 844, 4× CPU slowdown and network emulation at 10 Mbps down, 5 Mbps up and 40 ms latency. Each navigation used a fresh context with the browser cache disabled. All scripts loaded normally. JavaScript payload uses Resource Timing for external JavaScript, with encoded body, decoded body and total transfer bytes recorded separately. Timings run from navigation start.

## Limitations

- WordPress core in this lab is 7.1.5, not the audited 7.3-alpha checkout. jQuery Migrate is 3.4.1 here and declared as 3.6.0 in that checkout. The database schema revisions differ (`61833` versus `64486`).
- Twenty Sixteen is not bundled with WordPress 7.1.5. It is mounted from this repository.
- Authentication salts are generated into the Docker volume on first start and are not committed. Public pages do not depend on them.
- The measurements cover one fixture route and three cold-browser navigations per arm on one host. They do not establish production timing gains.
- Social menu URLs point at public hosts so the theme CSS can choose icons. The fixture does not embed remote images.
- The lab is local only. Nothing here deploys it.

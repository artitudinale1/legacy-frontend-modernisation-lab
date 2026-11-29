# Original environment runtime validation

Validated on 29 November 2026 using a separate Compose project, `twentysixteen-lab-phase2`, at `http://127.0.0.1:18080`. It used the repository's startup, import, and reset scripts and mounted the repository's original theme and fixtures. The temporary Compose copy used absolute bind paths so the Docker daemon could see the files. The pre-existing project at port 8080 had fixture version 1 and was preserved.

## Runtime and version control

- Docker Engine 29.10.0 (API 1.57) and Compose v5.8.1. The three local image digests and the `linux/amd64` platform matched the values in the README. The Compose file now pins those verified digests.
- MariaDB 11.8.10 and WordPress 7.1.5 (database schema 61833) ran with healthy containers. PHP reported 8.3.37. WordPress published a loopback port and MariaDB had no published host port.
- The active theme was Twenty Sixteen 3.9 with slug `twentysixteen`. All 110 original theme files passed the recorded SHA-256 checksums, with full coverage of the theme directory. Docker reported a read-only theme mount, and the in-container `style.css` checksum matched the repository copy.
- WordPress reported `SCRIPT_DEBUG=false`. Public jQuery, jQuery Migrate, and comment-reply requests used the minified core files.
- The local `.env` was ignored and had mode `600`. The tracked candidate `.env.example` has empty password fields. The three live password values were absent from tracked and candidate files. The database and WordPress state, including uploads and generated configuration, live in Docker named volumes. The candidate list contained no database dumps, generated dependency directories, or WordPress runtime files.

## Startup, fixtures, and reset

- `scripts/up.sh` installed WordPress, activated Twenty Sixteen, and imported fixture version 2. A repeat via `scripts/import.sh` reported that version 2 was already imported.
- The homepage, fixture index, About page, five fixture posts, and search returned HTTP 200. Search for `threshold` included Image widths. The missing route returned HTTP 404.
- Both imported image attachment links resolved to their canonical attachment pages and returned HTTP 200. Each page linked to its sibling attachment.
- The primary menu contained the expected three levels of nesting, and the social menu contained WordPress, GitHub, and email entries. The aligned quote classes appeared in the HTML. WordPress returned three approved fixture comments with the expected parent, child, and grandchild relationships. The requested PNGs and the MP4 returned HTTP 200.
- `scripts/reset.sh` removed both named volumes in the isolated project. The next `scripts/up.sh` recreated both volumes, installed WordPress, and imported version 2 from scratch.

## Public scripts

The checks inspected HTML from unauthenticated HTTP GETs and fetched the referenced script URLs over HTTP. On the homepage, fixture index, About page, fixture posts, search, and 404 response, the first three external script tags appeared in this order.

1. `wp-includes/js/jquery/jquery.min.js?ver=3.7.1` had neither `defer` nor `async`. HTTP 200, 87,553 response-body bytes.
2. `wp-includes/js/jquery/jquery-migrate.min.js?ver=3.4.1` had neither `defer` nor `async`. HTTP 200, 13,577 response-body bytes.
3. `wp-content/themes/twentysixteen/js/functions.js?ver=20230629` had `defer` and `data-wp-strategy="defer"`. HTTP 200.

On both image attachments, `keyboard-image-navigation.js?ver=20170530` appeared directly after Migrate and before `functions.js`, with neither `defer` nor `async`. The keyboard script returned HTTP 200.

The threaded-comments post and both attachment pages also loaded `comment-reply.min.js?ver=7.1.5` with `async`, `data-wp-strategy="async"`, and `fetchpriority="low"`. The video post and the homepage both loaded MediaElement scripts. The posts homepage renders the video post, so it includes the negative control.

## Static audit comparison

The runtime served jQuery 3.7.1, matching the static audit. It served jQuery Migrate 3.4.1 and used database schema 61833, compared with Migrate 3.6.0 and schema 64486 declared in the audited WordPress 7.3 alpha checkout. The jQuery response-body sizes matched the stable package file sizes in [the source comparison](source-comparison.md). Browser execution and compressed transfer sizes were outside these HTTP checks.

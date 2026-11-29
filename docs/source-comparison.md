# Source comparison

Compared on 29 November 2026, before the environment was started.

## Audited checkout

| Item | Value |
| --- | --- |
| Path | `~/Desktop/personalProj/wordpress/wordpress-develop` |
| Commit | `f3a49308be55603048ace4322bd8453f354a8c5a` |
| `wp_version` in `src/wp-includes/version.php` | `7.3-alpha-65762-src` |
| `wp_db_version` | `64486` |
| Twenty Sixteen header | Version 3.9, tested up to 7.1, requires at least 4.4, requires PHP 5.2.4 |
| jQuery declared in `script-loader.php` | 3.7.1 |
| jQuery Migrate declared in `script-loader.php` | 3.6.0 |
| jQuery UI declared in `script-loader.php` | 1.14.2 |
| MediaElement declared in `script-loader.php` | 4.2.17 |

The source checkout has no `src/wp-includes/js` tree, so the audited jQuery Migrate 3.6.0 file was not present to measure. The 35–37 KB gzip figure remains the earlier static prediction. It is not a measurement from this environment.

`twentysixteen_scripts()` in the audited theme enqueues:

- `twentysixteen-script` (`js/functions.js`), dependency `jquery`, version `20230629`, `in_footer` false, strategy `defer`.
- `twentysixteen-keyboard-image-navigation` on image attachment views, dependency `jquery`, version `20170530`, no loading strategy argument.
- `comment-reply` when the singular view has open threaded comments. The theme does not give that handle a strategy. Core does.

## Stable package

WordPress.org's version check on 29 November 2026 offered 7.1.5 as the current stable release (`https://downloads.wordpress.org/release/wordpress-7.1.5.tar.gz`).

| Item | WordPress 7.1.5 package |
| --- | --- |
| `wp_version` | `7.1.5` |
| `wp_db_version` | `61833` |
| Bundled themes | `twentytwentythree`, `twentytwentyfour`, `twentytwentyfive` |
| Twenty Sixteen | Not included |
| jQuery | 3.7.1 |
| jQuery Migrate | 3.4.1 |
| jQuery UI | 1.14.2 |
| MediaElement | 4.2.17 |
| `comment-reply` strategy | `async`, plus `fetchpriority` low |

Production file sizes from that package, using `gzip -9` on the files themselves (not an HTTP response):

| File | Raw bytes | gzip -9 bytes |
| --- | --- | --- |
| `wp-includes/js/jquery/jquery.min.js` | 87553 | 30342 |
| `wp-includes/js/jquery/jquery-migrate.min.js` | 13577 | 4869 |
| Combined | 101130 | 35211 |

## Official theme zip

`https://downloads.wordpress.org/theme/twentysixteen.3.9.zip` is Twenty Sixteen 3.9, released with the 19 August 2026 header values (tested up to 7.1). It contains 110 files, the same count as the audited theme directory.

`twentysixteen_scripts()` is identical in the zip and the audited checkout. Public script dependencies and strategies declared by the theme match.

Two files differ, and neither changes the public script dependencies:

1. `functions.php` docblock for `twentysixteen_post_thumbnail_sizes_attr()`. The zip types the attachment argument as `WP_Post`. The audited checkout types it as `WP_Post|null` and says the post may be null. The function body is the same.
2. `css/editor-blocks.css` `.wp-block` `max-width`. The zip uses `630px` with a comment about padding. The audited checkout uses `600px`. This stylesheet is for the editor.

## What this lab runs

The lab runs WordPress 7.1.5 and mounts the audited theme files from commit `f3a49308be55603048ace4322bd8453f354a8c5a`, copied to `themes/twentysixteen-original/`. The copy was checked with `diff -rq` against that checkout. `docs/twentysixteen-original.sha256` records the copied files.

The runtime therefore uses jQuery Migrate 3.4.1 from WordPress 7.1.5, while the audited core declares 3.6.0. Theme script declarations match the audit. Core schema (`wp_db_version` 61833 versus 64486) and the two theme-file differences above are the other known deltas.

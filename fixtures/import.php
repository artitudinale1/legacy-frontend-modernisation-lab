<?php
/**
 * Deterministic content for the Twenty Sixteen comparison.
 *
 * Invoked by fixtures/import.sh via `wp eval-file`.
 * Local media only. Re-running after a successful import leaves content in place.
 * A partial import (no version marker) is deleted and created again.
 */

if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) {
	fwrite( STDERR, "Run this file with WP-CLI eval-file.\n" );
	exit( 1 );
}

define( 'LFML_FIXTURE_VERSION', '2' );
define( 'LFML_META', '_lfml_fixture' );

if ( (string) get_option( 'lfml_fixture_version' ) === LFML_FIXTURE_VERSION ) {
	WP_CLI::log( 'Fixtures already imported at version ' . LFML_FIXTURE_VERSION . '.' );
	lfml_log_state();
	return;
}

require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

lfml_delete_previous_attempt();

update_option( 'blogdescription', 'Deterministic fixtures for the Twenty Sixteen comparison.' );
update_option( 'timezone_string', 'UTC' );
update_option( 'gmt_offset', '0' );
update_option( 'permalink_structure', '/%postname%/' );
update_option( 'thread_comments', '1' );
update_option( 'thread_comments_depth', '5' );
update_option( 'page_comments', '0' );
update_option( 'comment_registration', '0' );
update_option( 'require_name_email', '1' );
update_option( 'default_comment_status', 'open' );
update_option( 'default_ping_status', 'closed' );
update_option( 'comments_notify', '0' );
update_option( 'moderation_notify', '0' );
update_option( 'blog_public', '0' );
update_option( 'posts_per_page', '10' );
update_option( 'show_on_front', 'posts' );
update_option( 'uploads_use_yearmonth_folders', '0' );
// New WordPress sites disable attachment pages. Twenty Sixteen's image template,
// previous/next links, and keyboard image navigation depend on those pages.
update_option( 'wp_attachment_pages_enabled', '1' );

foreach ( array( 'hello-world' => 'post', 'sample-page' => 'page' ) as $slug => $type ) {
	$existing = get_page_by_path( $slug, OBJECT, $type );
	if ( $existing instanceof WP_Post ) {
		wp_delete_post( $existing->ID, true );
	}
}

$about_id = lfml_insert_post(
	array(
		'post_type'    => 'page',
		'post_title'   => 'About',
		'post_name'    => 'about',
		'post_date'    => '2026-01-01 08:00:00',
		'post_content' => '<p>About this fixture set.</p>',
	)
);

$index_id = lfml_insert_post(
	array(
		'post_type'    => 'page',
		'post_title'   => 'Fixture index',
		'post_name'    => 'fixture-index',
		'post_date'    => '2026-01-01 08:05:00',
		'post_content' => '',
	)
);

$image_post_id = lfml_insert_post(
	array(
		'post_type'    => 'post',
		'post_title'   => 'Image widths',
		'post_name'    => 'image-widths',
		'post_date'    => '2026-01-02 09:00:00',
		'post_content' => '',
	)
);

$quote_id = lfml_insert_post(
	array(
		'post_type'    => 'post',
		'post_title'   => 'Aligned blockquotes',
		'post_name'    => 'aligned-blockquotes',
		'post_date'    => '2026-01-03 09:00:00',
		'post_content' => implode(
			"\n",
			array(
				'<p>Aligned quotations.</p>',
				'<blockquote class="alignleft"><p>Left aligned quotation.</p></blockquote>',
				'<blockquote class="alignright"><p>Right aligned quotation.</p></blockquote>',
				'<blockquote class="aligncenter"><p>Center aligned quotation.</p></blockquote>',
				'<p>Trailing paragraph after the quotations.</p>',
			)
		),
	)
);

$attachment_post_id = lfml_insert_post(
	array(
		'post_type'    => 'post',
		'post_title'   => 'Image attachments',
		'post_name'    => 'image-attachments',
		'post_date'    => '2026-01-04 09:00:00',
		'post_content' => '',
	)
);

$comments_post_id = lfml_insert_post(
	array(
		'post_type'      => 'post',
		'post_title'     => 'Threaded comments',
		'post_name'      => 'threaded-comments',
		'post_date'      => '2026-01-05 09:00:00',
		'post_content'   => '<p>Threaded comments fixture.</p>',
		'comment_status' => 'open',
	)
);

$video_post_id = lfml_insert_post(
	array(
		'post_type'    => 'post',
		'post_title'   => 'Video control',
		'post_name'    => 'video-control',
		'post_date'    => '2026-01-06 09:00:00',
		'post_content' => '',
	)
);

$narrow_id = lfml_sideload(
	'/fixtures/assets/narrow-400x300.png',
	$attachment_post_id,
	'Narrow fixture 400 by 300',
	'Solid fixture image, 400 by 300 pixels',
	1
);
$wide_attachment_id = lfml_sideload(
	'/fixtures/assets/wide-1200x800.png',
	$attachment_post_id,
	'Wide fixture 1200 by 800',
	'Solid fixture image, 1200 by 800 pixels',
	2
);
$wide_inline_id = lfml_sideload(
	'/fixtures/assets/wide-1200x800.png',
	$image_post_id,
	'Inline wide fixture 1200 by 800',
	'Solid fixture image, 1200 by 800 pixels',
	0
);
$narrow_inline_id = lfml_sideload(
	'/fixtures/assets/narrow-400x300.png',
	$image_post_id,
	'Inline narrow fixture 400 by 300',
	'Solid fixture image, 400 by 300 pixels',
	0
);
$video_id = lfml_sideload(
	'/fixtures/assets/negative-control.mp4',
	$video_post_id,
	'Negative control video',
	'',
	0
);

flush_rewrite_rules( true );

wp_update_post(
	array(
		'ID'           => $image_post_id,
		'post_content' => implode(
			"\n",
			array(
				'<p>Images on either side of the 840 pixel content-width threshold.</p>',
				'<figure>',
				wp_get_attachment_image( $wide_inline_id, 'full' ),
				'<figcaption>Wide fixture, 1200 by 800 pixels.</figcaption>',
				'</figure>',
				'<figure>',
				wp_get_attachment_image( $narrow_inline_id, 'full' ),
				'<figcaption>Narrow fixture, 400 by 300 pixels.</figcaption>',
				'</figure>',
			)
		),
	)
);

wp_update_post(
	array(
		'ID'           => $attachment_post_id,
		'post_content' => implode(
			"\n",
			array(
				'<p>Parent post for previous and next image navigation.</p>',
				'<p><a href="' . esc_url( get_permalink( $narrow_id ) ) . '">Narrow attachment</a></p>',
				'<p><a href="' . esc_url( get_permalink( $wide_attachment_id ) ) . '">Wide attachment</a></p>',
			)
		),
	)
);

$video_url = wp_get_attachment_url( $video_id );
if ( ! is_string( $video_url ) || '' === $video_url ) {
	WP_CLI::error( 'Video attachment URL was empty.' );
}

wp_update_post(
	array(
		'ID'           => $video_post_id,
		'post_content' => implode(
			"\n",
			array(
				'<p>Negative control. The video shortcode loads MediaElement, which depends on jQuery.</p>',
				'[video width="320" height="180" mp4="' . esc_url( $video_url ) . '"]',
			)
		),
	)
);

$index_items = array(
	array( 'Image widths', get_permalink( $image_post_id ) ),
	array( 'Aligned blockquotes', get_permalink( $quote_id ) ),
	array( 'Image attachments', get_permalink( $attachment_post_id ) ),
	array( 'Narrow attachment', get_permalink( $narrow_id ) ),
	array( 'Wide attachment', get_permalink( $wide_attachment_id ) ),
	array( 'Threaded comments', get_permalink( $comments_post_id ) ),
	array( 'Video control', get_permalink( $video_post_id ) ),
	array( 'Search for threshold', home_url( '/?s=threshold' ) ),
	array( 'Missing page', home_url( '/not-a-real-fixture/' ) ),
);
$index_html = array( '<ul>' );
foreach ( $index_items as $item ) {
	$index_html[] = '<li><a href="' . esc_url( $item[1] ) . '">' . esc_html( $item[0] ) . '</a></li>';
}
$index_html[] = '</ul>';
wp_update_post(
	array(
		'ID'           => $index_id,
		'post_content' => implode( "\n", $index_html ),
	)
);

$parent_comment = lfml_insert_comment( $comments_post_id, 0, 'Fixture Reader', 'reader@example.com', 'Parent comment.', '2026-01-05 12:00:00' );
$child_comment  = lfml_insert_comment( $comments_post_id, $parent_comment, 'Fixture Reply', 'reply@example.com', 'Child comment.', '2026-01-05 12:05:00' );
lfml_insert_comment( $comments_post_id, $child_comment, 'Fixture Nested', 'nested@example.com', 'Grandchild comment.', '2026-01-05 12:10:00' );

$primary_id = lfml_create_menu( 'Primary' );
$home_item  = lfml_menu_custom( $primary_id, 'Home', home_url( '/' ), 0, 1 );
unset( $home_item );
$index_item = lfml_menu_post( $primary_id, $index_id, 0, 2 );
lfml_menu_post( $primary_id, $about_id, $index_item, 3 );
$widths_item = lfml_menu_post( $primary_id, $image_post_id, $index_item, 4 );
lfml_menu_post( $primary_id, $attachment_post_id, $widths_item, 5 );
lfml_menu_post( $primary_id, $quote_id, $index_item, 6 );
lfml_menu_post( $primary_id, $comments_post_id, $index_item, 7 );
lfml_menu_post( $primary_id, $video_post_id, $index_item, 8 );

$social_id = lfml_create_menu( 'Social' );
lfml_menu_custom( $social_id, 'WordPress', 'https://wordpress.org/', 0, 1 );
lfml_menu_custom( $social_id, 'GitHub', 'https://github.com/wordpress', 0, 2 );
lfml_menu_custom( $social_id, 'Email', 'mailto:social@example.com', 0, 3 );

set_theme_mod(
	'nav_menu_locations',
	array(
		'primary' => $primary_id,
		'social'  => $social_id,
	)
);

update_option( 'lfml_fixture_version', LFML_FIXTURE_VERSION );
WP_CLI::success( 'Imported Twenty Sixteen fixtures version ' . LFML_FIXTURE_VERSION . '.' );
lfml_log_state();

/**
 * Prints the active theme version and whether SCRIPT_DEBUG is enabled.
 */
function lfml_log_state() {
	$theme = wp_get_theme( 'twentysixteen' );
	WP_CLI::log( 'Theme: ' . $theme->get( 'Name' ) . ' ' . $theme->get( 'Version' ) . ' status=' . $theme->get( 'Status' ) );
	WP_CLI::log( 'SCRIPT_DEBUG=' . ( SCRIPT_DEBUG ? 'true' : 'false' ) );
	WP_CLI::log( 'Home: ' . home_url( '/' ) );
}

/**
 * Removes an unfinished fixture import and menus this script owns.
 */
function lfml_delete_previous_attempt() {
	foreach ( array( 'post', 'page', 'attachment' ) as $type ) {
		$posts = get_posts(
			array(
				'post_type'   => $type,
				'post_status' => 'any',
				'numberposts' => -1,
				'meta_key'    => LFML_META,
				'meta_value'  => '1',
			)
		);
		foreach ( $posts as $post ) {
			wp_delete_post( $post->ID, true );
		}
	}

	foreach ( array( 'Primary', 'Social' ) as $name ) {
		$menu = wp_get_nav_menu_object( $name );
		if ( $menu instanceof WP_Term ) {
			wp_delete_nav_menu( $menu->term_id );
		}
	}
}

/**
 * Inserts a fixture post or page.
 *
 * @param array<string, mixed> $args Post arguments. comment_status defaults to closed.
 * @return int Post ID.
 */
function lfml_insert_post( array $args ) {
	$defaults = array(
		'post_status'    => 'publish',
		'post_author'    => 1,
		'comment_status' => 'closed',
		'ping_status'    => 'closed',
		'post_date_gmt'  => get_gmt_from_date( $args['post_date'] ),
	);
	$post_id  = wp_insert_post( wp_slash( array_merge( $defaults, $args ) ), true );
	if ( is_wp_error( $post_id ) ) {
		WP_CLI::error( $post_id->get_error_message() );
	}
	update_post_meta( $post_id, LFML_META, '1' );
	return (int) $post_id;
}

/**
 * Copies a local fixture into the media library.
 *
 * @param string $source    Absolute path inside the container.
 * @param int    $parent_id Parent post ID.
 * @param string $title     Attachment title.
 * @param string $alt       Image alt text. Ignored when empty.
 * @param int    $order     menu_order. Image attachment navigation sorts by this value.
 * @return int Attachment ID.
 */
function lfml_sideload( $source, $parent_id, $title, $alt, $order ) {
	if ( ! is_readable( $source ) ) {
		WP_CLI::error( 'Fixture asset is not readable: ' . $source );
	}

	$filename = basename( $source );
	$tmp      = wp_tempnam( $filename );
	if ( ! $tmp || ! copy( $source, $tmp ) ) {
		WP_CLI::error( 'Could not copy fixture asset: ' . $source );
	}

	$attachment_id = media_handle_sideload(
		array(
			'name'     => $filename,
			'tmp_name' => $tmp,
		),
		$parent_id,
		$title
	);
	if ( is_wp_error( $attachment_id ) ) {
		@unlink( $tmp );
		WP_CLI::error( $attachment_id->get_error_message() );
	}

	wp_update_post(
		array(
			'ID'         => $attachment_id,
			'menu_order' => $order,
		)
	);
	update_post_meta( $attachment_id, LFML_META, '1' );
	if ( '' !== $alt ) {
		update_post_meta( $attachment_id, '_wp_attachment_image_alt', $alt );
	}
	return (int) $attachment_id;
}

/**
 * Inserts an approved comment.
 *
 * @param int    $post_id Post ID.
 * @param int    $parent  Parent comment ID. Zero for a top-level comment.
 * @param string $author  Comment author.
 * @param string $email   example.com address.
 * @param string $content Comment text.
 * @param string $date    Local and GMT timestamp, Y-m-d H:i:s.
 * @return int Comment ID.
 */
function lfml_insert_comment( $post_id, $parent, $author, $email, $content, $date ) {
	$comment_id = wp_insert_comment(
		array(
			'comment_post_ID'      => $post_id,
			'comment_parent'       => $parent,
			'comment_author'       => $author,
			'comment_author_email' => $email,
			'comment_author_url'   => '',
			'comment_content'      => $content,
			'comment_approved'     => '1',
			'comment_type'         => 'comment',
			'comment_date'         => $date,
			'comment_date_gmt'     => $date,
		)
	);
	if ( ! $comment_id ) {
		WP_CLI::error( 'Could not insert comment on post ' . $post_id );
	}
	return (int) $comment_id;
}

/**
 * Creates an empty navigation menu.
 *
 * @param string $name Menu name.
 * @return int Menu term ID.
 */
function lfml_create_menu( $name ) {
	$menu_id = wp_create_nav_menu( $name );
	if ( is_wp_error( $menu_id ) ) {
		WP_CLI::error( $menu_id->get_error_message() );
	}
	return (int) $menu_id;
}

/**
 * Adds a post or page to a menu.
 *
 * @param int $menu_id   Menu term ID.
 * @param int $post_id   Post or page ID.
 * @param int $parent_id Parent menu item ID.
 * @param int $position  Menu order.
 * @return int Menu item ID.
 */
function lfml_menu_post( $menu_id, $post_id, $parent_id, $position ) {
	$post = get_post( $post_id );
	if ( ! $post instanceof WP_Post ) {
		WP_CLI::error( 'Missing menu target ' . $post_id );
	}
	$item_id = wp_update_nav_menu_item(
		$menu_id,
		0,
		array(
			'menu-item-title'     => $post->post_title,
			'menu-item-object'    => $post->post_type,
			'menu-item-object-id' => $post->ID,
			'menu-item-type'      => 'post_type',
			'menu-item-status'    => 'publish',
			'menu-item-parent-id' => $parent_id,
			'menu-item-position'  => $position,
		)
	);
	if ( is_wp_error( $item_id ) || ! $item_id ) {
		WP_CLI::error( 'Could not add menu item for ' . $post->post_title );
	}
	return (int) $item_id;
}

/**
 * Adds a custom URL to a menu.
 *
 * @param int    $menu_id   Menu term ID.
 * @param string $title     Link text.
 * @param string $url       URL. Social items use hosts matched by the theme CSS.
 * @param int    $parent_id Parent menu item ID.
 * @param int    $position  Menu order.
 * @return int Menu item ID.
 */
function lfml_menu_custom( $menu_id, $title, $url, $parent_id, $position ) {
	$item_id = wp_update_nav_menu_item(
		$menu_id,
		0,
		array(
			'menu-item-title'     => $title,
			'menu-item-url'       => $url,
			'menu-item-type'      => 'custom',
			'menu-item-status'    => 'publish',
			'menu-item-parent-id' => $parent_id,
			'menu-item-position'  => $position,
		)
	);
	if ( is_wp_error( $item_id ) || ! $item_id ) {
		WP_CLI::error( 'Could not add custom menu item ' . $title );
	}
	return (int) $item_id;
}

<?php
/**
 * Plugin Name:       Geodesign UX Card Game
 * Plugin URI:        https://futureenvironmentslab.co.uk/tools/
 * Description:       Geodesign UX: Processes for Climate Futuring. A digital tabletop card game with five stage gameboards, the full card pack, blank cards, a Methods Helper, post-its and PDF export. Add it to any page with the [geodesign_ux] shortcode or the "Geodesign UX Card Game" block.
 * Version:           1.0.0
 * Requires at least: 5.8
 * Requires PHP:      7.4
 * Author:            Future Environments Lab
 * Author URI:        https://futureenvironmentslab.co.uk/
 * License:           GPL-2.0-or-later
 * Text Domain:       geodesign-ux
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'GEODESIGN_UX_VERSION', '1.0.0' );

/**
 * URL of the game page bundled with the plugin (the version busts browser caches after updates).
 */
function geodesign_ux_game_url() {
	return add_query_arg( 'v', GEODESIGN_UX_VERSION, plugins_url( 'game/index.html', __FILE__ ) );
}

/**
 * Shortcode: [geodesign_ux]
 *
 * Attributes:
 *   width       Max width of the game, e.g. "100%" or "1200px". Default "100%".
 *   fullscreen  "yes" (default) shows a Full screen button under the game, "no" hides it.
 *   title       Accessible title of the embedded game.
 */
function geodesign_ux_shortcode( $atts ) {
	$atts = shortcode_atts(
		array(
			'width'      => '100%',
			'fullscreen' => 'yes',
			'title'      => __( 'Geodesign UX card game', 'geodesign-ux' ),
		),
		$atts,
		'geodesign_ux'
	);

	wp_enqueue_style( 'geodesign-ux-embed' );
	wp_enqueue_script( 'geodesign-ux-embed' );

	$id    = 'geodesign-ux-' . wp_unique_id();
	$width = preg_match( '/^\d+(\.\d+)?(px|%|rem|em|vw)$/', trim( $atts['width'] ) ) ? trim( $atts['width'] ) : '100%';

	$html  = '<div class="geodesign-ux" id="' . esc_attr( $id ) . '" style="max-width:' . esc_attr( $width ) . '">';
	$html .= '<div class="geodesign-ux__frame">';
	$html .= '<iframe src="' . esc_url( geodesign_ux_game_url() ) . '" title="' . esc_attr( $atts['title'] ) . '" loading="lazy" allow="fullscreen; clipboard-write; autoplay" allowfullscreen></iframe>';
	$html .= '</div>';
	if ( 'no' !== strtolower( $atts['fullscreen'] ) ) {
		$html .= '<p class="geodesign-ux__bar"><button type="button" class="geodesign-ux__fs" data-target="' . esc_attr( $id ) . '">' . esc_html__( 'Full screen', 'geodesign-ux' ) . '</button>';
		$html .= ' <a class="geodesign-ux__open" href="' . esc_url( geodesign_ux_game_url() ) . '" target="_blank" rel="noopener">' . esc_html__( 'Open in a new tab', 'geodesign-ux' ) . '</a></p>';
	}
	$html .= '</div>';
	return $html;
}
add_shortcode( 'geodesign_ux', 'geodesign_ux_shortcode' );

/**
 * Front-end styles and the small full-screen helper.
 */
function geodesign_ux_register_assets() {
	wp_register_style( 'geodesign-ux-embed', false, array(), GEODESIGN_UX_VERSION );
	wp_add_inline_style(
		'geodesign-ux-embed',
		'.geodesign-ux{margin:0 auto 1.5em;width:100%}' .
		'.geodesign-ux__frame{position:relative;width:100%;aspect-ratio:16/9;background:#0e261b;border-radius:12px;overflow:hidden}' .
		'.geodesign-ux__frame iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block}' .
		'.geodesign-ux:fullscreen .geodesign-ux__frame,.geodesign-ux:-webkit-full-screen .geodesign-ux__frame{height:100vh;aspect-ratio:auto;border-radius:0}' .
		'.geodesign-ux:fullscreen .geodesign-ux__bar{display:none}' .
		'.geodesign-ux__bar{display:flex;gap:12px;align-items:center;margin:.6em 0 0;font-size:15px}' .
		'.geodesign-ux__fs{background:#0e261b;color:#fff;border:0;border-radius:10px;padding:.55em 1.1em;font-weight:700;cursor:pointer}' .
		'.geodesign-ux__fs:hover{background:#163d2b}.geodesign-ux__open{color:#0e261b;font-weight:700}'
	);
	wp_register_script( 'geodesign-ux-embed', false, array(), GEODESIGN_UX_VERSION, true );
	wp_add_inline_script(
		'geodesign-ux-embed',
		'document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".geodesign-ux__fs");if(!b)return;var el=document.getElementById(b.getAttribute("data-target"));if(!el)return;var f=el.requestFullscreen||el.webkitRequestFullscreen;if(f){try{f.call(el)}catch(err){}}});'
	);
}
add_action( 'init', 'geodesign_ux_register_assets' );

/**
 * Block editor: a "Geodesign UX Card Game" block that renders the shortcode (no build step needed).
 */
function geodesign_ux_register_block() {
	if ( ! function_exists( 'register_block_type' ) ) {
		return;
	}
	wp_register_script(
		'geodesign-ux-block',
		plugins_url( 'block.js', __FILE__ ),
		array( 'wp-blocks', 'wp-element', 'wp-server-side-render', 'wp-block-editor' ),
		GEODESIGN_UX_VERSION,
		true
	);
	register_block_type(
		'geodesign-ux/game',
		array(
			'editor_script'   => 'geodesign-ux-block',
			'render_callback' => function () {
				return geodesign_ux_shortcode( array() );
			},
		)
	);
}
add_action( 'init', 'geodesign_ux_register_block' );

/**
 * Settings > Geodesign UX: how to use the plugin, with a preview.
 */
function geodesign_ux_admin_menu() {
	add_options_page(
		__( 'Geodesign UX Card Game', 'geodesign-ux' ),
		__( 'Geodesign UX', 'geodesign-ux' ),
		'manage_options',
		'geodesign-ux',
		'geodesign_ux_admin_page'
	);
}
add_action( 'admin_menu', 'geodesign_ux_admin_menu' );

function geodesign_ux_admin_page() {
	wp_enqueue_style( 'geodesign-ux-embed' );
	wp_enqueue_script( 'geodesign-ux-embed' );
	echo '<div class="wrap"><h1>' . esc_html__( 'Geodesign UX Card Game', 'geodesign-ux' ) . '</h1>';
	echo '<p>' . esc_html__( 'Add the game to any page or post with this shortcode, or insert the "Geodesign UX Card Game" block:', 'geodesign-ux' ) . '</p>';
	echo '<p><code>[geodesign_ux]</code> &nbsp; <code>[geodesign_ux width="1200px"]</code> &nbsp; <code>[geodesign_ux fullscreen="no"]</code></p>';
	echo '<p>' . esc_html__( 'Each player\'s session is saved in their own browser. Sessions can be exported as a PDF from inside the game.', 'geodesign-ux' ) . '</p>';
	echo '<h2>' . esc_html__( 'Preview', 'geodesign-ux' ) . '</h2><div style="max-width:1100px">' . geodesign_ux_shortcode( array() ) . '</div></div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- built from escaped parts.
}

/**
 * "Settings" link on the Plugins screen.
 */
function geodesign_ux_action_links( $links ) {
	array_unshift( $links, '<a href="' . esc_url( admin_url( 'options-general.php?page=geodesign-ux' ) ) . '">' . esc_html__( 'Settings', 'geodesign-ux' ) . '</a>' );
	return $links;
}
add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'geodesign_ux_action_links' );

<?php
namespace VPBP;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class CustomColumn {
	function __construct() {
		add_filter(
			'manage_video-player-block_posts_columns',
			[ $this, 'manageColumns' ]
		);
		add_action(
			'manage_video-player-block_posts_custom_column',
			[ $this, 'manageCustomColumns' ],
			10,
			2
		);
	}

	function manageColumns( $columns ) {
		unset( $columns['date'] );
		// Only show the shortcode column if the shortcode is actually registered.
		if ( shortcode_exists( 'vpbp_video_player' ) ) {
			$columns['shortcode'] = __( 'Shortcode', 'video-player-block' );
		}
		$columns['date'] = __( 'Date', 'video-player-block' );
		return $columns;
	}

	function manageCustomColumns( $column_name, $post_id ) {
		if ( 'shortcode' === $column_name && shortcode_exists( 'vpbp_video_player' ) ) {
			$shortcode = sprintf( '[vpbp_video_player id=%d]', $post_id );
			printf(
				'<div class="vpbp-admin-shortcode" id="vpbp-admin-shortcode-%s">
					<input value="%s" size="%d" onclick="vpbpCopyShortcode(\'%s\')" readonly>
					<span class="vpbp-tooltip">%s</span>
				</div>',
				esc_attr( $post_id ),
				esc_attr( $shortcode ),
				(int) strlen( $shortcode ),
				esc_js( $post_id ),
				esc_html__( 'Copy To Clipboard', 'video-player-block' )
			);
		}
	}
}
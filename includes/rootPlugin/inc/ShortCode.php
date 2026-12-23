<?php
namespace VPBP;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class ShortCode {
	function __construct() {
		add_shortcode( 'vpbp_video_player', [ $this, 'vpbp_shortcode' ] );
		// Old tag, kept so existing pages keep working.
		if ( ! shortcode_exists( 'video_player' ) ) {
			add_shortcode( 'video_player', [ $this, 'vpbp_shortcode' ] );
		}
	}

	function vpbp_shortcode( $atts ) {
		$post_id = isset( $atts['id'] ) ? intval( $atts['id'] ) : 0;
		if ( ! $post_id ) {
			return '';
		}
		$post = get_post( $post_id );
		// Only Video Player posts: the id must not pull in another post type's content.
		if ( ! $post || 'video-player-block' !== $post->post_type ) {
			return '';
		}
		if ( post_password_required( $post ) ) {
			return get_the_password_form( $post );
		}
		switch ( $post->post_status ) {
			case 'publish':
				return $this->displayContent( $post );

			case 'private':
				if ( current_user_can( 'read_private_posts' ) ) {
					return $this->displayContent( $post );
				}
				return '';

			case 'draft':
			case 'pending':
			case 'future':
				if ( current_user_can( 'edit_post', $post_id ) ) {
					return $this->displayContent( $post );
				}
				return '';

			default:
				return '';
		}
	}

	function displayContent( $post ) {
		$block = $this->findPlayer( parse_blocks( $post->post_content ) );

		// render_block() output is trusted WordPress core output — no need for wp_kses_post().
		return $block ? render_block( $block ) : '';
	}

	// The first player, also when it sits inside a Group or Columns.
	private function findPlayer( $blocks ) {
		foreach ( $blocks as $block ) {
			if ( 'vpb/video' === $block['blockName'] ) {
				return $block;
			}
			$found = $this->findPlayer( $block['innerBlocks'] );
			if ( $found ) {
				return $found;
			}
		}
		return null;
	}
}

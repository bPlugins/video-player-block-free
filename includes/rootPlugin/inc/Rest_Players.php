<?php
namespace VPBP;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The REST API of the players. The editor needs it, visitors do not, so reading
 * asks for the same capability as writing a post.
 */
class Rest_Players extends \WP_REST_Posts_Controller {
	public function get_items_permissions_check( $request ) {
		return $this->can_read() ? parent::get_items_permissions_check( $request ) : $this->refuse();
	}

	public function get_item_permissions_check( $request ) {
		return $this->can_read() ? parent::get_item_permissions_check( $request ) : $this->refuse();
	}

	private function can_read() {
		return current_user_can( 'edit_posts' );
	}

	private function refuse() {
		return new \WP_Error(
			'rest_forbidden',
			__( 'Sorry, you are not allowed to do that.', 'video-player-block' ),
			array( 'status' => rest_authorization_required_code() )
		);
	}
}

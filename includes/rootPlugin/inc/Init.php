<?php
namespace VPBP;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Init {
    function __construct() {
        add_action( 'init', [ $this, 'onInit' ] );
    }
    function onInit() {
		$this->vpbp_register_blocks();
		register_post_type('video-player-block', [
			'label' => __('Video Player', 'video-player-block'),
			'labels' => [
				'name'                  => __('Video Player', 'video-player-block'),
				'singular_name'         => __('Video Player', 'video-player-block'),
				'add_new'               => __('Add New', 'video-player-block'),
				'add_new_item'          => __('Add New Video Player', 'video-player-block'),
				'edit_item'             => __('Edit Video Player', 'video-player-block'),
				'new_item'              => __('New Video Player', 'video-player-block'),
				'view_item'             => __('View Video Player', 'video-player-block'),
				'view_items'            => __('View Video Players', 'video-player-block'),
				'search_items'          => __('Search Video Players', 'video-player-block'),
				'not_found'             => __('No Video Player found.', 'video-player-block'),
				'not_found_in_trash'    => __('No Video Player found in Trash.', 'video-player-block'),
				'all_items'             => __('All Video Players', 'video-player-block'),
				'archives'              => __('Video Player Archives', 'video-player-block'),
				'item_published'        => __('Video Player Published', 'video-player-block'),
				'item_updated'          => __('Video Player Updated', 'video-player-block'),
			],
            'show_in_rest' => true,
            'rest_controller_class' => Rest_Players::class,
            // Players have no page of their own: the shortcode and the admin screens show them.
            'public' => false,
            'show_ui' => true,
			'menu_icon' => 'data:image/svg+xml;base64,' . base64_encode('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path fill="#f0f6fc99" fill-rule="evenodd" d="M3.5 2h13A1.5 1.5 0 0 1 18 3.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 2 12.5v-9A1.5 1.5 0 0 1 3.5 2zM8 5v6l5-3z"/><rect fill="#f0f6fc99" x="2" y="16" width="16" height="2" rx="1"/></svg>'),
            'template' => [['vpb/video']],
        ]);

	}

	function vpbp_register_blocks() {
        $blocks_path = VPBP_DIR_PATH . '/build/blocks/';
        $all_blocks  = glob( $blocks_path . '*', GLOB_ONLYDIR );

        if ( empty( $all_blocks ) ) {
            return;
        }

        foreach ( $all_blocks as $block_path ) {
			register_block_type( $block_path );
        }
    }
}
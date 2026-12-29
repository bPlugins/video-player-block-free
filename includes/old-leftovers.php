<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Version 2.3.1 and older left an option, a per-user flag and an entry in the shared
 * fs_lite_accounts option behind. Remove only this plugin's own keys, once.
 */
function vpbp_forget_old_leftovers() {
	if ( get_option( 'vpbp_old_leftovers_cleaned' ) || wp_doing_ajax() || ! current_user_can( 'manage_options' ) ) {
		return;
	}
	delete_option( 'video-player-block-redirect' );
	delete_metadata( 'user', 0, 'bpl_bfcm2026_video_player_block_dismissed', '', true );

	$accounts = get_option( 'fs_lite_accounts' );
	if ( is_array( $accounts ) ) {
		$before = $accounts;
		foreach ( array( 'plugin_data', 'sites', 'admin_notices' ) as $group ) {
			if ( isset( $accounts[ $group ] ) && is_array( $accounts[ $group ] ) ) {
				unset( $accounts[ $group ]['video-player-block'] );
			}
		}
		if ( $accounts !== $before ) {
			update_option( 'fs_lite_accounts', $accounts );
		}
	}
	update_option( 'vpbp_old_leftovers_cleaned', 1 );
}
add_action( 'admin_init', 'vpbp_forget_old_leftovers' );

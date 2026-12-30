<?php
/**
 * Uninstall handler for Video Player Block.
 *
 * Cleans up plugin data when the plugin is deleted from the admin.
 * Only runs if the user has opted in via the "Delete data on uninstall" setting.
 *
 * @package VPBP
 */

// Exit if not called by WordPress.
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

// Pro uses the same posts and options, and so does a second copy of this plugin.
// Keep everything while another plugin with this text domain is installed, whatever its folder is called.
if ( ! function_exists( 'get_plugins' ) ) {
	require_once ABSPATH . 'wp-admin/includes/plugin.php';
}
// WP_UNINSTALL_PLUGIN names the first plugin of a bulk delete, so this one is recognised by its folder.
foreach ( get_plugins() as $vpbp_file => $vpbp_data ) {
	if ( basename( __DIR__ ) !== dirname( $vpbp_file ) && in_array( $vpbp_data['TextDomain'] ?? '', array( 'video-player-block' ), true ) ) {
		return;
	}
}

/** Removes this site's players and options, if its own setting asks for it. Not a named function: two copies can be deleted in one request. */
$vpbp_uninstall_site = static function () {
	if ( ! get_option( 'vpbp_delete_data_on_uninstall', false ) ) {
		return false;
	}

	global $wpdb;

	// 1. Delete all 'video-player-block' custom post type posts and their meta/revisions efficiently.
	// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Direct query is required in uninstall.php; caching is irrelevant as data is being permanently deleted.
	$post_ids = $wpdb->get_col( $wpdb->prepare( "SELECT ID FROM $wpdb->posts WHERE post_type = %s", 'video-player-block' ) );

	if ( ! empty( $post_ids ) ) {
		foreach ( $post_ids as $post_id ) {
			wp_delete_post( $post_id, true ); // Force delete (bypass trash).
		}
	}

	// 2. Delete plugin options.
	delete_option( 'vpbp_delete_data_on_uninstall' );
	delete_option( 'vpbp_review_state' );
	delete_option( 'vpbp_activation_redirect' );
	delete_option( 'vpbp_redirected_once' );
	delete_option( 'vpbp_old_leftovers_cleaned' );
	// Left behind by the Freemius SDK that older versions bundled.
	delete_option( 'video-player-block-redirect' );

	return true;
};

$vpbp_cleaned = true;
if ( is_multisite() ) {
	foreach ( get_sites( array( 'fields' => 'ids', 'number' => 0 ) ) as $vpbp_site_id ) {
		switch_to_blog( $vpbp_site_id );
		$vpbp_cleaned = $vpbp_uninstall_site() && $vpbp_cleaned;
		restore_current_blog();
	}
} else {
	$vpbp_cleaned = $vpbp_uninstall_site();
}

// Users are shared by the whole network, so their entries go only when no site keeps its data.
if ( ! $vpbp_cleaned ) {
	return;
}

// 3. Delete per-user onboarding-tour dismissal flags.
foreach ( [ 'bpl_bfcm2026_video_player_block_dismissed', 'vpbp_onboarding_dismissed', 'vpbp_onboarding_dashboard_dismissed', 'vpbp_onboarding_adminmenu_dismissed', 'vpbp_onboarding_cpteditor_dismissed', 'vpbp_onboarding_cptlist_dismissed' ] as $vpbp_meta_key ) {
	delete_metadata( 'user', 0, $vpbp_meta_key, '', true );
}
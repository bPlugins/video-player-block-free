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

$vpbp_is_delete_data = get_option( 'vpbp_delete_data_on_uninstall', false );

if ( ! $vpbp_is_delete_data ) {
	return;
}

// Pro uses the same posts and options, and so does a second copy of this plugin.
// Keep everything while another plugin with this text domain is installed, whatever its folder is called.
if ( ! function_exists( 'get_plugins' ) ) {
	require_once ABSPATH . 'wp-admin/includes/plugin.php';
}
foreach ( get_plugins() as $vpbp_file => $vpbp_data ) {
	if ( WP_UNINSTALL_PLUGIN !== $vpbp_file && in_array( $vpbp_data['TextDomain'] ?? '', array( 'video-player-block' ), true ) ) {
		return;
	}
}

global $wpdb;

// 1. Delete all 'video-player-block' custom post type posts and their meta/revisions efficiently.
// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Direct query is required in uninstall.php; caching is irrelevant as data is being permanently deleted.
$vpbp_post_ids = $wpdb->get_col( $wpdb->prepare( "SELECT ID FROM $wpdb->posts WHERE post_type = %s", 'video-player-block' ) );

if ( ! empty( $vpbp_post_ids ) ) {
	foreach ( $vpbp_post_ids as $vpbp_post_id ) {
		wp_delete_post( $vpbp_post_id, true ); // Force delete (bypass trash).
	}
}

// 2. Delete plugin options.
delete_option( 'vpbp_delete_data_on_uninstall' );
delete_option( 'vpbp_review_state' );
delete_option( 'vpbp_activation_redirect' );
delete_option( 'vpbp_redirected_once' );
delete_option( 'vpbp_sdk_entry_cleaned' );
delete_option( 'vpbp_old_leftovers_cleaned' );
// Left behind by the Freemius SDK that older versions bundled.
delete_option( 'video-player-block-opt_in' );
delete_option( 'video-player-block-marketing-allowed' );
delete_option( 'video-player-block-redirect' );

// 3. Delete per-user onboarding-tour dismissal flags.
foreach ( [ 'bpl_bfcm2026_video_player_block_dismissed', 'vpbp_onboarding_dismissed', 'vpbp_onboarding_dashboard_dismissed', 'vpbp_onboarding_adminmenu_dismissed', 'vpbp_onboarding_cpteditor_dismissed', 'vpbp_onboarding_cptlist_dismissed' ] as $vpbp_meta_key ) {
	delete_metadata( 'user', 0, $vpbp_meta_key, '', true );
}
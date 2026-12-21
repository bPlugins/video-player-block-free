<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

/**
 * Older versions kept the Freemius SDK in vendor/freemius-lite and listed it in the
 * fs_active_plugins option. Another Freemius plugin that still picks that path as the
 * newest SDK would stop with a fatal error, so remove the old entry once.
 */
function vpbp_forget_old_freemius_sdk() {
	if ( get_option( 'vpbp_sdk_entry_cleaned' ) ) {
		return;
	}
	$path = plugin_basename( VPBP_DIR_PATH . 'vendor/freemius-lite' );
	$fs   = get_option( 'fs_active_plugins' );
	if ( is_object( $fs ) && isset( $fs->plugins[ $path ] ) ) {
		unset( $fs->plugins[ $path ] );
		if ( isset( $fs->newest->sdk_path ) && $path === $fs->newest->sdk_path ) {
			unset( $fs->newest );
		}
		update_option( 'fs_active_plugins', $fs );
	}
	update_option( 'vpbp_sdk_entry_cleaned', 1, false );
}

/**
 * Version 2.3.1 and older left an option, a per-user flag and an entry in the Freemius lite
 * accounts option behind. Remove only this plugin's own keys, once. Other plugins keep their
 * own entries in that shared option.
 */
function vpbp_forget_old_leftovers() {
	if ( (int) get_option( 'vpbp_old_leftovers_cleaned' ) >= 2 ) {
		return;
	}
	delete_option( 'video-player-block-redirect' );
	delete_metadata( 'user', 0, 'bpl_bfcm2026_video_player_block_dismissed', '', true );

	$accounts = get_option( 'fs_lite_accounts' );
	if ( is_array( $accounts ) ) {
		$changed = false;
		foreach ( array( 'plugin_data', 'sites', 'admin_notices' ) as $group ) {
			if ( isset( $accounts[ $group ]['video-player-block'] ) ) {
				unset( $accounts[ $group ]['video-player-block'] );
				$changed = true;
			}
		}
		if ( $changed ) {
			update_option( 'fs_lite_accounts', $accounts, false );
		}
	}
	update_option( 'vpbp_old_leftovers_cleaned', 2, false );
}
if ( is_admin() ) {
	add_action( 'admin_init', 'vpbp_forget_old_freemius_sdk' );
	add_action( 'admin_init', 'vpbp_forget_old_leftovers' );
}

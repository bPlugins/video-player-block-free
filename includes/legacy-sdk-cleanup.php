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
if ( is_admin() ) {
	add_action( 'admin_init', 'vpbp_forget_old_freemius_sdk' );
}

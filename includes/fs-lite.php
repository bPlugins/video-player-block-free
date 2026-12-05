<?php
if ( !defined( 'ABSPATH' ) ) { exit; }

/**
 * Older versions kept the full Freemius SDK in vendor/freemius-lite, and it listed itself
 * in the fs_active_plugins option. The lite SDK in its place has no fs_dynamic_init(),
 * so another Freemius plugin that still picks this path as the newest SDK stops with
 * a fatal error. Remove that old entry so it loads its own SDK again.
 */
function vpbp_forget_old_freemius_sdk() {
	global $fs_active_plugins;
	$path = plugin_basename( VPBP_DIR_PATH . 'vendor/freemius-lite' );
	$fs   = is_object( $fs_active_plugins ) ? $fs_active_plugins : get_option( 'fs_active_plugins' );
	if ( ! is_object( $fs ) || ! isset( $fs->plugins[ $path ] ) ) {
		return;
	}
	unset( $fs->plugins[ $path ] );
	if ( isset( $fs->newest->sdk_path ) && $path === $fs->newest->sdk_path ) {
		unset( $fs->newest );
	}
	update_option( 'fs_active_plugins', $fs );
}
vpbp_forget_old_freemius_sdk();

 if (!function_exists('vpb_fs')) {
        function vpb_fs() {
            global $vpb_fs;
            if (!isset($vpb_fs)) {
                require_once VPBP_DIR_PATH . 'vendor/freemius-lite/start.php';
                $vpb_fs = fs_lite_dynamic_init([
                'id'                  => '20181',
                'slug'                => 'video-player-block',
                '__FILE__'            => VPBP_DIR_PATH . 'plugin.php',
                'premium_slug'        => 'video-player-block-pro',
                'type'                => 'plugin',
                'public_key'          => 'pk_24433ae07b8acef1ebd1c99de9fa5',
                'is_premium'          => false,
                'premium_suffix'      => 'Pro',
                'has_premium_version' => true,
                'has_addons'          => false,
                'has_paid_plans'      => true,
                'is_org_compliant'    => true,
                'menu'                => array(
                    'slug'           => 'edit.php?post_type=video-player-block',
                    'first-path'     => 'edit.php?post_type=video-player-block&page=vpbp-help-demo',
                    'support'        => false,
                ),
                ]);
            }
            return $vpb_fs;
        }
        vpb_fs();
        // Show this plugin's own icon on the Freemius opt-in screen. Without it the SDK
        // looks inside its own folder and falls back to a grey plug.
        if ( method_exists( vpb_fs(), 'add_filter' ) ) vpb_fs()->add_filter( 'plugin_icon', function () {
            return wp_normalize_path( VPBP_DIR_PATH . 'public/images/icon.svg' );
        } );
        do_action('vpb_fs_loaded');
    }
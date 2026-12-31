<?php
/**
 * Plugin Name: Video Player Block - play videos beautifully on any device
 * Plugin URI: https://bplugins.com/
 * Description: A Simple, accessible, Easy to Use & fully Customizable video player.
 * Version: 2.3.3
 * Requires at least: 6.5
 * Requires PHP: 7.4
 * Author: bPlugins
 * Author URI: https://bplugins.com/
 * License: GPLv3 or later
 * License URI: https://www.gnu.org/licenses/gpl-3.0.txt
 * Text Domain: video-player-block
 */

if (!defined('ABSPATH')) {
    exit;
}

// When the Pro plugin is active, this free plugin does nothing and switches itself off.
$vpbp_pro_file   = 'video-player-block-pro/plugin.php';
// VPBP_HAS_PRO: Pro has already loaded, whatever its folder is called.
// A Pro folder removed by hand stays in the list of active plugins, so look for the file too.
$vpbp_pro_active = defined('VPBP_HAS_PRO')
    || (file_exists(WP_PLUGIN_DIR . '/' . $vpbp_pro_file)
        && (in_array($vpbp_pro_file, (array) get_option('active_plugins', []), true)
            || (is_multisite() && isset(get_site_option('active_sitewide_plugins', [])[$vpbp_pro_file]))));

if ($vpbp_pro_active) {
    // Network active here but Pro only on this site: stay idle, or every other site would lose its players.
    $vpbp_network = is_multisite() ? get_site_option('active_sitewide_plugins', []) : [];
    if ( isset( $vpbp_network[ plugin_basename( __FILE__ ) ] ) && ! isset( $vpbp_network[ $vpbp_pro_file ] ) ) {
        return;
    }

    // Switched on a moment ago: remember it, so the page after WordPress's redirect can say so.
    add_action( 'activated_plugin', static function ( $plugin ) {
        if ( plugin_basename( __FILE__ ) === $plugin ) {
            set_transient( 'vpbp_just_activated', 1, MINUTE_IN_SECONDS );
        }
    } );

    $vpbp_just_activated = false;
    add_action( 'admin_init', static function () use ( &$vpbp_just_activated ) {
        // Only then would WordPress say "Plugin activated." for a plugin that switches itself off.
        if ( get_transient( 'vpbp_just_activated' ) ) {
            delete_transient( 'vpbp_just_activated' );
            $vpbp_just_activated = true;
            unset( $_GET['activate'] );
        }
        deactivate_plugins( plugin_basename( __FILE__ ), true );
    } );

    // Says why the plugin is not active. Shown once, on the request that switches it off.
    add_action( 'admin_notices', static function () use ( &$vpbp_just_activated ) {
        if ( ! current_user_can( 'activate_plugins' ) ) {
            return;
        }
        $message = $vpbp_just_activated
            ? __( 'Video Player Block was not activated because its Pro version is active and already includes all of its features.', 'video-player-block' )
            : __( 'Video Player Block was turned off because its Pro version is active and already includes all of its features.', 'video-player-block' );
        echo '<div class="notice notice-warning is-dismissible"><p>' . esc_html( $message ) . '</p></div>';
    } );
} else {

// A second copy in another folder is already running: this one does nothing.
if ( defined( 'VPBP_PLUGIN_VERSION' ) ) {
    return;
}

// The released Pro plugin returns early when vpb_fs() exists. Without it, activating Pro loads it
// on top of this plugin and stops with a fatal error. The next admin page turns this plugin off.
if ( ! function_exists( 'vpb_fs' ) ) {
    function vpb_fs() {
        return new class() {
            public function set_basename() {}
        };
    }
}

// Constants
define('VPBP_PLUGIN_VERSION', '2.3.3');
define('VPBP_DIR_URL', plugin_dir_url(__FILE__));
define('VPBP_PUBLIC_DIR', VPBP_DIR_URL . 'public/');
define('VPBP_DIR_PATH', plugin_dir_path(__FILE__));

require_once VPBP_DIR_PATH . '/includes/rootPlugin/plugin.php';
require_once VPBP_DIR_PATH . '/includes/Onboarding.php';

// Ready-made sections for the inserter.
require_once VPBP_DIR_PATH . '/includes/patterns.php';

// One polite, dismissible review request (admins only, after a week).
require_once VPBP_DIR_PATH . '/includes/review-notice.php';

// Plugins screen: Dashboard, Upgrade, Docs, Support and Rate links on the plugin row.
require_once VPBP_DIR_PATH . '/includes/plugin-links.php';

// One-time removal of what older versions left in the database.
require_once VPBP_DIR_PATH . '/includes/old-leftovers.php';

// Main plugin class
require_once VPBP_DIR_PATH . 'includes/class-vpbp-free-plugin.php';
new VPBP_Free_Loader( __FILE__ );

// Add custom block category
add_filter('block_categories_all', function ($categories, $post) {
    $categories[] = [
        'slug'  => 'vpbpblocks',
        'title' => __('Video Player Block', 'video-player-block'),
        'icon' => 'vpbp-categories-icon dashicons dashicons-media-video',
    ];
    return $categories;
}, 10, 2);

}
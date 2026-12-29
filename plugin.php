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
class VPBP_Free_Plugin {
    public function __construct() {
        add_action('init', [$this, 'registerAssets']);
        add_action('enqueue_block_assets', [$this, 'enqueueBlockAssets']);
        add_action('enqueue_block_editor_assets', [$this, 'vpbpEnqueueBlockEditorAssets']);

        // Redirect to the Help & Demos page on first activation.
        register_activation_hook( __FILE__, [$this, 'onActivation'] );
        add_action( 'admin_init', [$this, 'maybeRedirectAfterActivation'] );
    }

    /**
     * Set a flag so we know a redirect is needed on the next admin page load.
     */
    public function onActivation( $network_wide = false ) {
        // Only the first single-site activation redirects, and not one from WP-CLI or the REST API.
        if ( $network_wide || ( defined( 'WP_CLI' ) && WP_CLI ) || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || get_option( 'vpbp_redirected_once' ) ) {
            return;
        }
        update_option( 'vpbp_activation_redirect', true );
    }

    /**
     * Redirect to the Help & Demos dashboard page once after activation.
     */
    public function maybeRedirectAfterActivation() {
        if ( ! get_option( 'vpbp_activation_redirect', false ) ) {
            return;
        }

        // Wait for a real admin page load, so a background request cannot use up the redirect.
        if ( wp_doing_ajax() || ! current_user_can( 'manage_options' ) || is_network_admin() ) {
            return;
        }

        delete_option( 'vpbp_activation_redirect' );
        update_option( 'vpbp_redirected_once', true );

        // Don't redirect on bulk activate.
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended
        $activate_multi = isset( $_GET['activate-multi'] ) ? sanitize_text_field( wp_unslash( $_GET['activate-multi'] ) ) : '';
        if ( ! empty( $activate_multi ) ) {
            return;
        }

        wp_safe_redirect( admin_url( 'edit.php?post_type=video-player-block&page=vpbp-help-demo' ) );
        exit;
    }

    // On the front end Plyr loads only with a player: the block lists it
    // in its block.json style and viewScript.
    public function registerAssets() {
        wp_register_script('vpbp-plyr', VPBP_PUBLIC_DIR . 'js/plyr.js', [], '3.8.5-vpbp1', true);
        wp_register_style('vpbp-plyr', VPBP_PUBLIC_DIR . 'css/plyr.css', [], '3.8.5-vpbp1');
    }

    // Editor: enqueue_block_assets so Plyr reaches the iframed canvas.
    public function enqueueBlockAssets() {
        if (!is_admin()) {
            return;
        }
        wp_enqueue_script('vpbp-plyr');
        wp_enqueue_style('vpbp-plyr');
    }

    /**
     * Parent frame only (admin chrome around the iframe).
     * Plyr here is NOT accessible to iframeWindow.Plyr, but is
     * needed for: parent-frame fallback, sprite copy source,
     * and editor sidebar previews.
     */
    public function vpbpEnqueueBlockEditorAssets() {
        wp_enqueue_script('vpbp-plyr');
        wp_enqueue_style('vpbp-plyr');

        wp_add_inline_style(
            'wp-block-editor',
            '
            .dashicons-vpbp-categories-icon,
            .dashicons.dashicons-media-video.vpbp-categories-icon {
                color: #136EF5 !important;
            }
            '
        );

        // The block registers its editor script from block.json under this generated handle.
        $handle = generate_block_asset_handle( 'vpb/video', 'editorScript', 0 );
        wp_set_script_translations( $handle, 'video-player-block', VPBP_DIR_PATH . 'languages' );

        // The dashboard needs manage_options; other roles keep the public pricing page.
        if ( current_user_can( 'manage_options' ) ) {
            wp_add_inline_script( $handle, sprintf(
                'const vpbpPricingUrl = %s;',
                wp_json_encode( admin_url( 'edit.php?post_type=video-player-block&page=vpbp-help-demo#/pricing' ) )
            ), 'before' );
        }

    }
}
new VPBP_Free_Plugin();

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
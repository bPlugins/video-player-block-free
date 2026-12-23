<?php
namespace VPBP;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Enqueue {
    function __construct() {
        add_action( 'admin_enqueue_scripts', [$this, 'adminEnqueueScripts']);
    }
    private function asset($name) {
        $file = VPBP_DIR_PATH . 'build/admin/' . $name . '.asset.php';
        $asset = file_exists($file) ? include $file : [];
        return [
            'dependencies' => $asset['dependencies'] ?? [],
            'version'      => $asset['version'] ?? VPBP_PLUGIN_VERSION,
        ];
    }
    function adminEnqueueScripts($screen) {
        global $typenow;
        // For post type screens (post.js reads wp.i18n as a global, so the build does not list it)
        if ('video-player-block' === $typenow && false === strpos($screen, 'vpbp-help-demo')) {
            $asset = $this->asset('post');
            wp_enqueue_script('vpbp-admin-post-js', VPBP_DIR_URL . 'build/admin/post.js', array_merge($asset['dependencies'], ['wp-i18n']), $asset['version'], true);
            wp_set_script_translations( 'vpbp-admin-post-js', 'video-player-block', VPBP_DIR_PATH . 'languages' );
            wp_enqueue_style('vpbp-admin-post-css', VPBP_DIR_URL . 'build/admin/post.css', [], $asset['version']);
        }
        // For the dashboard page
        if (false !== strpos($screen, "video-player-block_page_vpbp-help-demo")) {
            $asset = $this->asset('dashboard');
            wp_enqueue_script('vpbp-admin-dashboard-js', VPBP_DIR_URL . 'build/admin/dashboard.js', array_merge($asset['dependencies'], ['wp-util', 'wp-core-data']), $asset['version'], true);
            wp_register_style('vpbp-admin-fonts', VPBP_DIR_URL . 'public/admin-fonts.css', [], VPBP_PLUGIN_VERSION);
            wp_enqueue_style('vpbp-admin-dashboard-css', VPBP_DIR_URL . 'build/admin/dashboard.css', ['vpbp-admin-fonts'], $asset['version']);
            wp_set_script_translations( 'vpbp-admin-dashboard-js', 'video-player-block', VPBP_DIR_PATH . 'languages' );
        }
    }
}
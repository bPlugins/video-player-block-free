<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

// In its own file: PHP declares a class in plugin.php before the check for a second copy there can stop it.
// Not VPBP_Free_Plugin: 2.3.2 and older declare that name in plugin.php, so a copy of them next to this one stopped the site.
class VPBP_Free_Loader {
    /** @param string $file The main plugin file. */
    public function __construct( $file ) {
        add_action('init', [$this, 'registerAssets']);
        add_action('enqueue_block_assets', [$this, 'enqueueBlockAssets']);
        add_action('enqueue_block_editor_assets', [$this, 'vpbpEnqueueBlockEditorAssets']);

        // Redirect to the Help & Demos page on first activation.
        register_activation_hook( $file, [$this, 'onActivation'] );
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
        wp_register_script('vpbp-plyr', VPBP_PUBLIC_DIR . 'js/plyr.js', [], '3.8.5-vpbp3', true);
        wp_register_style('vpbp-plyr', VPBP_PUBLIC_DIR . 'css/plyr.css', [], '3.8.5-vpbp2');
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
     * Plyr here is NOT accessible to iframeWindow.vpbpPlyr, but is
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
                // Not const: version 2.3.2 next to this copy declares that name too.
                'window.vpbpPricingUrl = %s;',
                wp_json_encode( admin_url( 'edit.php?post_type=video-player-block&page=vpbp-help-demo#/pricing' ) )
            ), 'before' );
        }

    }
}

<?php
namespace VPBP;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Green "Upgrade" link in the plugin's admin submenu. It opens the Pricing tab of the
 * plugin's Help & Demos dashboard, so there is only one pricing page to keep up to date.
 */
class Pricing {
    const PARENT_SLUG = 'edit.php?post_type=video-player-block';
    const PRICING_URL = 'edit.php?post_type=video-player-block&page=vpbp-help-demo#/pricing';

    function __construct() {
        add_action( 'admin_menu', [ $this, 'addMenu' ], 20 );
    }

    function addMenu() {
        // No callback: WordPress then uses the slug itself as the link.
        // Inline color, so no menu CSS is printed on other admin pages.
        add_submenu_page(
            self::PARENT_SLUG,
            __( 'Upgrade', 'video-player-block' ),
            '<span style="color:greenyellow;">' . esc_html__( 'Upgrade', 'video-player-block' ) . '&nbsp;&nbsp;&#x27A4;</span>',
            'manage_options',
            self::PRICING_URL
        );
    }
}

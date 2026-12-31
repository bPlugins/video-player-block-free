<?php
/**
 * @var array    $attributes Block attributes.
 * @var string   $content    Block content.
 * @var WP_Block $block      Block instance.
 */

if (!defined('ABSPATH')) {
    exit;
}

// Only web URLs reach the player. The stored attributes stay as they are.
$vpbp_attrs = $attributes;
// WordPress saves & as &amp; for users without unfiltered_html, and the player needs the plain link.
$vpbp_plain = static function ( $value ) {
    return is_string( $value ) ? str_replace( '&amp;', '&', $value ) : $value;
};
foreach ( array( 'source', 'poster' ) as $vpbp_key ) {
    if ( isset( $vpbp_attrs[ $vpbp_key ] ) ) {
        $vpbp_attrs[ $vpbp_key ] = $vpbp_plain( $vpbp_attrs[ $vpbp_key ] );
    }
    // A value without a colon has no scheme to block, and esc_url_raw() would put http:// before a relative path.
    if ( isset( $vpbp_attrs[ $vpbp_key ] ) && is_string( $vpbp_attrs[ $vpbp_key ] ) && false !== strpos( $vpbp_attrs[ $vpbp_key ], ':' ) ) {
        $vpbp_attrs[ $vpbp_key ] = esc_url_raw(
            $vpbp_attrs[ $vpbp_key ],
            'poster' === $vpbp_key ? array( 'http', 'https', 'data' ) : array( 'http', 'https' )
        );
    }
}
if ( isset( $vpbp_attrs['captions'] ) && is_array( $vpbp_attrs['captions'] ) ) {
    foreach ( $vpbp_attrs['captions'] as $vpbp_i => $vpbp_track ) {
        if ( is_array( $vpbp_track ) ) {
            $vpbp_track                        = array_map( $vpbp_plain, $vpbp_track );
            $vpbp_attrs['captions'][ $vpbp_i ] = $vpbp_track;
        }
        if ( is_array( $vpbp_track ) && isset( $vpbp_track['src'] ) && is_string( $vpbp_track['src'] ) ) {
            if ( false !== strpos( $vpbp_track['src'], ':' ) ) {
                $vpbp_attrs['captions'][ $vpbp_i ]['src'] = esc_url_raw( $vpbp_track['src'], array( 'http', 'https' ) );
            }
        }
    }
} else {
    $vpbp_attrs['captions'] = array();
}

// Old posts still carry this flag; the player does not use it.
unset( $vpbp_attrs['isSetup'] );

// No video yet: render nothing. An empty <video src=""> resolves to the page
// URL, so the browser downloaded the page again and showed a broken player.
if ( '' === trim( (string) ( $vpbp_attrs['source'] ?? '' ) ) ) {
    return;
}
$vpbp_id    = wp_unique_id( 'vpbpVideoPlayer-' );

// One sprite per page. A static here is reset on every render because this file is included each time.
if ( empty( $GLOBALS['vpbp_plyr_sprite_rendered'] ) ) {
    $GLOBALS['vpbp_plyr_sprite_rendered'] = true;
    $vpbp_sprite_file = VPBP_DIR_PATH . 'public/images/plyr.svg';
    if ( file_exists( $vpbp_sprite_file ) ) {
        // The file starts with an XML header and a DOCTYPE, which do not belong inside a page.
        $vpbp_sprite = preg_replace( '/^.*?(?=<svg)/s', '', (string) file_get_contents( $vpbp_sprite_file ), 1 );
        // wp_kses matches attribute names in lower case and prints them as written.
        $vpbp_allowed = array(
            'svg'    => array( 'xmlns' => true, 'xmlns:xlink' => true ),
            'defs'   => array(),
            'symbol' => array( 'id' => true, 'viewbox' => true ),
            'path'   => array( 'd' => true, 'fill-rule' => true, 'fill-opacity' => true ),
        );
        echo '<div id="sprite-plyr" hidden style="display:none">' . wp_kses( $vpbp_sprite, $vpbp_allowed ) . '</div>';
    }
}
?>
<div
    <?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes(); ?>
    id='<?php echo esc_attr( $vpbp_id ); ?>'
    <?php // Brackets as codes: WordPress runs shortcodes inside attributes too, and one in a caption label emptied the player. ?>
    <?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped with esc_attr(), only the brackets are changed after it ?>
    data-attributes='<?php echo str_replace( array( '[', ']' ), array( '&#091;', '&#093;' ), esc_attr( wp_json_encode( $vpbp_attrs, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) ) ); ?>'
><noscript><a href="<?php // esc_url() would turn the relative file video.mp4 into http://video.mp4. ?><?php echo preg_match( '#^\w[\w./% -]*$#D', $vpbp_attrs['source'] ) ? esc_attr( $vpbp_attrs['source'] ) : esc_url( $vpbp_attrs['source'] ); ?>"><?php esc_html_e( 'Watch the video', 'video-player-block' ); ?></a></noscript></div>
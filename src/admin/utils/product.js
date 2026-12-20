// Plans shown on the Pricing and Feature Comparison tabs. The build hands this to those pages
// instead of asking api.bplugins.com (see scripts/local-product-loader.js).
import { __ } from "@wordpress/i18n";

export default () => ({
  id: "20181",
  plans: [
    {
      id: "33470",
      name: "free",
      title: "Free",
      features: [
        {
          title: __("Default responsive HTML5 video player block.", "video-player-block")
        },
        {
          title: __("Smooth Gutenberg editor block integration.", "video-player-block")
        },
        {
          title: __("Fully responsive video player layout design.", "video-player-block")
        },
        {
          title: __("Show or hide basic video player controls.", "video-player-block")
        },
        {
          title: __("Autoplay and Start Muted switches.", "video-player-block")
        },
        {
          title: __("Lightweight player with fast page loading.", "video-player-block")
        },
        {
          title: __("Embed unlimited video players on your site.", "video-player-block")
        },
        {
          title: __("Fully cross-browser and iOS device friendly.", "video-player-block")
        },
        {
          title: __("Supports standard MP4, WebM, and Ogg files.", "video-player-block")
        },
        {
          title: __("Add multiple VTT subtitle tracks per player.", "video-player-block")
        },
        {
          title: __("Granular speed control from 0.5x to 2.0x.", "video-player-block")
        },
        {
          title: __("Advanced Rewind and Fast-Forward buttons.", "video-player-block")
        },
        {
          title: __("Granular control button show/hide options.", "video-player-block")
        },
        {
          title: __("Create players using flexible shortcodes.", "video-player-block")
        },
        {
          title: __("Option to easily disable media downloads.", "video-player-block")
        }
      ]
    },
    {
      id: "33471",
      name: "pro",
      title: "Pro",
      pricing: [
        {
          licenses: 1,
          lifetime: 29
        },
        {
          licenses: 3,
          lifetime: 69
        },
        {
          licenses: null,
          lifetime: 199
        }
      ],
      features: [
        {
          title: __("Default responsive HTML5 video player block.", "video-player-block")
        },
        {
          title: __("Smooth Gutenberg editor block integration.", "video-player-block")
        },
        {
          title: __("Fully responsive video player layout design.", "video-player-block")
        },
        {
          title: __("Show or hide basic video player controls.", "video-player-block")
        },
        {
          title: __("Autoplay and Start Muted switches.", "video-player-block")
        },
        {
          title: __("Desktop and mobile autoplay/mute options.", "video-player-block")
        },
        {
          title: __("Lightweight player with fast page loading.", "video-player-block")
        },
        {
          title: __("Embed unlimited video players on your site.", "video-player-block")
        },
        {
          title: __("Fully cross-browser and iOS device friendly.", "video-player-block")
        },
        {
          title: __("Supports standard MP4, WebM, and Ogg files.", "video-player-block")
        },
        {
          title: __("Three premium player engines for modern web.", "video-player-block")
        },
        {
          title: __("Professional HLS .m3u8 streaming support.", "video-player-block")
        },
        {
          title: __("Glassmorphism, shadow and border controls on the React engine.", "video-player-block")
        },
        {
          title: __("Add multiple VTT subtitle tracks per player.", "video-player-block")
        },
        {
          title: __("Granular speed control from 0.5x to 2.0x.", "video-player-block")
        },
        {
          title: __("Advanced Rewind and Fast-Forward buttons.", "video-player-block")
        },
        {
          title: __("Granular control button show/hide options.", "video-player-block")
        },
        {
          title: __("Create players using flexible shortcodes.", "video-player-block")
        },
        {
          title: __("Preload media to optimize site speed.", "video-player-block")
        },
        {
          title: __("Option to easily disable media downloads.", "video-player-block")
        },
        {
          title: __("Autoplay toggle with desktop/mobile settings.", "video-player-block")
        }
      ]
    }
  ]
});

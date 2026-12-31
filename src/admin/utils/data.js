import { __ } from "@wordpress/i18n";
import { safeHTML } from "@wordpress/dom";
import {
  videoPlayerIcon,
  reactVideoPlayerIcon,
  videojsPlayerIcon,
  vidstackPlayerIcon,
  videoGalleryIcon,
  videoLightboxIcon,
  videoComparisonIcon,
  videoTestimonialIcon,
  videoPlaylistIcon,
  videoReelsIcon,
  videoTranscriptIcon
} from "./blockIcons";
import { videoPlayerBanner } from "../assets/banner";
import { videoPlayerLogo } from "../assets/logo";

const slug = "video-player-block";
const allDemosUrl = "https://bblockswp.com/demo/video-player-block-all-demos/";

export const dashboardInfo = (info) => {
  const {
    version,
    adminUrl,
    uninstallNonce,
    deleteDataOnUninstall,
  } = info;

  return {
    name: "Video Player Block",
    displayName: "Video Player Block - Embed and Play Videos in Custom Player",
    description:
      __("Enhance your WordPress site with professional video player blocks. Embed YouTube, Vimeo, or self-hosted videos with extensive customization. The Pro version adds 3 advanced engines (React, Video.js, and Vidstack), 7 Pro blocks (Gallery, Playlist, Lightbox, Reels, Comparison, Testimonial Card, and Transcript), plus HLS/DASH streaming and Mux integration.", "video-player-block"),
    slug,
    version,
    uninstallNonce,
    deleteDataOnUninstall,
    adminUrl,
    media: {
      logo: videoPlayerLogo,
      thumbnail: videoPlayerBanner,
      //   thumbnail: `https://bplugins.com/wp-content/themes/b-technologies/assets/images/products/${slug}.png`,
      // proThumbnail: `https://bplugins.com/wp-content/uploads/2026/01/3d-image-gallery.png`,
      //   video: "https://www.youtube.com/watch?v=milYZrqLJsE",
      //   isYoutube: true,
    },
    pages: {
      org: `https://wordpress.org/plugins/${slug}/`,
      landing: allDemosUrl, // the "View Demos" button
      docs: `https://bplugins.com/docs/${slug}/`,
      pricing: `https://bplugins.com/products/${slug}/pricing`,
    },
    freemius: {
      product_id: 20181,
      plan_id: 33471,
      public_key: "pk_24433ae07b8acef1ebd1c99de9fa5",
    },
    startButton: {
      label: __("Start Now", "video-player-block"),
      url: `${adminUrl}post-new.php?post_type=video-player-block`,
      // url: `wp-admin/post-new.php?post_type=page&title=Video Gallery Block&content=<!-- wp:vgb/video-gallery /-->&nonce=${nonce}`,
    },
  };
};

// Step texts and changelog lines are printed as HTML, translations included
const withSafeHtml = ({ gettingStarted, changelogs, ...info }) => ({
  ...info,
  gettingStarted: {
    ...gettingStarted,
    tabs: gettingStarted.tabs.map((tab) => ({
      ...tab,
      steps: tab.steps.map((step) => ({ ...step, body: safeHTML(step.body) })),
    })),
  },
  changelogs: changelogs.map((log) => ({ ...log, list: log.list.map((item) => safeHTML(item)) })),
});

export const welcomeInfo = (adminUrl = "") => withSafeHtml({
  // Hero card keyword chips
  keywords: ["YouTube", "Vimeo", __("Self-hosted", "video-player-block")],
  keywordsLabel: __("Supports", "video-player-block"),

  // Getting Started tabbed steps
  gettingStarted: {
    tabs: [
      {
        key: "gutenberg",
        label: __("Gutenberg", "video-player-block"),
        steps: [
          {
            num: 1,
            title: __("Add the Block", "video-player-block"),
            body: __("Open the block editor. Click <strong>+</strong> or type <strong>/Video Player</strong>.", "video-player-block"),
            link: { url: `${adminUrl}post-new.php`, label: __("Open Editor", "video-player-block") },
          },
          {
            num: 2,
            title: __("Set Your Source", "video-player-block"),
            body: __("Paste a <strong>YouTube</strong>, <strong>Vimeo</strong>, or self-hosted URL.", "video-player-block"),
          },
          {
            num: 3,
            title: __("Customize the Player", "video-player-block"),
            body: __("Configure controls, autoplay, poster, and playback options.", "video-player-block"),
          },
          {
            num: 4,
            title: __("Style & Publish", "video-player-block"),
            body: __("Adjust colors, border radius, and UI styling, then publish.", "video-player-block"),
          },
        ],
      },
      {
        key: "shortcode",
        label: __("Shortcode", "video-player-block"),
        steps: [
          {
            num: 1,
            title: __("Create a Player", "video-player-block"),
            body: __("Go to <strong>Video Player</strong> in your admin menu and click <strong>Add New</strong>.", "video-player-block"),
            link: { url: `${adminUrl}post-new.php?post_type=video-player-block`, label: __("Add New Player", "video-player-block") },
          },
          {
            num: 2,
            title: __("Customize & Publish", "video-player-block"),
            body: __("Add your video source, configure player settings, and <strong>Publish</strong> the post.", "video-player-block"),
          },
          {
            num: 3,
            title: __("Copy the Shortcode", "video-player-block"),
            body: __("Go to <strong>Video Player -> All Video Players</strong> to find and copy your player shortcode (e.g. <code>[vpbp_video_player id=\"123\"]</code>).", "video-player-block"),
            link: { url: `${adminUrl}edit.php?post_type=video-player-block`, label: __("All Video Players", "video-player-block") },
          },
          {
            num: 4,
            title: __("Paste & Display", "video-player-block"),
            body: __("Paste the copied shortcode into any post, page, widget, or page builder layout where you want the player to render.", "video-player-block"),
          },
        ],
      },
      {
        key: "elementor",
        label: __("Elementor", "video-player-block"),
        steps: [
          {
            num: 1,
            title: __("Create a Player", "video-player-block"),
            body: __("Go to <strong>Video Player -> Add New</strong> to configure and publish a video player, then copy its shortcode.", "video-player-block"),
            link: { url: `${adminUrl}post-new.php?post_type=video-player-block`, label: __("Add New Player", "video-player-block") },
          },
          {
            num: 2,
            title: __("Edit with Elementor", "video-player-block"),
            body: __("Open any post or page in the <strong>Elementor</strong> editor.", "video-player-block"),
          },
          {
            num: 3,
            title: __("Add Shortcode Widget", "video-player-block"),
            body: __("Search for the <strong>Shortcode</strong> widget in the Elementor elements panel and drag it into your layout.", "video-player-block"),
          },
          {
            num: 4,
            title: __("Paste Shortcode", "video-player-block"),
            body: __("Paste your player shortcode (e.g., <code>[vpbp_video_player id=\"123\"]</code>) into the widget input field and save your changes.", "video-player-block"),
          },
        ],
      },
      {
        key: "php",
        label: __("PHP", "video-player-block"),
        steps: [
          {
            num: 1,
            title: __("Get Player ID", "video-player-block"),
            body: __("Go to <strong>Video Player -> All Video Players</strong> and note the <strong>ID</strong> of the player you want to embed.", "video-player-block"),
            link: { url: `${adminUrl}edit.php?post_type=video-player-block`, label: __("All Video Players", "video-player-block") },
          },
          {
            num: 2,
            title: __("Copy PHP Function", "video-player-block"),
            body: __("Copy the WordPress <code>do_shortcode</code> function: <pre><code>&lt;?php echo do_shortcode('[vpbp_video_player id=\"YOUR_ID\"]'); ?&gt;</code></pre>", "video-player-block"),
          },
          {
            num: 3,
            title: __("Insert in Template", "video-player-block"),
            body: __("Open your theme or template files (e.g., <code>single.php</code>, <code>page.php</code>) in an editor.", "video-player-block"),
          },
          {
            num: 4,
            title: __("Replace ID & Save", "video-player-block"),
            body: __("Paste the code into your PHP file and replace <code>YOUR_ID</code> with the actual ID of your video player.", "video-player-block"),
          },
        ],
      },
    ],
  },

  // Changelogs — each list item starts with <strong>Type:</strong> for badges
  changelogs: [
    {
      version: "2.3.3",
      type: "update",
      list: [
        __("<strong>Security:</strong> Vimeo caption text and track names are shown as plain text, so they can no longer run a script.", "video-player-block"),
        __("<strong>Security:</strong> Vimeo caption text stays plain text also when another plugin loads its own copy of the Plyr player.", "video-player-block"),
        __("<strong>Security:</strong> A translation can no longer run a script through the buttons of the new player tour.", "video-player-block"),
        __("<strong>Security:</strong> Text in a post can no longer borrow the player's full-page style.", "video-player-block"),
        __("<strong>Fix:</strong> Fullscreen covers the whole screen in most themes on iPhone and other browsers without the Fullscreen API.", "video-player-block"),
        __("<strong>Fix:</strong> Video links with something after the file name (video.mp4?ver=1) and MOV and M4V files play when the browser supports them.", "video-player-block"),
        __("<strong>Fix:</strong> The player keeps working when the Pro plugin's folder was removed by hand.", "video-player-block"),
        __("<strong>Fix:</strong> Unlisted Vimeo videos play in the editor too.", "video-player-block"),
        __("<strong>Fix:</strong> On a multisite network, \"Delete data on uninstall\" cleans every site that has it switched on.", "video-player-block"),
        __("<strong>Fix:</strong> The first step of the new player tour points at the editor.", "video-player-block"),
        __("<strong>Fix:</strong> MP4 videos play inside the page on iPhone instead of opening full screen.", "video-player-block"),
        __("<strong>Fix:</strong> Players start on sites where a speed plugin delays or defers scripts.", "video-player-block"),
        __("<strong>Fix:</strong> An empty caption row, an SRT file or a caption file from your own site no longer stops a video from another host.", "video-player-block"),
        __("<strong>Fix:</strong> Lazy Load also waits when the YouTube or Vimeo player is used with Autoplay.", "video-player-block"),
        __("<strong>Fix:</strong> The volume bar shows when Mute is off, and it opens for keyboard users.", "video-player-block"),
        __("<strong>Fix:</strong> Rewind and Fast Forward stay visible in small players.", "video-player-block"),
        __("<strong>Fix:</strong> The editor shows SRT captions, your poster on the YouTube and Vimeo player, and Poster Fit, Poster Position and Video Fit changes at once.", "video-player-block"),
        __("<strong>Fix:</strong> Poster links with an apostrophe work, and a link without a video no longer causes an error.", "video-player-block"),
        __("<strong>Fix:</strong> Accent Color takes every theme colour, also color-mix(), oklch(), light-dark() and color(display-p3). A player whose chosen colour did not show until now changes from blue to that colour.", "video-player-block"),
        __("<strong>Fix:</strong> A caption track set as default, and Vimeo captions, now start in every language, not only in the language of the visitor's browser.", "video-player-block"),
        __("<strong>Fix:</strong> A shortcode in a caption label no longer empties the player.", "video-player-block"),
        __("<strong>Fix:</strong> A second copy of the plugin, next to version 2.3.2 or on a multisite network, no longer stops a site with an error.", "video-player-block"),
        __("<strong>Fix:</strong> Deleting several plugins in one step no longer causes an error or leaves players behind when \"Delete data on uninstall\" is on.", "video-player-block"),
        __("<strong>Fix:</strong> The player no longer covers a sticky header while the page scrolls.", "video-player-block"),
        __("<strong>Fix:</strong> Captions switched off with the C key stay off.", "video-player-block"),
        __("<strong>Fix:</strong> Video links that start with // play, and a Vimeo live event link no longer shows a different video.", "video-player-block"),
        __("<strong>Tweak:</strong> Video Player posts are no longer offered in Appearance > Menus, since they have no page of their own.", "video-player-block"),
        __("<strong>Tweak:</strong> The button names of the player can be translated.", "video-player-block"),
        __("<strong>Tweak:</strong> Saved players are listed through the REST API only for users who can edit posts.", "video-player-block"),
        __("<strong>Tweak:</strong> The plugin's styles no longer affect the settings of other blocks.", "video-player-block"),
        __("<strong>Tweak:</strong> Removed more unused editor and dashboard styles and code.", "video-player-block"),
        __("<strong>Tweak:</strong> The YouTube captions setting says when visitors cannot switch the captions off.", "video-player-block"),
        __("<strong>Tweak:</strong> The Enter key adds the video link in a new block.", "video-player-block"),
        __("<strong>Tweak:</strong> Visitors without JavaScript get a link to the video.", "video-player-block"),
        __("<strong>Tweak:</strong> Clearer help for the default caption track, for captions in the YouTube and Vimeo player, and for SRT files from another site.", "video-player-block"),
        __("<strong>Tweak:</strong> The plan names on the Feature Comparison page can be translated.", "video-player-block"),
      ],
    },
    {
      version: "2.3.2 - 27 Dec 26",
      type: "update",
      list: [
        __("<strong>Security:</strong> Text typed into block markup can no longer add its own CSS to the page.", "video-player-block"),
        __("<strong>Security:</strong> A color saved in a block's Accent Color can no longer run a script in the editor.", "video-player-block"),
        __("<strong>Security:</strong> Video, poster and caption links are checked before they are shown, and the shortcode only shows Video Player posts.", "video-player-block"),
        __("<strong>Security:</strong> A caption name can no longer run a script.", "video-player-block"),
        __("<strong>Update:</strong> Removed the bundled Freemius SDK, so there is no opt-in screen.", "video-player-block"),
        __("<strong>Update:</strong> Removed the offers page.", "video-player-block"),
        __("<strong>Update:</strong> Plyr 3.8.5 is bundled and loads only on pages that have a video player.", "video-player-block"),
        __("<strong>Tweak:</strong> The admin dashboard makes no remote calls and installs no plugins.", "video-player-block"),
        __("<strong>Tweak:</strong> Added prefixed shortcode tags. The old ones keep working.", "video-player-block"),
        __("<strong>Tweak:</strong> The plugin says why it turns itself off next to the Pro plugin, and uninstall keeps your data while Pro is installed.", "video-player-block"),
        __("<strong>Fix:</strong> The Help & Demos page opens only after the first activation.", "video-player-block"),
        __("<strong>Tweak:</strong> Caption tracks can be reordered with the keyboard, and the dashboard menu stays visible on laptop screens.", "video-player-block"),
        __("<strong>Fix:</strong> A Vimeo video with no poster no longer sends a broken image request in the editor.", "video-player-block"),
        __("<strong>Fix:</strong> An empty caption entry no longer breaks the player.", "video-player-block"),
        __("<strong>Fix:</strong> Video Fit 'Fill' no longer zooms in too far on Vimeo videos.", "video-player-block"),
        __("<strong>Tweak:</strong> Entries that older versions left in the database are removed after the update.", "video-player-block"),
        __("<strong>Tweak:</strong> Removed unused editor and dashboard styles.", "video-player-block"),
        __("<strong>Tweak:</strong> The refund texts on the Pricing and Feature Comparison pages match our refund policy.", "video-player-block"),
      ],
    },
    {
      version: "2.3.1 - 2 Dec 26",
      type: "update",
      list: [
        __("<strong>Tweak:</strong> Added an offers page to the plugin menu.", "video-player-block"),
      ],
    },
    {
      version: "2.3.0 - 24 Nov 26",
      type: "new",
      list: [
        __("<strong>New:</strong> Video Fit (Fit / Fill), Poster Fit (Cover / Contain) and Poster Position (Top / Center / Bottom) as picture buttons.", "video-player-block"),
        __("<strong>New:</strong> Caption tracks are a draggable list with copy and delete; adding the first caption file turns the CC button on.", "video-player-block"),
        __("<strong>New:</strong> Live YouTube and Vimeo player in the editor: one click plays or pauses and selects the block; Vimeo quality menu; Lazy Load really defers the video.", "video-player-block"),
        __("<strong>Improve:</strong> A cleaner sidebar organised by importance, one-click Aspect Ratio and size units, new dashboard icons and accent color.", "video-player-block"),
        __("<strong>Improve:</strong> Phone players show the Picture-in-Picture, Download and Restart buttons when you turn them on.", "video-player-block"),
        __("<strong>Fix:</strong> An empty player renders nothing; smaller editor bundle.", "video-player-block"),
        __("<strong>Fix:</strong> The editor and the page now show the same YouTube thumbnail.", "video-player-block"),
        __("<strong>Fix:</strong> YouTube captions stay off in the editor when the setting is off, also on a slow site.", "video-player-block"),
        __("<strong>Security:</strong> Block settings can no longer break out of the block's CSS; the [video_player id=…] shortcode only shows Video Player posts; the admin dashboard library is updated.", "video-player-block"),
        __("<strong>Tweak:</strong> The first-time tour only appears where it fits.", "video-player-block"),
        __("<strong>New:</strong> Dashboard, Docs, Support and Rate links on the Plugins screen.", "video-player-block"),
        __("<strong>Fix:</strong> Activating Pro now always turns Free off, whichever folder Free is installed in.", "video-player-block"),
      ],
    },
    {
      version: "2.2.1 - 16 Nov 26",
      type: "update",
      list: [
        __("<strong>Security:</strong> Hardened block CSS output and video embed ID handling.", "video-player-block"),
        __("<strong>New:</strong> Added polite, dismissible WordPress.org review request notice.", "video-player-block"),
        __("<strong>Fix:</strong> Fixed unwanted bullet dots appearing on list items in dashboard settings danger zone.", "video-player-block"),
        __("<strong>Tweak:</strong> Improved data cleanup handling on plugin uninstall.", "video-player-block"),
      ],
    },
    {
      version: "2.2.0 - 13 Oct 26",
      type: "new",
      list: [
        __("<strong>New:</strong> Five ready-made sections under Video Players in the inserter. Each one comes finished with heading, copy, aspect ratio, corner radius, accent colour and the right controls.", "video-player-block"),
        __("<strong>Fix:</strong> Every bundled section showed a black player. The poster images now load correctly.", "video-player-block"),
        __("<strong>Fix:</strong> The block now has a working preview in the inserter, and it shows the poster instead of a black player.", "video-player-block"),
        __("<strong>Fix:</strong> Two column sections now use the width of the section around them instead of about half of it.", "video-player-block"),
      ]
    },
    {
      version: "2.1.1 - 08 Jul 26",
      type: "new",
      list: [
        __("<strong>New:</strong> Added <strong>Caption</strong> feature.", "video-player-block"),
        __("<strong>New:</strong> Added custom aspect ratios.", "video-player-block"),
        __("<strong>New:</strong> Added Lazy load controls.", "video-player-block"),
        __("<strong>New:</strong> Responsive design improved.", "video-player-block"),
        __("<strong>New:</strong> UX Improved.", "video-player-block"),
        __("<strong>Fix:</strong> Fixed some bugs.", "video-player-block"),
      ]
    },
    {
      version: "2.0.0 - 10 Jun 26",
      type: "new",
      list: [
        __("<strong>New:</strong> Added HLS (.m3u8) and DASH (.mpd) streaming support (Pro).", "video-player-block"),
        __("<strong>New:</strong> Added Mux video integration (Pro).", "video-player-block"),
        __("<strong>New:</strong> Added lazy loading (free), and preloading and Google Cast / Chromecast support (Pro).", "video-player-block"),
        __("<strong>Improve:</strong> Improved player styling: glassmorphism, shadow and border controls on the React engine (Pro).", "video-player-block"),
        __("<strong>Improve:</strong> General performance improvements and bug fixes.", "video-player-block"),
      ],
    },
    {
      version: "1.0.6 - 20 Nov 24",
      type: "new",
      list: [
        __("<strong>New:</strong> Add 3 new advanced video player blocks (React, Video.js, Vidstack) (Pro).", "video-player-block"),
        __("<strong>Fix:</strong> Fixed build error.", "video-player-block"),
        __("<strong>Fix:</strong> Fixed multiple render issue.", "video-player-block"),
      ],
    },
    {
      version: "1.0.5 - 8 Jan 24",
      type: "update",
      list: [__("<strong>Fix:</strong> Fixed autoplay.", "video-player-block")],
    },
    {
      version: "1.0.4",
      type: "update",
      list: [__("<strong>Improve:</strong> Avoid loading assets where the block is not added.", "video-player-block")],
    },
    {
      version: "1.0.3",
      type: "update",
      list: [__("<strong>New:</strong> Added translate feature.", "video-player-block")],
    },
    {
      version: "1.0.2",
      type: "update",
      list: [
        __("<strong>Update:</strong> Reduced PHP code.", "video-player-block"),
        __("<strong>Improve:</strong> Performance improvement.", "video-player-block"),
      ],
    },
    {
      version: "1.0.1",
      type: "update",
      list: [__("<strong>Update:</strong> Reduced PHP code.", "video-player-block")],
    },
    {
      version: "1.0.0",
      type: "update",
      list: [__("<strong>New:</strong> Initial release.", "video-player-block")],
    },
  ],
  changelogsLimit: 6,
  changelogsReadMoreLabel: __("View More Changelogs", "video-player-block"),

});

export const demoInfo = {
  allInOneLabel: __("See All Demos", "video-player-block"),
  allInOneLink: allDemosUrl,
  demos: [
    {
      icon: videoPlayerIcon,
      title: __("Video Player Default", "video-player-block"),
      url: "https://bblockswp.com/demo/video-player-block-default/",
    },
    {
      icon: reactVideoPlayerIcon,
      title: __("React Video Player (Pro)", "video-player-block"),
      url: "https://bblockswp.com/demo/video-player-block-react-video-player/",
    },
    {
      icon: videojsPlayerIcon,
      title: __("Video.js Player (Pro)", "video-player-block"),
      url: "https://bblockswp.com/demo/video-player-block-videojs-player/",
    },
    {
      icon: vidstackPlayerIcon,
      title: __("VidStack Player (Pro)", "video-player-block"),
      url: "https://bblockswp.com/demo/video-player-block-vidstack-player/",
    },
    {
      icon: videoGalleryIcon,
      title: __("Video Gallery (Pro)", "video-player-block"),
      url: "https://bblockswp.com/demo/video-player-block-video-gallery/",
    },
    {
      icon: videoLightboxIcon,
      title: __("Video Lightbox (Pro)", "video-player-block"),
      url: "https://bblockswp.com/demo/video-player-block-video-lightbox/",
    },
    {
      icon: videoComparisonIcon,
      title: __("Video Comparison (Pro)", "video-player-block"),
      url: "https://bblockswp.com/demo/video-player-block-video-comparison/",
    },
    {
      icon: videoTestimonialIcon,
      title: __("Video Testimonial Card (Pro)", "video-player-block"),
      url: "https://bblockswp.com/demo/video-player-block-video-testimonial-card/",
    },
    {
      icon: videoPlaylistIcon,
      title: __("Video Playlist (Pro)", "video-player-block"),
      url: "https://bblockswp.com/demo/video-player-block-video-playlist/#video=0&t=10",
    },
    {
      icon: videoReelsIcon,
      title: __("Video Reels (Pro)", "video-player-block"),
      url: "https://bblockswp.com/demo/video-player-block-video-reels/#reel=0",
    },
    {
      icon: videoTranscriptIcon,
      title: __("Video Transcript (Pro)", "video-player-block"),
      url: "https://bblockswp.com/demo/video-player-block-video-transcript/",
    },
  ],
};

export const pricingInfo = {
  // Freemius puts this in the checkout iframe URL, so it has to stay a short
  // https link. A data URI makes the URL about 11 KB and Cloudflare answers 520.
  pluginId: 20181,
  planId: 33471,
  licenses: [1, 3, null],
  button: {
    label: __("Buy Now", "video-player-block"),
  },
  featured: {
    selected: 3, // choose from licenses item
    text: __("Recommended", "video-player-block"),
  },
  // The plans are lifetime only, so the default line about downgrading does not fit
  hero: {
    description: __("Same powerful features on every plan, just choose how many sites you need.", "video-player-block"),
  },
};

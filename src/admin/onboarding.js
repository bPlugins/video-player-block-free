/**
 * First-run onboarding tours (Driver.js coach marks), shown once per user:
 *
 * - "cpt-editor" context: the Video Player CPT editor (a single video
 *   block): how to fill it in and publish a reusable player.
 * - "cpt-list" context: the All Video Players list — the Add New button and
 *   the Shortcode column you copy and paste into a post or page.
 * - "dashboard" context: the plugin's Help & Demos admin page — spotlights
 *   the dashboard navigation sections.
 *
 * The PHP side (includes/Onboarding.php) only enqueues this bundle when the
 * current user hasn't dismissed the tour for that context yet, and sets
 * `window.vpbpOnboardingContext` on non-editor screens. Dismissal is stored
 * per user + per context via a tiny REST endpoint.
 */
import { __ } from "@wordpress/i18n";
import apiFetch from "@wordpress/api-fetch";
import domReady from "@wordpress/dom-ready";
import { sanitizeHTML } from "../../../bpl-tools/utils/common";
import { escapeHTML } from "@wordpress/escape-html";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import "./onboarding.scss";

const context = window.vpbpOnboardingContext || "cpt-editor";

// Persist per-user so the tour never comes back; fire-and-forget. Fires on
// finish AND on close/skip — seeing it once is seeing it.
const dismiss = () => {
  apiFetch({
    path: "/vpbp/v1/onboarding/dismiss",
    method: "POST",
    data: { context },
  }).catch(() => {});
};

// Resolve the first matching selector at highlight time (markup differs
// across WP versions). Returning nothing makes Driver.js render the step as
// a centered popover instead of crashing — a safe fallback.
const firstMatch = (selectors) => () => {
  for (const selector of selectors) {
    const el = document.querySelector(selector);
    if (el) return el;
  }
  return undefined;
};

const cptEditorSteps = [
  {
    popover: {
      title: __("A reusable video player", "video-player-block"),
      description: __(
        "This screen builds one saved player you can drop into any post or page with a shortcode. Here's how.",
        "video-player-block",
      ),
    },
  },
  {
    element: firstMatch([
      ".wp-block-vpb-video",
      ".block-editor-block-list__layout",
      ".editor-styles-wrapper",
      'iframe[name="editor-canvas"]',
    ]),
    popover: {
      title: __("1. Fill in the video", "video-player-block"),
      description: __(
        "The video block is already here, so you don't insert anything. Click it and add your video URL (YouTube, Vimeo or a direct file).",
        "video-player-block",
      ),
      side: "top",
    },
  },
  {
    element: firstMatch([
      '.editor-header__settings button[aria-label="Settings"]',
      '.edit-post-header__settings button[aria-label="Settings"]',
      ".interface-pinned-items",
    ]),
    popover: {
      title: __("2. Customize it", "video-player-block"),
      description: __(
        "Open Settings to style the player: controls, colors, aspect ratio and more.",
        "video-player-block",
      ),
      side: "bottom",
      align: "end",
    },
  },
  {
    element: firstMatch([
      ".editor-post-publish-button__button",
      ".editor-post-publish-panel__toggle",
      ".editor-post-publish-button",
    ]),
    popover: {
      title: __("3. Publish it", "video-player-block"),
      description: __(
        "Give it a title and Publish. Then go to \"All Video Players\". Each published player has a shortcode you can copy.",
        "video-player-block",
      ),
      side: "bottom",
      align: "end",
    },
  },
  {
    popover: {
      title: __("Next: grab the shortcode", "video-player-block"),
      description: __(
        "In All Video Players, copy this player's [vpbp_video_player id=…] shortcode and paste it into any post or page.",
        "video-player-block",
      ),
    },
  },
];

const cptListSteps = [
  {
    popover: {
      title: __("Your Video Players library", "video-player-block"),
      description: __(
        "Every reusable player you save lives here. Each one gets a shortcode you can reuse across your site.",
        "video-player-block",
      ),
    },
  },
  {
    element: firstMatch([".page-title-action"]),
    popover: {
      title: __("1. Add a new player", "video-player-block"),
      description: __(
        "Click Add New to build a player: fill in the video block, style it, and publish.",
        "video-player-block",
      ),
      side: "bottom",
      align: "start",
    },
  },
  {
    element: firstMatch([".vpbp-admin-shortcode", "#shortcode"]),
    popover: {
      title: __("2. Copy the shortcode", "video-player-block"),
      description: __(
        "Each player shows a shortcode in this column. Click it to copy [vpbp_video_player id=123] to your clipboard.",
        "video-player-block",
      ),
      side: "left",
    },
  },
  {
    popover: {
      title: __("3. Paste it anywhere", "video-player-block"),
      description: __(
        "Edit any post or page, add a Shortcode block (or paste into a paragraph), and drop the shortcode in. The player renders on the frontend. Reuse the same one in as many places as you like.",
        "video-player-block",
      ),
    },
  },
];

const dashboardSteps = [
  {
    popover: {
      title: __("Your Video Player Block dashboard", "video-player-block"),
      description: __(
        "Everything about the plugin lives on this page. Here is a quick tour of the sections.",
        "video-player-block",
      ),
    },
  },
  {
    element: firstMatch([".bPlDashboardNav"]),
    popover: {
      title: __("1. Navigate the dashboard", "video-player-block"),
      description: __(
        "Switch between sections here. Each opens below without leaving the page.",
        "video-player-block",
      ),
      side: "bottom",
      align: "start",
    },
  },
  {
    element: firstMatch(['.bPlDashboardNav a[href="#/pricing"]']),
    popover: {
      title: __("2. Pricing and comparison", "video-player-block"),
      description: __(
        "See what the free plugin includes and what Pro adds.",
        "video-player-block",
      ),
      side: "bottom",
    },
  },
  {
    element: firstMatch(['.bPlDashboardNav a[href="#/demos"]']),
    popover: {
      title: __("3. Explore the demos", "video-player-block"),
      description: __(
        "See live demos of the player and of the Pro blocks (galleries, playlists, reels).",
        "video-player-block",
      ),
      side: "bottom",
    },
  },
  {
    element: firstMatch(['.bPlDashboardNav a[href="#/settings"]']),
    popover: {
      title: __("4. Plugin settings", "video-player-block"),
      description: __(
        "Site-wide plugin options live here, like whether to remove all plugin data when uninstalling.",
        "video-player-block",
      ),
      side: "bottom",
      align: "end",
    },
  },
  {
    popover: {
      title: __("Ready to build", "video-player-block"),
      description:
        __(
          "Now open any page or post and insert your first video block.",
          "video-player-block",
        ) +
        ' <a href="https://bplugins.com/docs/video-player-block/" target="_blank" rel="noreferrer">' +
        __("Read the documentation", "video-player-block") +
        "</a>",
    },
  },
];

const stepsByContext = {
  dashboard: dashboardSteps,
  "cpt-editor": cptEditorSteps,
  "cpt-list": cptListSteps,
};

// Selector that must exist before the tour starts (the editor and the
// dashboard app mount asynchronously; admin list/menu markup is present
// immediately).
const readySelectorByContext = {
  dashboard: ".bPlDashboardNav a",
  "cpt-editor": '.editor-styles-wrapper, .block-editor-block-list__layout, iframe[name="editor-canvas"]',
  "cpt-list": ".wp-list-table, .page-title-action",
};
const readySelector = readySelectorByContext[context] || readySelectorByContext["cpt-editor"];

// driver.js prints titles, texts and button names as HTML, translations included
const withSafeHtml = (step) => ({
  ...step,
  popover: {
    ...step.popover,
    title: sanitizeHTML(step.popover.title),
    description: sanitizeHTML(step.popover.description),
  },
});

domReady(() => {
  // Give up waiting after ~10s and run anyway — unmatched steps degrade to
  // centered popovers.
  let tries = 0;
  const timer = setInterval(() => {
    tries += 1;
    if (!document.querySelector(readySelector) && tries < 40) return;
    clearInterval(timer);

    driver({
      showProgress: true,
      overlayOpacity: 0.65,
      stagePadding: 6,
      stageRadius: 6,
      popoverClass: "vpbp-tour",
      nextBtnText: escapeHTML(__("Next", "video-player-block")),
      prevBtnText: escapeHTML(__("Back", "video-player-block")),
      doneBtnText: escapeHTML(__("Get started", "video-player-block")),
      progressText: "{{current}} / {{total}}",
      onDestroyed: dismiss,
      steps: (stepsByContext[context] || cptEditorSteps).map(withSafeHtml),
    }).drive();
  }, 250);
});

const defaultConfig = require("@wordpress/scripts/config/webpack.config");
const ESLintPlugin = require("eslint-webpack-plugin");
const TerserPlugin = require("terser-webpack-plugin");
const path = require("path");

const plugins = defaultConfig.plugins.filter((p) => {
  if (
    Object.values(p).length === 2 &&
    Object.values(p)?.[1]["filename"] &&
    Object.values(p)?.[1]["filename"] === "[name]-rtl.css"
  ) {
    return false;
  }
  return true;
});

// bpl-tools' admin stylesheet @imports Roboto and Lato from Google Fonts. The
// plugin ships both fonts (public/admin-fonts.css), so the import is dropped.
const dropGoogleFontImports = {
  postcssPlugin: "drop-google-font-imports",
  AtRule: {
    import: (atRule) => {
      if (atRule.params.includes("fonts.googleapis.com")) {
        atRule.remove();
      }
    },
  },
};

// bpl-tools' editor stylesheet has generic rules that would restyle other plugins and the
// core editor: the .mt10 / .gap0 style spacing classes, a full-width block rule, a dashicon
// rule and a rule on the core editor canvas, and an icon colour rule. Here they are limited to this plugin's own panels
// and blocks, and the canvas rule is dropped (bpl-tools is untouched).
// Rules for the Pro badge, the header upgrade button, the sale and inspector-info boxes, the video
// modal, the demo gallery, the license switcher and a few other classes are dropped too: this
// plugin renders none of them. The same goes for the hashed @wordpress/components classes, the media, color and button-group controls,
// the date picker and the spacing classes that no code of this plugin uses (checked against the built script).
const OWN_PANELS = ":is(.vpb-inspector, .bPlDropdownPopover)";
const UNUSED_SELECTOR = /\.(planBadge\.isPro|bPlButton\.upgrade|onSale|bPlInspectorInfo|bPlNowEditing|bPlVideoModal|bPlDashboardDemosGallery|bPlDashboardButtons|bPlDashboardContainer|pricingLicenseSwitcher|pricingLicenseBtn|pricingMultiPlanFeatures|pricingFeatureCheck|helpItem|css-[a-z0-9]+-\w+|bPlToolbar|bPlAutoTab|bPlTabPanel\.(?:mini|small)|helpTooltip|actions|gap(?:0|3|5|10|15|20|35)|mt(?:0|3|5|30|35)|mb(?:0|3|10|20|30|35)|m[lr](?:0|3|5|10|15|20|30|35)|flex[1-6]|bPlDropdown|bPlBtnGroup|bPlColorPopover|bPlCustomPopoverWrapper|bPlCustomPopoverChildren|bPlInlineMediaUpload__help|bPlMediaArea|bplMediaAreaErrorMessage|mediaAreaContainer|mediaPlusBtnWrapper|mediaPlusBtnCircle|mediaButton|mediaDelete|mediaImage|rateUs|videoBtn|CalendarDay(?:__default|__selected)?|DayPickerNavigation_button__horizontalDefault|pricingCycle\w*|fcCycle\w*|pricingSave|fcSave)\b/;
// Button looks this plugin never asks for: it only renders the default primary button
const UNUSED_BUTTON = /\.bPlButton[^\s,]*\.(variant-(secondary|danger)|outline|white|size-(small|medium))\b/;
// Editor styles for controls the plugin never renders. The dashboard has its own toggles and
// notices, so these only apply to bpl-tools' Components styles. Range and number inputs stay in the
// popover: the colour picker uses them for RGB and HSL.
const UNUSED_CONTROL = /\.(components-(notice|datetime|radio-control|checkbox-control|circular-option-picker|form-token-field|unit-control)|bPlColorPalette|itemAction \.(removeItem|duplicateItem)|bplItemTitle)/;
const UNUSED_IN_POPOVER = /\.components-popover__content .*(\.components-(toggle-control|form-toggle|toggle-group-control)|\.addItem)/;
const UNUSED_IN_PANEL = /^\.bPlPanelBody .*\.components-(range|number)-control/;
const isUnused = (selector, file) =>
  UNUSED_SELECTOR.test(selector) ||
  UNUSED_BUTTON.test(selector) ||
  (/bpl-tools[\\/]Components[\\/]/.test(file) && [UNUSED_CONTROL, UNUSED_IN_POPOVER, UNUSED_IN_PANEL].some((re) => re.test(selector)));
const scopeBplToolsStyles = {
  postcssPlugin: "scope-bpl-tools-styles",
  Once(root, { result }) {
    const file = String(root.source?.input?.file || result.opts?.from || "");
    // dashboard.scss pulls bpl-tools' admin styles in with @import, so it counts too
    if (!/(bpl-tools[\\/].*|src[\\/]admin[\\/]dashboard)\.scss$/.test(file)) {
      return;
    }
    const isEditorStyles = /bpl-tools[\\/]Components[\\/]style\.scss/.test(file);
    root.each((node) => {
      if (node.type !== "rule") {
        return;
      }
      const selectors = node.selectors.filter((selector) => !isUnused(selector, file)).map((selector) => {
        if (!isEditorStyles) {
          return selector;
        }
        if (selector === ".edit-post-visual-editor .editor-styles-wrapper") {
          return null;
        }
        // This plugin has no such icon; the rule would recolour other plugins' block icons
        if (selector.includes("bPlBlockIcon")) {
          return null;
        }
        if (/^\.(gap|mt|mb|ml|mr)\d+$/.test(selector)) {
          return OWN_PANELS + " " + selector;
        }
        if (/^(\.block-editor-block-list__block|\.wp-block)\[data-align=.?full.?\]$/.test(selector)) {
          return '.wp-block[data-type^="vpb/"][data-align=full]';
        }
        if (selector === ".components-button.has-icon .dashicon") {
          return OWN_PANELS + " " + selector;
        }
        return selector;
      }).filter(Boolean);
      if (!selectors.length) {
        node.remove();
        return;
      }
      node.selectors = Array.from(new Set(selectors));
    });
    // Animations of the video button and modal that are no longer styled
    root.walkAtRules("keyframes", (atRule) => {
      if (/^bPlVideo(?:FadeIn|Pop|BtnSlideIn(?:Left|Right))$/.test(atRule.params)) {
        atRule.remove();
      }
    });
    // bpl-tools folds the dashboard menu into a hamburger below a 1350px header, even on a
    // 1440px screen. This header has no upgrade button, so the menu fits down to 920px.
    root.walkAtRules("container", (atRule) => {
      if (atRule.params === "(max-width: 1350px)") {
        atRule.params = "(max-width: 920px)";
      }
    });
    // The same unused rules inside @media blocks
    root.walkAtRules("media", (atRule) => {
      atRule.walkRules((rule) => {
        const selectors = rule.selectors.filter((selector) => !isUnused(selector, file));
        if (!selectors.length) {
          rule.remove();
        } else {
          rule.selectors = selectors;
        }
      });
      if (!atRule.nodes.length) {
        atRule.remove();
      }
    });
  },
};

// driver.js names a keyframe "animate-fade-in", which another plugin's stylesheet could also use.
const renameDriverKeyframes = {
  postcssPlugin: "rename-driver-keyframes",
  Once(root, { result }) {
    const file = String(root.source?.input?.file || result.opts?.from || "");
    if (!/driver\.js[\\/]/.test(file)) {
      return;
    }
    root.walkAtRules("keyframes", (rule) => {
      if (rule.params === "animate-fade-in") rule.params = "vpbp-driver-fade-in";
    });
    root.walkDecls(/^animation(-name)?$/, (decl) => {
      decl.value = decl.value.replace(/\banimate-fade-in\b/g, "vpbp-driver-fade-in");
    });
  },
};

const withFontImportsDropped = (loader) => {
  if (typeof loader !== "object" || !loader.loader?.includes("postcss-loader")) {
    return loader;
  }
  const postcssOptions = loader.options?.postcssOptions || {};
  return {
    ...loader,
    options: {
      ...loader.options,
      postcssOptions: {
        ...postcssOptions,
        plugins: [...(postcssOptions.plugins || []), dropGoogleFontImports, scopeBplToolsStyles, renameDriverKeyframes],
      },
    },
  };
};

const rules = [
  ...defaultConfig.module.rules.map((rule) =>
    Array.isArray(rule.use) ? { ...rule, use: rule.use.map(withFontImportsDropped) } : rule,
  ),
  {
    test: /bpl-tools[\\/]Admin[\\/](Pricing|FeatureCompare|DealPage)[\\/]index\.js$/,
    enforce: "pre",
    use: path.resolve(__dirname, "scripts/local-product-loader.js"),
  },
  {
    test: /bpl-tools[\\/]Components[\\/]ItemsPanel[\\/]Sortable\.js$/,
    enforce: "pre",
    use: path.resolve(__dirname, "scripts/sortable-keyboard-loader.js"),
  },
  {
    test: /bpl-tools[\\/].*\.jsx?$/,
    exclude: /node_modules/,
    enforce: "pre",
    use: path.resolve(__dirname, "scripts/text-domain-loader.js"),
  },
  {
    test: /bpl-tools[\\/].*\.jsx?$/,
    exclude: /node_modules/,
    enforce: "pre",
    use: path.resolve(__dirname, "scripts/wording-loader.js"),
  },
];
// wp.org wants every PHP file to stop direct access, the generated *.asset.php
// files too, so each one gets the ABSPATH check in front of its return.
class AssetPhpGuard {
  apply(compiler) {
    const { Compilation, sources } = compiler.webpack;
    compiler.hooks.thisCompilation.tap("AssetPhpGuard", (compilation) => {
      compilation.hooks.processAssets.tap(
        { name: "AssetPhpGuard", stage: Compilation.PROCESS_ASSETS_STAGE_REPORT },
        (assets) => {
          Object.keys(assets)
            .filter((name) => name.endsWith(".asset.php"))
            .forEach((name) => {
              const source = assets[name].source().toString();
              if (source.startsWith("<?php return")) {
                compilation.updateAsset(
                  name,
                  new sources.RawSource(source.replace("<?php ", "<?php if ( ! defined( 'ABSPATH' ) ) { exit; } ")),
                );
              }
            });
        },
      );
    });
  }
}

module.exports = {
  ...defaultConfig,
  module: { ...defaultConfig.module, rules },
  // bpl-tools sits outside the plugin: its imports resolve from the plugin's own node_modules
  resolve: {
    ...defaultConfig.resolve,
    modules: [path.resolve(__dirname, "node_modules"), "node_modules"],
  },
  entry: {
    ...defaultConfig.entry(),
    "admin/dashboard": "./src/admin/dashboard.js",
    "admin/post": "./src/admin/post.js",
    "admin/onboarding": "./src/admin/onboarding.js"
  },
  plugins: [...plugins, new ESLintPlugin(), new AssetPhpGuard()],
  // Size hints are only noise here: the Free bundles are small enough for an admin
  // page and a single player block.
  performance: { hints: false },
  // Dart Sass prints its own deprecation notices (legacy JS API, @import) through
  // webpack's logger; they come from the build tools, not from anything we can fix here.
  infrastructureLogging: { level: "error" },
  stats: { logging: "error" },
  optimization: {
    // Keep the translators comments so make-pot can read them from the built files
    minimizer: [
      new TerserPlugin({
        extractComments: false,
        terserOptions: { compress: { passes: 2 }, format: { comments: /translators:|@preserve|@license|@cc_on|^\**!/i } },
      }),
    ],
  },
};

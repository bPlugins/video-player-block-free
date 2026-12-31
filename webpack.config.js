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

// Rules for the Pro badge, the header upgrade button and its box, the inspector-info box, the demo gallery, block icon colours, the license switcher and a few other classes are dropped too: this
// plugin renders none of them. The same goes for the hashed @wordpress/components classes, the media, color and button-group controls,
// the date picker and the spacing classes that no code of this plugin uses (checked against the built script).
const UNUSED_SELECTOR = /\.(planBadge\.isPro|bPlButton\.upgrade|bPlInspectorInfo|bPlNowEditing|navButtons|bPlBlockIcon|bPlDashboardDemosGallery|bPlDashboardButtons|bPlDashboardContainer|pricingLicenseSwitcher|pricingLicenseBtn|pricingMultiPlanFeatures|pricingFeatureCheck|helpItem|css-[a-z0-9]+-\w+|bPlToolbar|bPlAutoTab|bPlTabPanel\.(?:mini|small)|helpTooltip|actions|bPlGap(?:0|3|5|10|15|20|35)|bPlMT(?:0|3|5|30|35)|bPlMB(?:0|3|10|20|30|35)|bPlM[LR](?:0|3|5|10|15|20|30|35)|flex[1-6]|bPlDropdown|bPlBtnGroup|bPlColorPopover|bPlCustomPopoverWrapper|bPlCustomPopoverChildren|bPlMediaArea|bplMediaAreaErrorMessage|mediaAreaContainer|mediaPlusBtnWrapper|mediaPlusBtnCircle|mediaButton|mediaDelete|mediaImage|rateUs|videoBtn|CalendarDay(?:__default|__selected)?|DayPickerNavigation_button__horizontalDefault|pricingCycle\w*|fcCycle\w*|pricingSave|fcSave|bPlDashboardPricingLoading|pricingLoadingSpinner|bPlDashboardFeatureCompareLoading|fcSpinner)\b/;
// Button looks this plugin never asks for: it only renders the default primary button
const UNUSED_BUTTON = /\.bPlButton[^\s,]*\.(variant-(secondary|danger)|outline|white|size-(small|medium))\b/;
// Editor styles for controls the plugin never renders. The dashboard has its own toggles and
// notices, so these only apply to bpl-tools' Components styles. Range and number inputs stay in the
// popover: the colour picker uses them for RGB and HSL.
const UNUSED_CONTROL = /\.(components-(notice|datetime|radio-control|checkbox-control|circular-option-picker|form-token-field|unit-control)|bPlColorPalette|itemAction \.(removeItem|duplicateItem)|bplItemTitle)/;
const UNUSED_IN_POPOVER = /\.components-popover__content .*(\.components-(toggle-control|form-toggle|toggle-group-control)|\.addItem)/;
const UNUSED_IN_PANEL = /^\.bPlPanelBody .*\.components-(range|number)-control/;
// bpl-tools' editor classes are shared by all bPlugins blocks, so its styles are limited to the places
// this plugin draws. :where() adds no weight, so the look stays the same.
const OWN_PLACES = ":where(.vpbp-inspector, .vpbp-popover, .vpbp-advertise, .wp-block-vpb-video, #vpbpDashboard)";
const scopeToPlugin = (selector) => {
  // These two classes sit on the place itself, not inside it
  const own = selector
    .replace(/^\.bPlTabPanel\b/, "$&:where(.vpbp-inspector)")
    .replace(/^\.bPlDropdownPopover\b/, "$&:where(.vpbp-popover)");
  if (own !== selector) {
    return own;
  }
  return selector.startsWith(".bPl") ? `${OWN_PLACES} ${selector}` : selector;
};
// Dashboard variables and animations get this plugin's prefix (scripts/wording-loader.js does the same in the scripts)
const prefixVariables = (text) => text.replace(/--(bpl-)?(dashboard-|accent\b)/g, "--vpbp-$2");
const isEditorStyle = (file) => /bpl-tools[\\/]Components[\\/]/.test(file);
const isUnused = (selector, file) =>
  UNUSED_SELECTOR.test(selector) ||
  UNUSED_BUTTON.test(selector) ||
  (isEditorStyle(file) && [UNUSED_CONTROL, UNUSED_IN_POPOVER, UNUSED_IN_PANEL].some((re) => re.test(selector)));
const dropUnusedBplStyles = {
  postcssPlugin: "drop-unused-bpl-styles",
  Once(root, { result }) {
    const file = String(root.source?.input?.file || result.opts?.from || "");
    // dashboard.scss pulls bpl-tools' admin styles in with @import, so it counts too
    if (!/(bpl-tools[\\/].*|src[\\/]admin[\\/]dashboard)\.scss$/.test(file)) {
      return;
    }
    root.each((node) => {
      if (node.type !== "rule") {
        return;
      }
      const selectors = node.selectors.filter((selector) => !isUnused(selector, file));
      if (!selectors.length) {
        node.remove();
        return;
      }
      node.selectors = isEditorStyle(file) ? selectors.map(scopeToPlugin) : selectors;
    });
    // bpl-tools folds the dashboard menu into a hamburger below a 1350px header, even on a
    // 1440px screen. This header has no upgrade button, so the menu fits down to 920px.
    root.walkAtRules("container", (atRule) => {
      if (atRule.params === "(max-width: 1350px)") {
        atRule.params = "(max-width: 920px)";
      }
    });
    // The same unused rules inside @media and @container blocks
    root.walkAtRules(/^(media|container)$/, (atRule) => {
      atRule.walkRules((rule) => {
        const selectors = rule.selectors.filter((selector) => !isUnused(selector, file));
        if (!selectors.length) {
          rule.remove();
        } else {
          rule.selectors = isEditorStyle(file) ? selectors.map(scopeToPlugin) : selectors;
        }
      });
      if (!atRule.nodes.length) {
        atRule.remove();
      }
    });
    // Animations whose rules were dropped above go, the others get this plugin's prefix
    const animations = [];
    root.walkDecls(/^animation(-name)?$/, (decl) => animations.push(decl));
    root.walkAtRules("keyframes", (atRule) => {
      const name = new RegExp(`(^|[\\s,])${atRule.params}(?=[\\s,]|$)`, "g");
      const used = animations.filter((decl) => decl.value.search(name) >= 0);
      if (!used.length) {
        atRule.remove();
        return;
      }
      used.forEach((decl) => {
        decl.value = decl.value.replace(name, `$1vpbp-${atRule.params}`);
      });
      atRule.params = `vpbp-${atRule.params}`;
    });
    root.walkDecls((decl) => {
      decl.prop = prefixVariables(decl.prop);
      decl.value = prefixVariables(decl.value);
    });
  },
};

// driver.js keyframes get this plugin's prefix, another plugin's stylesheet could use the same names.
const prefixDriver = (value) => value.replace(/\b(?:animate|driver)-(fade-in|instruction-pulse|nudge-flash|nudge-shake)\b/g, "vpbp-driver-$1");
const renameDriverKeyframes = {
  postcssPlugin: "rename-driver-keyframes",
  Once(root, { result }) {
    const file = String(root.source?.input?.file || result.opts?.from || "");
    if (!/driver\.js[\\/]/.test(file)) {
      return;
    }
    root.walkAtRules("keyframes", (rule) => {
      rule.params = prefixDriver(rule.params);
    });
    root.walkDecls(/^animation(-name)?$/, (decl) => {
      decl.value = prefixDriver(decl.value);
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
        plugins: [...(postcssOptions.plugins || []), dropGoogleFontImports, dropUnusedBplStyles, renameDriverKeyframes],
      },
    },
  };
};

const rules = [
  ...defaultConfig.module.rules.map((rule) =>
    Array.isArray(rule.use) ? { ...rule, use: rule.use.map(withFontImportsDropped) } : rule,
  ),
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

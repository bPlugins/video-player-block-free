/**
 * Build-time wording for the shared bpl-tools sources.
 *
 * bpl-tools stays untouched. The free plugin must not promise "locked" or
 * "unlocked" features, so the few lines that say so are replaced here while the
 * bundle is built. Texts and code this plugin can never show are taken out too.
 * A line that is not found is skipped.
 */
const REPLACEMENTS = {
	"Remove barriers and unlock premium features.": "Video Player Pro adds more players and blocks.",
	"Yes - you can upgrade any time from your account. We prorate the difference automatically.": "Yes. You can upgrade any time from your account.",
	// Refund texts follow https://bplugins.com/refund-policy/.
	"14 days money back": "14-day refund policy",
	"Risk-free purchase": "For full-price purchases",
	"Absolutely. Every plan is backed by a 14 days no-questions-asked money-back guarantee.": "Yes. You can request a refund within 14 days of a full-price purchase if the plugin does not work as described and our support team cannot fix it. Details: bplugins.com/refund-policy",
	"Upgrade to Pro and get every feature, future updates, and priority support — backed by a 14 days money-back guarantee.": "Upgrade to Pro and get every feature, future updates, and priority support.",
	"Upgrade or downgrade any time.": "You can move to a bigger plan any time.",
	// A crown on the upgrade link reads like a locked feature
	"{crownIcon}": "",
	// uninstall.php keeps everything while Pro is installed
	"When enabled, every piece of %s data is wiped from your database the moment the plugin is uninstalled.": "When enabled, all %s data is deleted when the plugin is uninstalled, unless Video Player Pro is installed.",
	"All plugin data will be permanently removed if the plugin is uninstalled.": "All plugin data is removed on uninstall, unless Video Player Pro is installed.",
	"all data, configurations, and settings will be permanently removed from your database.": "its data and settings will be permanently removed from your database, unless Video Player Pro is installed.",
	// A bare #pricing does not match a route of the hash router.
	"href='#pricing'": "href='#/pricing'",
	// Every plan is lifetime only: no billing cycle switch, no monthly or yearly texts
	"{cycles.length > 1 && <div": "{false && <div",
	"const isLifetimeOnly = cycles.length === 1 && cycles[0]?.name === 'lifetime';": "const isLifetimeOnly = true;",
	"const annualSavingsLabel = annualSavingsPct > 0 ? sprintf(": "const annualSavingsLabel = false ? sprintf(",
	"monthly: { suffix: __('/mo') },": "",
	"annual: { suffix: __('/yr') },": "",
	"{monthlyEquivalent !== null && cycle === 'annual' && <p": "{false && <p",
	"{cycle === 'monthly' && <p": "{false && <p",
	"if (singlePrices.monthly !== undefined) all.push({ name: 'monthly', label: __('Monthly') });": "",
	"if (singlePrices.annual !== undefined) all.push({ name: 'annual', label: __('Yearly'), isDefault: true });": "",
	"if (singlePrices.monthly !== undefined) c.push({ name: 'monthly', label: __('Monthly'), short: __('/mo · billed monthly') });": "",
	"if (singlePrices.annual !== undefined) c.push({ name: 'annual', label: __('Yearly'), short: __('/yr · billed yearly'), isDefault: true });": "",
	// A padlock beside the checkout note reads like a locked feature
	"icon: lockIcon": "icon: checkCircleIcon",
	", lockIcon }": " }",
	// Both addresses answer with an error without the final slash
	"'https://bplugins.com/support'": "'https://bplugins.com/support/'",
	"'https://bplugins.com/products'": "'https://bplugins.com/products/'",
	// This plugin's own names for a shared variable and for the popover, see webpack.config.js
	"'--accent'": "'--vpbp-accent'",
	"contentClassName='bPlDropdownPopover'": "contentClassName='bPlDropdownPopover vpbp-popover'",
};

// Unused code the bundler cannot spot by itself: [file, code, replacement].
const UNUSED = [
	// Marked as free of side effects, so the icons no page shows are left out
	[/utils[\\/]icons\.js$/, /^export const (\w+) = (<svg[\s\S]*?<\/svg>);?/gm, "export const $1 = /*#__PURE__*/ (() => $2)();"],
	[/utils[\\/]common\.js$/, /^\t\/\/ Sanitize from a File object[^\n]*\n\tasync sanitizeFile\([\s\S]*?^\t}\r?\n/gm, ""],
];

module.exports = function wordingLoader(source) {
	let out = source;
	for (const [from, to] of Object.entries(REPLACEMENTS)) {
		out = out.split(from).join(to);
	}
	for (const [file, code, replacement] of UNUSED) {
		if (file.test(this.resourcePath)) {
			out = out.replace(code, replacement);
		}
	}
	return out;
};

/**
 * Build-time wording for the shared bpl-tools sources.
 *
 * bpl-tools stays untouched. The free plugin must not promise "locked" or
 * "unlocked" features, so the few lines that say so are replaced here while the
 * bundle is built. A line that is not found is skipped.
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
	// Every plan is lifetime only, so Pricing and Feature Comparison need no billing cycle switch
	"{cycles.length > 1 && <div": "{false && <div",
};

module.exports = function wordingLoader(source) {
	let out = source;
	for (const [from, to] of Object.entries(REPLACEMENTS)) {
		out = out.split(from).join(to);
	}
	return out;
};

/**
 * Build-time wording for the shared bpl-tools sources.
 *
 * bpl-tools stays untouched. The free plugin must not promise "locked" or
 * "unlocked" features, so the few lines that say so are replaced here while the
 * bundle is built. A line that is not found is skipped.
 */
const REPLACEMENTS = {
	"Remove barriers and unlock premium features.": "Video Player Pro adds more players and blocks.",
	"Go %s Pro & Unlock Everything!": "Get %s Pro",
	"Ready to unlock everything?": "Want more from the player?",
	"Yes - you can upgrade any time from your account. We prorate the difference automatically.": "Yes. You can upgrade any time from your account.",
	"See exactly what unlocks when you upgrade.": "See what Pro adds.",
	"Unlock More with Plugin Pro!": "See what Pro adds",
	"Unlock Now": "See Pro",
	// Free dashboard: the Overview badge always says Free, and its upgrade link goes to the
	// Pricing tab (a bare #pricing never matched a route of the hash router).
	"`planBadge ${isPremium ? 'isPro' : 'isFree'}`": "'planBadge isFree'",
	"{isPremium && crownIcon}": "",
	// A crown on the upgrade link reads like a locked feature
	"{crownIcon}": "",
	// uninstall.php keeps everything while Pro is installed
	"When enabled, every piece of %s data is wiped from your database the moment the plugin is uninstalled.": "When enabled, all %s data is deleted when the plugin is uninstalled, unless Video Player Pro is installed.",
	"All plugin data will be permanently removed if the plugin is uninstalled.": "All plugin data is removed on uninstall, unless Video Player Pro is installed.",
	"all data, configurations, and settings will be permanently removed from your database.": "its data and settings will be permanently removed from your database, unless Video Player Pro is installed.",
	"{isPremium ? __('Pro Plan') : __('Free Plan')}": "{__('Free Plan')}",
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

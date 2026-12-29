/**
 * Browsers without the Fullscreen API (iPhone): Plyr stretches the player over the
 * page with a class. The styles for that also need this attribute on the block,
 * which post content cannot carry, so a link with Plyr's class stays a normal link.
 */
export const setupFullscreenFallback = (player) => {
	const container = player.elements?.container;
	const block = container?.closest('.wp-block-vpb-video');
	if (!block) return;
	const update = () => block.toggleAttribute('vpbp-full', container.classList.contains('plyr--fullscreen-fallback'));
	player.on('enterfullscreen', update);
	player.on('exitfullscreen', update);
};

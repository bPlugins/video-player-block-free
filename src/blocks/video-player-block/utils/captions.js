import { isYoutube, isVimeo } from './functions';

/**
 * Plyr starts captions only when their language is the visitor's two-letter
 * browser language, so en-US, automatic captions and tracks without a language
 * stayed off. This turns the given language on, and leaves captions off for a
 * visitor who switched them off before. Returns true when captions are on.
 */
const showCaptions = (player, language) => {
	const { storage } = player;
	if (typeof language !== 'string' || !storage || storage.get('captions') === false) return false;
	const { enabled } = storage;
	storage.enabled = false; // Not the visitor's choice, so nothing is remembered.
	try {
		player.language = language;
	} finally {
		storage.enabled = enabled;
	}
	return player.currentTrack !== -1;
};

// The track in the visitor's browser language, else the first one. Always
// taking the first gave e.g. German subtitles on an English site.
export const pickTrack = (tracks) => {
	const nav = typeof navigator !== 'undefined' ? navigator : {};
	const base = (language) => String(language || '').toLowerCase().split('-')[0];
	const langs = (nav.languages && nav.languages.length ? nav.languages : [nav.language]).map(base).filter(Boolean);
	for (const lang of langs) {
		const match = tracks.find((t) => base(t?.language) === lang);
		if (match) return match;
	}
	return tracks[0];
};

/**
 * Captions as the settings ask for, on the page and in the editor. Returns the
 * function to call when the player is ready and each time it starts playing.
 */
export const setupCaptions = (player, { source, youtubeCaptions, vimeoCaptions }) => {
	const isYT = isYoutube(source);
	const isVM = isVimeo(source);
	// Once the visitor uses the CC button or the Captions menu, their choice wins.
	let userTouched = false;
	let shown = false;

	player.elements?.container?.addEventListener('click', (e) => {
		if (e.target?.closest?.('[data-plyr="captions"], [data-plyr="language"]')) userTouched = true;
	}, true);
	// Plyr's keyboard shortcut for the CC button.
	player.elements?.container?.addEventListener('keydown', (e) => {
		if (e.key === 'c' && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) userTouched = true;
	}, true);

	return () => {
		if (userTouched) return;
		try {
			if (isYT) {
				if (youtubeCaptions) {
					player.embed?.loadModule?.('captions');
				} else {
					player.embed?.unloadModule?.('captions');
					player.embed?.setOption?.('captions', 'track', {});
				}
			} else if (isVM) {
				if (vimeoCaptions) {
					player.embed?.getTextTracks?.().then?.((tracks) => {
						if (userTouched || !tracks?.length) return;
						const track = pickTrack(tracks);
						player.embed.enableTextTrack(track.language, track.kind || 'subtitles').catch(() => {});
						if (!shown) shown = showCaptions(player, track.language);
					}).catch?.(() => {});
				} else {
					player.embed?.disableTextTrack?.().catch?.(() => {});
				}
			} else if (!shown) {
				// Plyr may have picked the visitor's own language already.
				shown = player.currentTrack !== -1;
				const track = [...player.media.querySelectorAll('track')].find((t) => t.default)?.track;
				if (!shown && track) shown = showCaptions(player, track.language);
			}
		} catch (e) {
			/* captions are optional */
		}
	};
};

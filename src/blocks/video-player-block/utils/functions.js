export const controlsHandler = (controls) => {
	const newControls = [];
	Object.keys(controls).map(item => {
		if (controls[item]) {
			newControls.push(item);
		}
	});
	return newControls;
};

const VIDEO_TYPES = { mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', ogv: 'video/ogg', ogg: 'video/ogg' };

// Video and caption files: web URLs and site paths only.
export const safeUrl = (url) => {
	try {
		return typeof url === 'string' && /^https?:$/.test(new URL(url, document.baseURI).protocol) ? url : '';
	} catch (e) {
		return '';
	}
};

// Poster images: web URLs, site paths and inline images only (never javascript: and the like).
// Plyr puts the address between single quotes in its CSS, so an apostrophe has to be encoded.
export const safePoster = (url) => (typeof url === 'string' && /^\s*data:image\//i.test(url) ? url : safeUrl(url)).replace(/'/g, '%27');

// Undefined for any other file: a type the browser does not know stops it from trying the video.
export const getVideoType = (url) => VIDEO_TYPES[String(url || '').split(/[?#]/)[0].split('.').pop().toLowerCase()];

export const isYoutube = (url) => {
	if (!url) return null;
	return url.match(/^((https?:)?\/\/)?([\w-]+\.)?(youtube\.com|youtube-nocookie\.com|youtu\.?be)\/.+$/i);
};

// vimeo.com and the player.vimeo.com/video/ID embed link.
export const isVimeo = (url) => {
	if (!url) return null;
	return url.match(/^((https?:)?\/\/)?([\w-]+\.)?(vimeo\.com)\/.+$/i);
};

// No real link is longer, and a very long text keeps the searches below busy for a second.
const shortLink = (url) => String(url).slice(0, 2000);

export const getYoutubeId = (url) => {
	if (!url) return null;
	// The id itself (not just its length) is constrained to YouTube's real
	// charset, so a crafted URL can't make this return a value containing
	// `"`/`<`/etc. if it is ever interpolated unescaped downstream.
	// /shorts/ID and /live/ID links used to give no id at all ("Invalid video id").
	const regExp = /(?:youtube(?:-nocookie)?\.com\/(?:(?:shorts|live|v|e(?:mbed)?)\/|[^/\n\s]+\/\S+\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
	const match = shortLink(url).match(regExp);
	return match ? match[1] : null;
};

// vimeo.com/ID, vimeo.com/ID/HASH, player.vimeo.com/video/ID, and the
// channels/, groups/.../videos/, album/.../video/ and showcase/.../video/ forms.
// Only digits can come back, so the id is still safe to interpolate.
export const getVimeoId = (url) => {
	// vimeo.com/event/ID is a live event: its number is not a video's.
	if (!url || /vimeo\.com\/event\//i.test(url)) return null;
	const link = shortLink(url);
	// An explicit .../video/ID or .../videos/ID wins (album and showcase links
	// carry their own number first); otherwise the first all-digit segment, since
	// the privacy hash after the id can be all digits too.
	const match = link.match(/vimeo\.com\/(?:[^?#]*\/)?videos?\/(\d+)(?=[/?#]|$)/i) ||
		link.match(/vimeo\.com\/(?:[^?#]*?\/)??(\d+)(?=[/?#]|$)/i);
	return match ? match[1] : null;
};

// The privacy hash of an unlisted Vimeo video (vimeo.com/ID/HASH or ?h=HASH).
// Without it Vimeo refuses to play an unlisted video. Hex only.
export const getVimeoHash = (url) => {
	if (!url) return null;
	const link = shortLink(url);
	const match = link.match(/vimeo\.com\/(?:video\/)?\d+\/([0-9a-f]+)(?=[/?#]|$)/i) || link.match(/vimeo\.com\/.*[?&]h=([0-9a-f]+)/i);
	return match ? match[1] : null;
};

// A YouTube or Vimeo link without a video in it: a playlist, a channel, a typo.
export const hasNoVideoId = (url) => Boolean((isYoutube(url) && !getYoutubeId(url)) || (isVimeo(url) && !getVimeoId(url)));

/**
 * Plyr draws Vimeo captions itself (from Vimeo's cuechange). Vimeo drew them
 * too, inside its iframe, so every line showed twice, and after "Disabled"
 * Vimeo's copy could stay frozen on screen. Every track switch (Plyr's and
 * ours) goes through enableTextTrack, so make it always ask Vimeo for a hidden
 * track: cuechange still fires and only Plyr's caption is shown.
 */
export const hideNativeVimeoCaptions = (player) => {
	const embed = player?.embed;
	if (!embed || typeof embed.enableTextTrack !== 'function' || embed.vpbpHiddenTracks) return;
	const enableTextTrack = embed.enableTextTrack.bind(embed);
	embed.enableTextTrack = (language, kind) => enableTextTrack(language, kind, false);
	embed.vpbpHiddenTracks = true;
};
/**
 * Best available YouTube thumbnail for a video id, picked in the same order as
 * Plyr (which draws the poster in the editor), so the editor and the front end
 * show the same image: maxresdefault, then sddefault, then hqdefault. YouTube
 * answers a missing size with a 120px placeholder, so that counts as missing.
 */
export const getYoutubePoster = (id) => new Promise((resolve) => {
	if (!id) return resolve('');
	const base = `https://i.ytimg.com/vi/${id}/`;
	const sizes = ['maxres', 'sd'];
	const next = () => {
		if (!sizes.length) return resolve(`${base}hqdefault.jpg`);
		const src = `${base}${sizes.shift()}default.jpg`;
		const img = new Image();
		img.onload = () => (img.naturalWidth > 120 ? resolve(src) : next());
		img.onerror = next;
		img.src = src;
	};
	next();
});

// WordPress saves & as &amp; for users without unfiltered_html (Author, Contributor). render.php
// turns it back for the page, this does it in the editor. The saved text changes only on an edit.
const plainAmp = (value) => (typeof value === 'string' ? value.replace(/&amp;/g, '&') : value);

export const plainAttributes = (attributes) => ({
	...attributes,
	source: plainAmp(attributes.source),
	poster: plainAmp(attributes.poster),
	captions: Array.isArray(attributes.captions)
		? attributes.captions.map((cap) => (cap && typeof cap === 'object' ? { ...cap, src: plainAmp(cap.src), label: plainAmp(cap.label), srclang: plainAmp(cap.srclang) } : cap))
		: attributes.captions,
});

// Plyr writes a track label into its menu as HTML.
export const plainText = (value) => (['string', 'number'].includes(typeof value) ? String(value) : '').replace(/[<>]/g, '');

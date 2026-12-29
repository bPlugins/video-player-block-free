import './post.scss';

window.vpbpCopyShortcode = id => {
	const input = document.querySelector('#vpbp-admin-shortcode-' + id + ' input');
	const tooltip = document.querySelector('#vpbp-admin-shortcode-' + id + ' .vpbp-tooltip');
	input.select();
	tooltip.textContent = document.execCommand('copy')
		? wp.i18n.__('Copied Successfully!', 'video-player-block')
		: wp.i18n.__('Press Ctrl+C to copy', 'video-player-block');
	setTimeout(() => {
		tooltip.textContent = wp.i18n.__('Copy To Clipboard', 'video-player-block');
	}, 1500);
}

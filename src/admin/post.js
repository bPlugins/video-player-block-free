import './post.scss';

window.vpbpCopyShortcode = id => {
	var input = document.querySelector('#vpbp-admin-shortcode-' + id + ' input');
	var tooltip = document.querySelector('#vpbp-admin-shortcode-' + id + ' .vpbp-tooltip');
	input.select();
	input.setSelectionRange(0, 30);
	document.execCommand('copy');
	tooltip.textContent = wp.i18n.__('Copied Successfully!', 'video-player-block');
	setTimeout(() => {
		tooltip.textContent = wp.i18n.__('Copy To Clipboard', 'video-player-block');
	}, 1500);
}

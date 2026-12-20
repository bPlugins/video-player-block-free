import './post.scss';

window.vpbpCopyShortcode = id => {
	var input = document.querySelector('#bPlAdminShortcode-' + id + ' input');
	var tooltip = document.querySelector('#bPlAdminShortcode-' + id + ' .tooltip');
	input.select();
	input.setSelectionRange(0, 30);
	document.execCommand('copy');
	tooltip.textContent = wp.i18n.__('Copied Successfully!', 'video-player-block');
	setTimeout(() => {
		tooltip.textContent = wp.i18n.__('Copy To Clipboard', 'video-player-block');
	}, 1500);
}

// Old name, kept for admin columns saved before this release
window.copyBPlAdminShortcode = window.vpbpCopyShortcode;

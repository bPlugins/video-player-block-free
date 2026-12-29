import { __ } from "@wordpress/i18n";
import { plainText } from "./functions";

/** Plyr's button and menu names in the site's language. The parts in braces are filled in by Plyr. */
export const plyrTexts = () => {
  const texts = {
    restart: __("Restart", "video-player-block"),
    /* translators: {seektime} is a number, keep it as it is. */
    rewind: __("Rewind {seektime}s", "video-player-block"),
    play: __("Play", "video-player-block"),
    pause: __("Pause", "video-player-block"),
    /* translators: {seektime} is a number, keep it as it is. */
    fastForward: __("Forward {seektime}s", "video-player-block"),
    seek: __("Seek", "video-player-block"),
    /* translators: {currentTime} and {duration} are times, keep them as they are. */
    seekLabel: __("{currentTime} of {duration}", "video-player-block"),
    played: __("Played", "video-player-block"),
    buffered: __("Buffered", "video-player-block"),
    currentTime: __("Current time", "video-player-block"),
    duration: __("Duration", "video-player-block"),
    volume: __("Volume", "video-player-block"),
    mute: __("Mute", "video-player-block"),
    unmute: __("Unmute", "video-player-block"),
    enableCaptions: __("Enable captions", "video-player-block"),
    disableCaptions: __("Disable captions", "video-player-block"),
    download: __("Download", "video-player-block"),
    enterFullscreen: __("Enter fullscreen", "video-player-block"),
    exitFullscreen: __("Exit fullscreen", "video-player-block"),
    /* translators: {title} is the video's title, keep it as it is. */
    frameTitle: __("Player for {title}", "video-player-block"),
    captions: __("Captions", "video-player-block"),
    settings: __("Settings", "video-player-block"),
    pip: __("PiP", "video-player-block"),
    menuBack: __("Go back to previous menu", "video-player-block"),
    speed: __("Speed", "video-player-block"),
    normal: __("Normal", "video-player-block"),
    quality: __("Quality", "video-player-block"),
    disabled: __("Disabled", "video-player-block"),
    enabled: __("Enabled", "video-player-block"),
  };
  // Plyr prints some of these as HTML
  return Object.fromEntries(Object.entries(texts).map(([key, text]) => [key, plainText(text)]));
};

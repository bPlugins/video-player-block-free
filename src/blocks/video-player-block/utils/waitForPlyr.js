/**
 * Speed plugins can load Plyr after this script (async, delayed), so wait for it.
 * Gives up after a minute: a video file then keeps the browser's own controls.
 *
 * @param {Function} isCancelled Returns true when the player is gone.
 * @return {Promise<Function|undefined>} The Plyr class.
 */
export const waitForPlyr = async (isCancelled) => {
  const until = Date.now() + 60000;
  while (!window.Plyr && !isCancelled() && Date.now() < until) {
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  return window.Plyr;
};

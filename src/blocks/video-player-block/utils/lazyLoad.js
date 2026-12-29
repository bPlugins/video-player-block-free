import { cssAspectRatio } from "./providerPlayer";
import { posterPositionValue } from "./posterFit";

/**
 * Lazy Load placeholder: the box a lazy player keeps until it loads, so the page
 * doesn't jump when it does. Aspect Ratio setting (16:9 for Auto), black, with
 * the poster when one is set, sized by Poster Fit and Poster Position.
 *
 * @param {Object} attributes Block attributes.
 * @return {Object} Inline style for the .vpbp-video-wrapper.
 */
export const lazyPlaceholderStyle = ({ ratio, poster, posterFit, posterPosition }) => ({
  aspectRatio: cssAspectRatio(ratio),
  backgroundColor: "#000",
  ...(poster
    ? {
        backgroundImage: `url("${String(poster).replace(/["\\\n\r]/g, "")}")`,
        backgroundSize: posterFit === "contain" ? "contain" : "cover",
        backgroundPosition: posterPositionValue(posterPosition),
        backgroundRepeat: "no-repeat",
      }
    : {}),
});

/**
 * Called when a lazy player starts loading: removes the placeholder box (the
 * player sizes itself from here on) and lets a self-hosted file load.
 *
 * @param {Element} node The player element (<video> or the provider <div>).
 */
export const releaseLazyPlaceholder = (node) => {
  const wrapper = node?.closest?.(".vpbp-video-wrapper");
  if (wrapper) {
    ["aspect-ratio", "background-color", "background-image", "background-size", "background-position", "background-repeat"].forEach(
      (prop) => wrapper.style.removeProperty(prop),
    );
  }
  if (node?.tagName === "VIDEO" && node.getAttribute("preload") === "none") {
    node.setAttribute("preload", "metadata");
  }
};

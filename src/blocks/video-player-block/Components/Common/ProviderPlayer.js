import { useEffect, useRef, useState } from "react";
import { __, sprintf } from "@wordpress/i18n";
import { isYoutube, safePoster } from "../../utils/functions";
import { startVimeoCaptions } from "../../utils/embedCaptions";
import {
  getProviderEmbedUrl,
  PROVIDER_IFRAME_ALLOW,
  cssAspectRatio,
} from "../../utils/providerPlayer";

/**
 * "Use YouTube's / Vimeo's own player": the provider's iframe, sized by the
 * block's Aspect Ratio. With a custom poster (and no autoplay) the poster shows
 * first and the video loads, playing, on the first click. With Lazy Load nothing
 * is asked from the provider until the player is near the screen; loading="lazy"
 * still loaded it far below, and with Autoplay at once.
 *
 * renderFrame: the editor draws the iframe its own way (CanvasEmbedFrame).
 */
const ProviderPlayer = ({ attributes, renderFrame }) => {
  const { source, poster, autoplay, lazyLoad, ratio } = attributes;
  const showPosterFirst = Boolean(poster) && !autoplay;
  const [started, setStarted] = useState(!showPosterFirst);
  const [near, setNear] = useState(!lazyLoad || typeof IntersectionObserver === "undefined");
  const boxRef = useRef(null);
  const frameRef = useRef(null);

  useEffect(() => {
    if (near || !boxRef.current) return undefined;
    const observer = new IntersectionObserver(
      (entries) => entries.some((entry) => entry.isIntersecting) && setNear(true),
      { rootMargin: "200px" },
    );
    observer.observe(boxRef.current);
    return () => observer.disconnect();
  }, [near]);

  const label = isYoutube(source) ? __("YouTube video", "video-player-block") : __("Vimeo video", "video-player-block");

  const src = getProviderEmbedUrl(attributes, { autoplay: showPosterFirst });

  // The editor draws its own frame, so there is none here.
  useEffect(() => startVimeoCaptions(frameRef.current), [src, started, near]);

  if (!src) return null;

  const frame = () =>
    renderFrame ? (
      renderFrame(src)
    ) : (
      <iframe
        ref={frameRef}
        src={src}
        title={label}
        allow={PROVIDER_IFRAME_ALLOW}
        referrerPolicy="strict-origin-when-cross-origin"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          maxWidth: "none",
          border: 0,
          display: "block",
        }}
      />
    );

  // The vpbProviderPlayer names are the old ones, kept for a site's own CSS.
  return (
    <div
      ref={boxRef}
      className="vpbp-provider-player vpbProviderPlayer"
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: cssAspectRatio(ratio),
        background: "#000",
        overflow: "hidden",
      }}>
      {started ? (
        near && frame()
      ) : (
        <button
          type="button"
          className="vpbp-provider-player__poster vpbProviderPlayer__poster"
          aria-label={sprintf(/* translators: %s: YouTube video or Vimeo video */ __("Play %s", "video-player-block"), label)}
          onClick={() => setStarted(true)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            padding: 0,
            border: 0,
            cursor: "pointer",
            background: "#000",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
          <img
            className="vpbp-provider-player__poster-img vpbProviderPlayer__poster-img"
            src={safePoster(poster)}
            alt=""
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
          />
          <span
            aria-hidden="true"
            style={{
              position: "relative",
              width: "68px",
              height: "48px",
              borderRadius: "12px",
              background: "rgba(0,0,0,0.7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
            <span
              style={{
                width: 0,
                height: 0,
                borderTop: "10px solid transparent",
                borderBottom: "10px solid transparent",
                borderLeft: "16px solid #fff",
                marginLeft: "4px",
              }}
            />
          </span>
        </button>
      )}
    </div>
  );
};

export default ProviderPlayer;

import { useRef } from "react";
import { __ } from "@wordpress/i18n";
import { withSelect } from "@wordpress/data";

import "./FrontShortCode.scss";

const FrontShortCode = ({ postType, shortCode, currentPostType }) => {
  const inputRef = useRef(null);
  const tooltip = useRef(null);

  // navigator.clipboard only exists on https and localhost; plain http sites use execCommand.
  const copyText = () =>
    navigator.clipboard
      ? navigator.clipboard.writeText(shortCode)
      : new Promise((resolve, reject) =>
          document.execCommand("copy") ? resolve() : reject(),
        );

  const handleCopyShortCode = () => {
    const input = inputRef.current;
    if (input) {
      input.select();
      copyText().then(() => {
        if (tooltip.current) {
          tooltip.current.textContent = __(
            "Copied Successfully!",
            "video-player-block",
          );
          setTimeout(() => {
            if (tooltip.current) {
              tooltip.current.textContent = __(
                "Copy To Clipboard",
                "video-player-block",
              );
            }
          }, 1500);
        }
      }).catch(() => {});
    }
  };

  return (
    postType === currentPostType && (
      <div className="vpbp-shortcode-bar">
        <div className="vpbp-shortcode-input-group">
          <input ref={inputRef} readOnly value={shortCode} />
          <button
            type="button"
            onClick={handleCopyShortCode}
            className="vpbp-copy-button"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
            <span ref={tooltip} className="vpbp-tooltip">
              {__("Copy To Clipboard", "video-player-block")}
            </span>
          </button>
        </div>
        <span className="vpbp-shortcode-label">
          {__("Copy the shortcode and use it anywhere.", "video-player-block")}
        </span>
      </div>
    )
  );
};

// Wrap with withSelect
const ConnectedFrontShortCode = withSelect((select) => {
  return {
    currentPostType: select("core/editor").getCurrentPostType(),
  };
})(FrontShortCode);

// Export as both named and default to ensure compatibility with user's imports
export { ConnectedFrontShortCode as FrontShortCode };
export default ConnectedFrontShortCode;

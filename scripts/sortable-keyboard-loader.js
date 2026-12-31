// The caption list comes from bpl-tools ItemsPanel. Its rows can be moved with the keyboard,
// but only a pointer opens them. This lets Enter or Space on the title open a row too.
const FROM = "className=\"repeater-panel-title\"\n";
const TO = `${FROM}						role="button"
						tabIndex={0}
						aria-expanded={active === index}
						onKeyDown={(e) => {
							if ('Enter' === e.key || ' ' === e.key) {
								e.preventDefault();
								e.currentTarget.click();
							}
						}}
`;

module.exports = function (source) {
  const code = source.replace(/\r\n/g, "\n");
  // Stop the build if bpl-tools changed and the line no longer matches
  if (!code.includes(FROM)) {
    throw new Error("sortable-keyboard-loader: title not found in Sortable.js");
  }
  return code.replace(FROM, () => TO);
};

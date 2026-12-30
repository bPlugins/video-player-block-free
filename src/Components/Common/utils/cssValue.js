/**
 * Colour and size settings end up inside CSS. cssSafeAttributes keeps a value
 * to one declaration, but a value like `url(https://example.com/x.png)` still
 * makes every visitor's browser request that address. These checks accept only
 * what the controls and theme colours produce and fall back to a default for
 * anything else.
 */
const NUMBERS = "(?:[\\d.%\\s,/+-]|deg|grad|rad|turn|none)+";
const PLAIN = `#[0-9a-f]{3,8}|[a-z]{3,20}|(?:rgba?|hsla?|hwb|(?:ok)?lab|(?:ok)?lch)\\(${NUMBERS}\\)`;
const ONE = `(?:${PLAIN}|var\\(\\s*--[a-z0-9_-]+\\s*(?:,\\s*(?:${PLAIN})\\s*)?\\))`;
const PART = `(?:[\\d.]+%\\s+)?${ONE}(?:\\s+[\\d.]+%)?\\s*`;
const MIX = `color-mix\\(\\s*in\\s+[a-z0-9-]{3,20}(?:\\s+(?:shorter|longer|increasing|decreasing)\\s+hue)?\\s*,\\s*${PART},\\s*${PART}\\)`;
const ANY = `(?:${ONE}|${MIX})`;
const COLOR = new RegExp(`^(?:${ANY}|light-dark\\(\\s*${ANY}\\s*,\\s*${ANY}\\s*\\))$`, "i");
const LENGTH = /^-?\d*\.?\d+(px|em|rem|%|vh|vw)?$/i;

const clean = (value, pattern, fallback) => {
  const text = typeof value === "string" ? value.trim() : "";
  return text.length <= 300 && pattern.test(text) ? text : fallback;
};

export const safeColor = (value, fallback = "") => clean(value, COLOR, fallback);

export const safeLength = (value, fallback) => clean(value, LENGTH, fallback);

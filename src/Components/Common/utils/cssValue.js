/**
 * Colour and size settings end up inside CSS. cssSafeAttributes keeps a value
 * to one declaration, but a value like `url(https://example.com/x.png)` still
 * makes every visitor's browser request that address. These checks accept only
 * what the controls produce and fall back to a default for anything else.
 */
const COLOR = /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d\s.,%/+-]+\)|var\(--wp--preset--color--[a-z0-9-]+\)|[a-z]+)$/i;
const LENGTH = /^-?\d*\.?\d+(px|em|rem|%|vh|vw)?$/i;

const clean = (value, pattern, fallback) => {
  const text = typeof value === "string" ? value.trim() : "";
  return pattern.test(text) ? text : fallback;
};

export const safeColor = (value, fallback = "") => clean(value, COLOR, fallback);

export const safeLength = (value, fallback) => clean(value, LENGTH, fallback);

/**
 * Colour and size settings end up inside CSS. cssSafeAttributes keeps a value
 * to one declaration, but a value like `url(https://example.com/x.png)` still
 * makes every visitor's browser request that address. These checks accept only
 * what the controls and theme colours produce and fall back to a default for
 * anything else.
 */
const COLOR_FUNCTIONS = ["rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch", "color", "color-mix", "light-dark", "contrast-color", "var", "calc", "min", "max", "clamp"];
const LENGTH = /^-?\d*\.?\d+(px|em|rem|%|vh|vw)?$/i;

// A hex value, a name, or one colour function, which can hold others from the list. No other function
// gets through, so nothing like url() or image-set() can ask for an address.
const isColor = (text) => {
  if (/^(?:#[0-9a-f]{3,8}|[a-z]{3,20})$/i.test(text)) return true;
  if (!/^[a-z-]+\([a-z0-9#%.,\s()/+*_-]+\)$/i.test(text) || text.includes("/*")) return false;
  const functions = [...text.matchAll(/([a-z0-9_-]+)\(/gi)].map(([, name]) => name.toLowerCase());
  if (!functions.every((name) => COLOR_FUNCTIONS.includes(name))) return false;
  // These give a number, not a colour, so they only count inside one
  if (["calc", "min", "max", "clamp"].includes(functions[0])) return false;
  // The first bracket has to close at the very end
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "(") depth++;
    if (text[i] === ")" && --depth === 0) return i === text.length - 1;
  }
  return false;
};

const isLength = (text) => LENGTH.test(text);

const clean = (value, isValid, fallback) => {
  const text = typeof value === "string" ? value.trim() : "";
  return text.length <= 300 && isValid(text) ? text : fallback;
};

export const safeColor = (value, fallback = "") => clean(value, isColor, fallback);

export const safeLength = (value, fallback) => clean(value, isLength, fallback);

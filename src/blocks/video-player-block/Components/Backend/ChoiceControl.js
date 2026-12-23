import {
  SelectControl,
  __experimentalToggleGroupControl as ToggleGroupControl,
  __experimentalToggleGroupControlOption as ToggleGroupControlOption,
} from "@wordpress/components";

// Segments share the sidebar width equally, so the longest label sets the
// size: options × (longest label + 2 for padding) must fit this many characters.
const ROW_BUDGET = 36;

// Segments can't hold an empty value (e.g. "Auto" = ""), so it travels as this.
const EMPTY = "__empty__";
const toGroup = (v) => (v === "" ? EMPTY : v);
const fromGroup = (v) => (v === EMPTY ? "" : v);

/**
 * Every choice in one click (a dropdown is open-then-pick, two clicks):
 * - 2–6 short options: one row of segmented buttons;
 * - more or longer options keep the dropdown.
 * Takes SelectControl's props, so swapping the tag is enough.
 */
export const ChoiceControl = ({ options = [], ...props }) => {
  const usable =
    options.length >= 2 &&
    !props.disabled &&
    !props.multiple &&
    options.every((o) => typeof o.value !== "boolean" && !o.disabled);
  const longest = Math.max(0, ...options.map((o) => String(o.label).length));
  const inRow = usable && options.length <= 6 && options.length * (longest + 2) <= ROW_BUDGET;

  const { label, value, onChange, help, className, hideLabelFromVision } = props;

  if (!inRow) return <SelectControl options={options} {...props} />;

  return (
    <ToggleGroupControl
      label={label}
      value={toGroup(value ?? "")}
      onChange={(v) => onChange(fromGroup(v))}
      help={help}
      className={className}
      hideLabelFromVision={hideLabelFromVision}
      isBlock
      __nextHasNoMarginBottom>
      {options.map((o) => (
        <ToggleGroupControlOption key={o.value} value={toGroup(o.value)} label={o.label} />
      ))}
    </ToggleGroupControl>
  );
};

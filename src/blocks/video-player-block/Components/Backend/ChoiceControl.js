import {
  __experimentalToggleGroupControl as ToggleGroupControl,
  __experimentalToggleGroupControlOption as ToggleGroupControlOption,
} from "@wordpress/components";

// A few short choices as one row of buttons, so each is one click away.
export const ChoiceControl = ({ options, ...props }) => (
  <ToggleGroupControl {...props} isBlock __nextHasNoMarginBottom>
    {options.map((o) => (
      <ToggleGroupControlOption key={o.value} value={o.value} label={o.label} />
    ))}
  </ToggleGroupControl>
);

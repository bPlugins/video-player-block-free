import { useInstanceId } from "@wordpress/compose";
import { BaseControl, Button } from "@wordpress/components";

/**
 * A choice shown as a picture: each option is a small icon with its name
 * under it (icons: a value -> icon map from utils/choiceIcons).
 */
const VisualChoiceControl = ({ options = [], icons = {}, label, value, onChange, help, className, disabled }) => {
  const id = useInstanceId(VisualChoiceControl, "vpbp-visual");

  const columns = options.length === 2 || options.length === 4 ? 2 : 3;

  return (
    <BaseControl id={id} label={label} help={help} className={className} __nextHasNoMarginBottom>
      <div id={id} className="vpbp-visual-choice" role="radiogroup" aria-label={label} style={{ "--vpbp-visual-columns": columns }}>
        {options.map((o) => (
          <Button
            key={o.value}
            role="radio"
            aria-checked={o.value === value}
            isPressed={o.value === value}
            disabled={disabled}
            onClick={() => onChange(o.value)}>
            {icons[o.value]}
            <span>{o.label}</span>
          </Button>
        ))}
      </div>
    </BaseControl>
  );
};

export default VisualChoiceControl;

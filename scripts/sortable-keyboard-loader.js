// The caption list comes from bpl-tools ItemsPanel, which can only be sorted and opened
// with a pointer. This adds the keyboard: up and down arrows on the grip move the row,
// and Enter or Space on the title opens it.
const changes = [
  [
    "const DragHandle = ({ listeners }) => (\n\t<div className=\"gripIcon\" {...listeners}>",
    "const DragHandle = ({ listeners, ...rest }) => (\n\t<div className=\"gripIcon\" {...rest} {...listeners}>",
  ],
  [
    "<DragHandle listeners={listeners} />",
    "<DragHandle listeners={listeners} role=\"button\" tabIndex={0} aria-label={props.reorderLabel} title={props.reorderLabel} onKeyDown={(e) => props.onArrow(e, index)} />",
  ],
  [
    "className=\"repeater-panel-title\"\n",
    "className=\"repeater-panel-title\"\n\t\t\t\t\t\trole=\"button\"\n\t\t\t\t\t\ttabIndex={0}\n\t\t\t\t\t\taria-expanded={active === index}\n\t\t\t\t\t\tonKeyDown={(e) => {\n\t\t\t\t\t\t\tif ('Enter' === e.key || ' ' === e.key) {\n\t\t\t\t\t\t\t\te.preventDefault();\n\t\t\t\t\t\t\t\te.currentTarget.click();\n\t\t\t\t\t\t\t}\n\t\t\t\t\t\t}}\n",
  ],
  [
    "\treturn (\n\t\t<DndContext\n",
    `	const onArrow = (e, index) => {
		const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
		if (!step) return;
		e.preventDefault();
		const to = index + step;
		if (to < 0 || to >= items.length) return;
		handleDragEnd({ active: { id: index }, over: { id: to } });
		// The open row and the focus move with the item
		if (active === index || active === to) {
			const next = active === index ? to : index;
			setActive(next);
			props.setActiveIndex?.(next);
		}
		e.currentTarget.closest('.bPlItemsPanel').querySelectorAll('.gripIcon')[to].focus();
	};

	return (
		<DndContext
`,
  ],
  ["\t\t\t\t\t\t\tactive={active}\n", "\t\t\t\t\t\t\tonArrow={onArrow}\n\t\t\t\t\t\t\tactive={active}\n"],
];

module.exports = function (source) {
  return changes.reduce((code, [from, to]) => {
    // Stop the build if bpl-tools changed and a line no longer matches
    if (!code.includes(from)) {
      throw new Error("sortable-keyboard-loader: not found in Sortable.js: " + from);
    }
    return code.replace(from, () => to);
  }, source.replace(/\r\n/g, "\n"));
};

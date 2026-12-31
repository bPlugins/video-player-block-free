// The caption list comes from bpl-tools ItemsPanel. Its rows can be picked up with Space or Enter, but an open
// row is too tall to pass its neighbour that way, and only a pointer opens a row. This lets the up and down
// arrows on the grip move a row at once, focus included, and Enter or Space on the title open it.
const TITLE = "className=\"repeater-panel-title\"\n";
const changes = [
  [
    TITLE,
    `${TITLE}						role="button"
						tabIndex={0}
						aria-expanded={active === index}
						onKeyDown={(e) => {
							if ('Enter' === e.key || ' ' === e.key) {
								e.preventDefault();
								e.currentTarget.click();
							}
						}}
`,
  ],
  [
    "\t\t\t\t\tlisteners={listeners}\n",
    "\t\t\t\t\tlisteners={{ ...listeners, onKeyDown: (e) => (!isDragging && props.onArrow(e, index)) || listeners?.onKeyDown?.(e) }}\n",
  ],
  ["\t\t\t\t\t\t\tactive={active}\n", "\t\t\t\t\t\t\tonArrow={onArrow}\n\t\t\t\t\t\t\tactive={active}\n"],
  [
    "\treturn (\n\t\t<DndContext\n",
    `	const onArrow = (e, index) => {
		const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
		if (!step) return false;
		e.preventDefault();
		const to = index + step;
		if (to >= 0 && to < items.length) {
			handleDragEnd({ active: { id: index }, over: { id: to } });
			e.currentTarget.closest('.bPlItemsPanel')?.querySelectorAll('.gripIcon')[to]?.focus();
		}
		return true;
	};

	return (
		<DndContext
`,
  ],
];

module.exports = function (source) {
  return changes.reduce((code, [from, to]) => {
    // Stop the build if bpl-tools changed and a line no longer matches
    if (code.split(from).length !== 2) {
      throw new Error("sortable-keyboard-loader: not found once in Sortable.js: " + from);
    }
    return code.replace(from, () => to);
  }, source.replace(/\r\n/g, "\n"));
};

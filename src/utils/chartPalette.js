// Validated categorical palette (dark mode) — see dataviz skill.
// Fixed hue order preserved for CVD safety; each expense category gets a stable slot.
export const CATEGORY_COLORS = {
  Food: "#3987e5", // blue
  Travel: "#199e70", // aqua
  Entertainment: "#c98500", // yellow
  Utilities: "#008300", // green
  Shopping: "#9085e9", // violet
  Health: "#e66767", // red
  Other: "#d55181", // magenta
  General: "#d55181",
};

export function categoryColor(category) {
  return CATEGORY_COLORS[category] || CATEGORY_COLORS.Other;
}

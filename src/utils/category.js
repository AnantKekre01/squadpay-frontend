export const CATEGORY_EMOJI = {
  Food: "🍕",
  Travel: "✈️",
  Entertainment: "🎬",
  Utilities: "💡",
  Shopping: "🛍️",
  Health: "💊",
  Other: "📦",
  General: "📦",
};

export function categoryEmoji(category) {
  return CATEGORY_EMOJI[category] || "✨";
}

export const CATEGORIES = ['Mains', 'Breakfast', 'Breads & doughs', 'Baking & desserts', 'Sides & sauces', 'Drinks'] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_STYLE: Record<Category, { hue: number; emoji: string }> = {
  Mains: { hue: 8, emoji: '🍲' },
  Breakfast: { hue: 42, emoji: '🍳' },
  'Breads & doughs': { hue: 28, emoji: '🥖' },
  'Baking & desserts': { hue: 335, emoji: '🍰' },
  'Sides & sauces': { hue: 130, emoji: '🫙' },
  Drinks: { hue: 190, emoji: '🍵' },
};

export const tilt = (id: string) => {
  const hash = [...id].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 997, 7);
  return ((hash % 7) - 3) * 0.45;
};

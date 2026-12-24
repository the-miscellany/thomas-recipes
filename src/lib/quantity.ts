const UNICODE_FRACTIONS: Record<string, number> = {
  '¼': 0.25, '½': 0.5, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875,
};

export const NUMBER = String.raw`(?:\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?(?:\s*[¼½¾⅓⅔⅛⅜⅝⅞])?|[¼½¾⅓⅔⅛⅜⅝⅞])`;
const LEADING_QUANTITY = new RegExp(String.raw`^(${NUMBER})(?:\s*(?:-|–|to)\s*(${NUMBER}))?(?=[^\d/.,]|$)`);

export function toNumber(text: string): number {
  const trimmed = text.trim();
  const unicode = trimmed.match(/^(\d*)\s*([¼½¾⅓⅔⅛⅜⅝⅞])$/);
  if (unicode) return (unicode[1] ? Number(unicode[1]) : 0) + UNICODE_FRACTIONS[unicode[2]];
  const mixed = trimmed.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const fraction = trimmed.match(/^(\d+)\/(\d+)$/);
  if (fraction) return Number(fraction[1]) / Number(fraction[2]);
  return Number(trimmed);
}

const FRACTIONS: [number, string][] = [
  [0, ''], [1 / 8, '⅛'], [1 / 4, '¼'], [1 / 3, '⅓'], [3 / 8, '⅜'], [1 / 2, '½'],
  [5 / 8, '⅝'], [2 / 3, '⅔'], [3 / 4, '¾'], [7 / 8, '⅞'], [1, ''],
];

export function formatNumber(value: number): string {
  let whole = Math.floor(value);
  const remainder = value - whole;
  const [nearest, glyph] = FRACTIONS.reduce((best, f) =>
    Math.abs(f[0] - remainder) < Math.abs(best[0] - remainder) ? f : best,
  );
  if (Math.abs(nearest - remainder) > 0.04) return String(Math.round(value * 10) / 10);
  if (nearest === 1) whole += 1;
  if (!glyph) return String(whole);
  return whole ? `${whole}${glyph}` : glyph;
}

export interface ParsedIngredient {
  quantity?: { text: string; min: number; max?: number };
  rest: string;
}

export function parseIngredient(line: string): ParsedIngredient {
  const match = line.match(LEADING_QUANTITY);
  if (!match) return { rest: line };
  return {
    quantity: {
      text: match[0],
      min: toNumber(match[1]),
      max: match[2] ? toNumber(match[2]) : undefined,
    },
    rest: line.slice(match[0].length),
  };
}

export function extractSteps(markdown: string): string[] {
  return markdown
    .split('\n')
    .map((line) => line.match(/^\s*\d+\.\s+(.*)$/)?.[1])
    .filter((step): step is string => Boolean(step))
    .map((step) => step.replace(/[*_`]/g, ''));
}

export function toIsoDuration(text?: string): string | undefined {
  if (!text) return undefined;
  const hours = text.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours)\b/i);
  const minutes = text.match(/(\d+)\s*(?:m|min|mins|minute|minutes)\b/i);
  if (!hours && !minutes) return undefined;
  const totalMinutes = Math.round((hours ? Number(hours[1]) * 60 : 0) + (minutes ? Number(minutes[1]) : 0));
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}`;
}

import { NUMBER, formatNumber, parseIngredient, toNumber } from './quantity';

export type System = 'metric' | 'imperial';

type Kind = 'weight' | 'volume' | 'length' | 'spoon';
interface Unit {
  kind: Kind;
  system?: System;
  /** Size in grams, millilitres or centimetres. */
  size: number;
}

const CUP = 236.6;
const TBSP = CUP / 16;
const TSP = TBSP / 3;
const OUNCE = 28.35;
const INCH = 2.54;

// Spoons have no system because both sides use them, so they're never converted.
const UNITS: [string, Unit][] = [
  ['kg|kilograms?|kilos?', { kind: 'weight', system: 'metric', size: 1000 }],
  ['g|grams?', { kind: 'weight', system: 'metric', size: 1 }],
  ['ml|millilitres?', { kind: 'volume', system: 'metric', size: 1 }],
  ['l|litres?', { kind: 'volume', system: 'metric', size: 1000 }],
  ['cm|centimetres?', { kind: 'length', system: 'metric', size: 1 }],
  ['fl\\.? oz|fluid ounces?', { kind: 'volume', system: 'imperial', size: CUP / 8 }],
  ['oz|ounces?', { kind: 'weight', system: 'imperial', size: OUNCE }],
  ['lbs?|pounds?', { kind: 'weight', system: 'imperial', size: OUNCE * 16 }],
  ['sticks?', { kind: 'weight', system: 'imperial', size: 113 }],
  ['cups?', { kind: 'volume', system: 'imperial', size: CUP }],
  ['inch(?:es)?', { kind: 'length', system: 'imperial', size: INCH }],
  ['tbsps?|tablespoons?', { kind: 'spoon', size: TBSP }],
  ['tsps?|teaspoons?', { kind: 'spoon', size: TSP }],
];

// Grams in a US cup, first match wins. Anything unlisted converts weight to ounces and keeps its cups.
const CUP_WEIGHTS: [RegExp, { grams: number; liquid?: boolean } | undefined][] = [
  [/\b(almond|coconut|rice|gram|chickpea) flour|butter ?beans|butternut|cream cheese|cream of tartar|creamed|ice cream|milk (chocolate|powder)|powdered milk|stock (powder|cubes?)|sugar ?snap|rice (noodles|paper)|water ?(cress|melon|chestnuts)/i, undefined],
  [/peanut butter|tahini/i, { grams: 250 }],
  [/\b(water|milk|stock|broth|cream|vinegar|juice|wine)\b/i, { grams: 237, liquid: true }],
  [/\boil\b/i, { grams: 218, liquid: true }],
  [/\b(honey|syrup|treacle|molasses)\b/i, { grams: 330, liquid: true }],
  [/\bbutter\b|margarine/i, { grams: 227 }],
  [/\bflour\b|buckwheat/i, { grams: 125 }],
  [/cornflour/i, { grams: 120 }],
  [/icing sugar|powdered sugar/i, { grams: 120 }],
  [/\bsugar\b/i, { grams: 200 }],
  [/\boats\b/i, { grams: 100 }],
  [/\brice\b/i, { grams: 185 }],
  [/tomato (purée|paste)/i, { grams: 260 }],
  [/\bcocoa\b/i, { grams: 85 }],
  [/\bdr(y|ied) yeast/i, { grams: 149 }],
  [/\bsalt\b/i, { grams: 288 }],
];

const UNIT = UNITS.map(([names]) => names).join('|');
const AMOUNT = String.raw`(${NUMBER})(?:\s*(?:-|–|to)\s*(${NUMBER}))?(?:\s|-)?(${UNIT})(?![\w°])`;
const PAIRED_AMOUNT = String.raw`${AMOUNT}(?:\s*\(${AMOUNT}\))?`;
const LEADING_AMOUNT = new RegExp(`^${PAIRED_AMOUNT}`);
const ANY_AMOUNT = new RegExp(String.raw`(^|[^\w/.,¼½¾⅓⅔⅛⅜⅝⅞])${PAIRED_AMOUNT}`, 'g');

const TEMPERATURE_PAIR = /(\d+)\s?°([CF])(\s*\/\s*|\s*\()(\d+)\s?°([CF])(\)?)/g;
const TEMPERATURE = /(\d+)(?:(\s?[-–]\s?)(\d+))?\s?°([CF])\b/g;

const findUnit = (name: string) => UNITS.find(([names]) => new RegExp(`^(?:${names})$`).test(name))![1];

const roundTo = (value: number, step: number) => Math.round(value / step) * step;

function cupWeight(after: string) {
  const ingredient = after.split(/[,;.()\d]|\band\b/)[0];
  return CUP_WEIGHTS.find(([pattern]) => pattern.test(ingredient))?.[1];
}

const range = (values: number[], round: (value: number) => number) =>
  [...new Set(values.map((value) => formatNumber(round(value))))].join('–');

const plural = (values: number[], unit: string) => (Math.max(...values) > 1 ? `${unit}s` : unit);

function grams(values: number[]) {
  if (Math.max(...values) >= 1000) return `${values.map((v) => roundTo(v / 1000, 0.05).toFixed(2).replace(/\.?0+$/, '')).join('–')}kg`;
  return `${range(values, (v) => (v < 20 ? Math.max(1, Math.round(v)) : roundTo(v, 5)))}g`;
}

function millilitres(values: number[]) {
  if (Math.max(...values) >= 1000) return `${values.map((v) => roundTo(v / 1000, 0.1).toFixed(1).replace('.0', '')).join('–')} litres`;
  return `${range(values, (v) => roundTo(v, v < 100 ? 5 : 10))}ml`;
}

function ounces(values: number[]) {
  const oz = values.map((v) => v / OUNCE);
  if (oz.length === 1 && Math.round(oz[0]) >= 16) {
    const total = Math.round(oz[0]);
    return `${Math.floor(total / 16)} lb${total % 16 ? ` ${total % 16} oz` : ''}`;
  }
  return `${range(oz, (v) => Math.max(0.25, roundTo(v, v < 4 ? 0.25 : 0.5)))} oz`;
}

const CUP_MARKS = [0, 1 / 4, 1 / 3, 1 / 2, 2 / 3, 3 / 4, 1];

function cups(ml: number[], liquid = true) {
  const values = ml.map((v) => v / CUP);
  const largest = Math.max(...values);
  if (liquid && largest >= 8.5) return `${range(values, (v) => roundTo(v / 4, 0.25))} quarts`;
  if (largest < 0.235) {
    const spoons = ml.map((v) => v / TBSP);
    if (Math.max(...spoons) >= 0.9) {
      return `${range(spoons, (v) => roundTo(v, 0.5))} tbsp`;
    }
    return `${range(ml, (v) => Math.max(0.125, roundTo(v / TSP, 0.25)))} tsp`;
  }
  const nearest = values.map((value) => {
    const whole = Math.floor(value);
    return whole + CUP_MARKS.reduce((best, mark) => (Math.abs(whole + mark - value) < Math.abs(whole + best - value) ? mark : best));
  });
  if (values.length === 1 && Math.abs(nearest[0] - values[0]) / values[0] > 0.06) {
    const whole = Math.floor(values[0]);
    const base = whole + CUP_MARKS.filter((mark) => whole + mark <= values[0]).at(-1)!;
    const extra = Math.round((values[0] - base) * 16);
    if (extra) return `${formatNumber(base)} ${plural([base], 'cup')} + ${extra} tbsp`;
  }
  return `${range(nearest, (v) => v)} ${plural(nearest, 'cup')}`;
}

function centimetres(values: number[]) {
  const rounded = values.map((v) => (v >= 1 && v < 2 ? Math.round(v) : roundTo(v, v < 10 ? 0.5 : 1)));
  return `${rounded.join('–')}cm`;
}

function inches(values: number[], after: string) {
  const rounded = values.map((v) => roundTo(v / INCH, v < 12 ? 0.25 : 0.5));
  const describesNoun = /^\s+(?!(?:long|wide|thick|deep|high|tall|across|apart|of|or|and)\b)[a-z]/i.test(after);
  const text = range(rounded, (v) => v);
  return describesNoun ? `${text}-inch` : `${text} ${Math.max(...rounded) > 1 ? 'inches' : 'inch'}`;
}

function convertAmount(values: number[], unit: Unit, after: string): string | undefined {
  const sizes = values.map((value) => value * unit.size);
  const weight = cupWeight(after);
  const toMetric = unit.system === 'imperial';

  if (unit.kind === 'length') return toMetric ? centimetres(sizes) : inches(sizes, after);
  if (unit.kind === 'weight') {
    if (toMetric) return grams(sizes);
    return weight ? cups(sizes.map((g) => (g / weight.grams) * CUP), weight.liquid ?? false) : ounces(sizes);
  }
  if (!toMetric) {
    // A size in brackets is a tin or carton, which is sold in fluid ounces.
    return after.startsWith(')') ? `${range(sizes, (v) => roundTo(v / (CUP / 8), 0.5))} fl oz` : cups(sizes);
  }
  if (unit.size !== CUP || weight?.liquid) return millilitres(sizes);
  return weight && grams(sizes.map((ml) => (ml / CUP) * weight.grams));
}

interface Amount {
  text: string;
  values: number[];
  unit: Unit;
}

function readAmount(text: string, min?: string, max?: string, unitText?: string): Amount | undefined {
  if (!min || !unitText) return undefined;
  return { text, values: [min, max].filter((n) => n !== undefined).map(toNumber), unit: findUnit(unitText) };
}

function scaled(amount: Amount, factor: number) {
  if (factor === 1) return amount.text;
  const number = amount.values.map((value) => formatNumber(value * factor)).join('–');
  const unit = amount.text.match(/[\s-]?[a-z. ]+$/i)![0];
  return number + unit.replace(/cups?$/, plural(amount.values.map((value) => value * factor), 'cup'));
}

function renderAmount(match: (string | undefined)[], after: string, system: System, factor = 1): string {
  const [whole, min, max, unitText, pairMin, pairMax, pairUnitText] = match;
  const pairStart = pairMin ? whole!.lastIndexOf('(') : whole!.length;
  const first = readAmount(whole!.slice(0, pairStart).trim(), min, max, unitText)!;
  const second = readAmount(whole!.slice(pairStart + 1, -1), pairMin, pairMax, pairUnitText);

  if (second && first.unit.system !== second.unit.system) {
    const own = [first, second].find((amount) => amount.unit.system === system);
    // A spoon measure with its weight is useful as written to metric cooks.
    if (system === 'metric' && first.unit.kind === 'spoon') return `${scaled(first, factor)} (${scaled(second, factor)})`;
    return scaled(own ?? first, factor);
  }

  const convert = (amount: Amount, following: string) => {
    if (!amount.unit.system || amount.unit.system === system) return scaled(amount, factor);
    return convertAmount(amount.values.map((v) => v * factor), amount.unit, following) ?? scaled(amount, factor);
  };
  return second ? `${convert(first, after)} (${convert(second, ')')})` : convert(first, after);
}

const toCelsius = (f: number) => {
  const c = ((f - 32) * 5) / 9;
  return c < 60 ? Math.round(c) : roundTo(c, 5);
};

const toFahrenheit = (c: number) => {
  const f = (c * 9) / 5 + 32;
  return c < 60 ? Math.round(f) : roundTo(f, c < 120 ? 5 : 25);
};

function convertTemperatures(text: string, system: System) {
  const wanted = system === 'metric' ? 'C' : 'F';
  const convert = system === 'metric' ? toCelsius : toFahrenheit;
  const converted = text
    .replace(TEMPERATURE_PAIR, (match, a, scaleA, separator, b, scaleB, close) => {
      if (scaleA === scaleB || separator.includes('(') !== Boolean(close)) return match;
      return `${scaleA === wanted ? a : b}°${wanted}`;
    })
    .replace(TEMPERATURE, (match, from, dash, to, scale) => {
      if (scale === wanted) return match;
      return `${convert(Number(from))}${to ? `${dash}${convert(Number(to))}` : ''}°${wanted}`;
    });
  return system === 'imperial' ? converted.replace(/(°F(?: fan)?)\s*\/\s*gas(?: mark)? \d+/g, '$1') : converted;
}

/** Converts every measurement and temperature in a piece of text. */
export function convertText(text: string, system: System): string {
  return convertTemperatures(text, system).replace(ANY_AMOUNT, (...args) => {
    const [whole, before, ...groups] = args.slice(0, 8);
    const [offset, source] = args.slice(8);
    const after = source.slice(offset + whole.length);
    return before + renderAmount([whole.slice(before.length), ...groups], after, system);
  });
}

/** Scales an ingredient's leading quantity and converts the line. */
export function convertIngredient(line: string, system: System, factor = 1): string {
  const amount = line.match(LEADING_AMOUNT);
  if (amount) {
    const after = line.slice(amount[0].length);
    return renderAmount([...amount], after, system, factor) + convertText(after, system);
  }
  const { quantity, rest } = parseIngredient(line);
  if (!quantity) return convertText(line, system);
  const number =
    factor === 1
      ? quantity.text
      : [quantity.min, quantity.max].filter((n) => n !== undefined).map((n) => formatNumber(n * factor)).join('–');
  return number + convertText(rest, system);
}

const STORAGE_KEY = 'units';

const US_TIME_ZONES =
  /^(US\/.+|America\/(New_York|Detroit|Chicago|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak|Menominee|Louisville|Indianapolis|Fort_Wayne|Shiprock|(Kentucky|Indiana|North_Dakota)\/.+)|Pacific\/Honolulu)$/;

/** The visitor's saved choice, or a guess from their device's time zone. */
export function preferredSystem(): System {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'metric' || saved === 'imperial') return saved;
  } catch {}
  return US_TIME_ZONES.test(Intl.DateTimeFormat().resolvedOptions().timeZone) ? 'imperial' : 'metric';
}

export function saveSystem(system: System) {
  try {
    localStorage.setItem(STORAGE_KEY, system);
  } catch {}
}

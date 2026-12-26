import { PRICING } from './pricing';

export type FlowerType = 'tulip' | 'rose' | 'daisy' | 'sunflower' | 'lavender' | 'custom';
export type ArrangementId = keyof typeof PRICING.arrangement;
export type WrapId = keyof typeof PRICING.wrapping;
export type ExtraId = keyof typeof PRICING.extras;
export interface Stem { type: FlowerType; color: string }
export interface Bouquet {
  arrangement: ArrangementId;
  stems: Stem[];
  wrap: WrapId;
  wrapColor: string;
  bow: boolean;
  accents: boolean;
  extras: ExtraId[];
  recipient: string;
  message: string;
  instructions: string;
  palette: string;
  customFlower: string;
}

export const COLORS = [
  { name: 'Lavender', hex: '#b48be0' },
  { name: 'Dark Purple', hex: '#6a359c' },
  { name: 'Pastel Pink', hex: '#f5a9c9' },
  { name: 'Baby Blue', hex: '#9cc8f2' },
  { name: 'White', hex: '#f8f0e8' },
  { name: 'Yellow', hex: '#f7cf46' },
  { name: 'Red', hex: '#d23a55' },
  { name: 'Peach', hex: '#f7ad85' },
  { name: 'Mint Green', hex: '#97d9bd' },
];
export const colorName = (hex: string) => COLORS.find((c) => c.hex === hex)?.name ?? `Custom ${hex.toUpperCase()}`;

export const FLOWERS: { id: FlowerType; name: string; color: string; note: string }[] = [
  { id: 'tulip', name: 'Tulip', color: '#b48be0', note: 'Five looped petals cupped around each other, like a tiny closed secret.' },
  { id: 'rose', name: 'Rose', color: '#f5a9c9', note: 'Petals wound in a spiral, one fuzzy loop at a time.' },
  { id: 'daisy', name: 'Daisy', color: '#f8f0e8', note: 'Open round petals with a sunny pom-pom heart.' },
  { id: 'sunflower', name: 'Sunflower', color: '#f7cf46', note: 'A double ring of pointed petals around a chunky brown centre.' },
  { id: 'lavender', name: 'Lavender', color: '#9d6fd6', note: 'Little twisted buds climbing a slender stem.' },
  { id: 'custom', name: 'Custom Flower', color: '#97d9bd', note: 'Your own idea. Describe it and we will talk it through with you.' },
];
export const flowerName = (t: FlowerType) => FLOWERS.find((f) => f.id === t)!.name;

export const ARRANGEMENTS: { id: ArrangementId; name: string; qty: number; min: number; max: number; hint: string }[] = [
  { id: 'single', name: 'Single Flower', qty: 1, min: 1, max: 1, hint: 'One bloom in a slim sleeve' },
  { id: 'duo', name: 'Two-Flower Arrangement', qty: 2, min: 2, max: 2, hint: 'A pair, leaning together' },
  { id: 'mini', name: 'Mini Bouquet', qty: 3, min: 2, max: 5, hint: 'Small and close-gathered' },
  { id: 'round', name: 'Round Bouquet', qty: 7, min: 5, max: 30, hint: 'A full dome of blooms' },
  { id: 'wrapped', name: 'Wrapped Bouquet', qty: 5, min: 2, max: 30, hint: 'Tall fan with generous paper' },
  { id: 'classic', name: 'Classic Bouquet', qty: 5, min: 2, max: 30, hint: 'Staggered, florist style' },
  { id: 'custom', name: 'Custom Arrangement', qty: 5, min: 1, max: 30, hint: 'Loose and free-form' },
];
export const arrangementOf = (id: ArrangementId) => ARRANGEMENTS.find((a) => a.id === id)!;

export const WRAPS: { id: WrapId; name: string }[] = [
  { id: 'classic', name: 'Classic wrapping' },
  { id: 'premium', name: 'Premium wrapping' },
  { id: 'transparent', name: 'Transparent wrapping' },
  { id: 'pastel', name: 'Pastel wrapping' },
];
export const WRAP_COLORS = ['#c5a6e8', '#8b5bbd', '#f7c6da', '#fbf6ff', '#bcd9f5', '#cfeede'];

export const EXTRAS: { id: ExtraId; name: string }[] = [
  { id: 'keychain', name: 'Fuzzy Flower Keychain' },
  { id: 'minis', name: 'Additional Mini Flowers' },
  { id: 'card', name: 'Personalized Message Card' },
  { id: 'gift', name: 'Gift Wrapping (gift box)' },
  { id: 'butterfly', name: 'Fuzzy Butterfly Accessory' },
];

const stems = (list: [FlowerType, string][]): Stem[] => list.map(([type, color]) => ({ type, color }));
export const makeBouquet = (p: Partial<Bouquet> = {}): Bouquet => ({
  arrangement: 'mini',
  stems: stems([['tulip', '#b48be0'], ['rose', '#f5a9c9'], ['daisy', '#f8f0e8']]),
  wrap: 'classic', wrapColor: '#c5a6e8', bow: true, accents: false, extras: [],
  recipient: '', message: '', instructions: '', palette: '', customFlower: '',
  ...p,
});

/** Itemised estimate. The total is always the sum of these lines. */
export function priceLines(b: Bouquet): { label: string; amount: number }[] {
  const count = new Map<FlowerType, number>();
  b.stems.forEach((s) => count.set(s.type, (count.get(s.type) ?? 0) + 1));
  return [
    { label: `${arrangementOf(b.arrangement).name} base`, amount: PRICING.arrangement[b.arrangement] },
    ...[...count].map(([t, n]) => ({ label: `${n} × ${flowerName(t)}`, amount: PRICING.stem[t] * n })),
    { label: WRAPS.find((w) => w.id === b.wrap)!.name, amount: PRICING.wrapping[b.wrap] },
    ...(b.bow ? [{ label: 'Ribbon bow', amount: PRICING.bow }] : []),
    ...(b.accents ? [{ label: 'Decorative accents', amount: PRICING.accents }] : []),
    ...b.extras.map((e) => ({ label: EXTRAS.find((x) => x.id === e)!.name, amount: PRICING.extras[e] })),
  ];
}
export const bouquetPrice = (b: Bouquet) => priceLines(b).reduce((s, l) => s + l.amount, 0);

/* ---------- Product collection (SAMPLE entries: replace with your real items) ---------- */
export const CATEGORIES = [
  'Single Flower Bouquets', 'Mini Bouquets', 'Round Bouquets', 'Wrapped Bouquets',
  'Customized Bouquets', 'Fuzzy Flower Keychains', 'Other Handmade Accessories',
] as const;
export type Category = (typeof CATEGORIES)[number];
export interface Product {
  id: string; name: string; category: Category; description: string;
  /** Set a number to show "Starting at". Leave null to show "Price on request". */
  startingPrice: number | null;
  colors: string[]; customizable: boolean;
  /** Put a photo path/URL here to replace the 3D sample render. */
  photo?: string;
  render: 'bouquet' | 'keychain' | 'hairclip';
  preset: Bouquet;
}
const P = (id: string, name: string, category: Category, description: string, colors: string[], preset: Partial<Bouquet>, render: Product['render'] = 'bouquet'): Product =>
  ({ id, name, category, description, colors, preset: makeBouquet(preset), render, startingPrice: null, customizable: true });

export const PRODUCTS: Product[] = [
  P('solo-tulip', 'Lilac Whisper', 'Single Flower Bouquets', 'One lavender tulip in a slim paper sleeve with a ribbon.', ['#b48be0', '#f5a9c9', '#f8f0e8'],
    { arrangement: 'single', stems: stems([['tulip', '#b48be0']]) }),
  P('solo-sun', 'Little Sunshine', 'Single Flower Bouquets', 'A single sunflower for someone who brightens your day.', ['#f7cf46', '#f7ad85'],
    { arrangement: 'single', stems: stems([['sunflower', '#f7cf46']]), wrap: 'pastel', wrapColor: '#fbf6ff' }),
  P('mini-blush', 'Blush Trio', 'Mini Bouquets', 'Rose, daisy and tulip gathered into a pocket-sized hello.', ['#f5a9c9', '#f8f0e8', '#b48be0'],
    { stems: stems([['rose', '#f5a9c9'], ['daisy', '#f8f0e8'], ['tulip', '#f5a9c9']]), wrapColor: '#f7c6da' }),
  P('round-dream', 'Lavender Daydream', 'Round Bouquets', 'A rounded dome of purple roses, daisies and lavender sprigs.', ['#b48be0', '#6a359c', '#f8f0e8'],
    { arrangement: 'round', stems: stems([['rose', '#b48be0'], ['daisy', '#f8f0e8'], ['tulip', '#6a359c'], ['lavender', '#9d6fd6'], ['daisy', '#f8f0e8'], ['tulip', '#b48be0'], ['rose', '#6a359c']]), wrap: 'premium' }),
  P('wrap-garden', 'Garden Letter', 'Wrapped Bouquets', 'A tall fan of mixed blooms in layered paper.', ['#f7cf46', '#9cc8f2', '#f5a9c9'],
    { arrangement: 'wrapped', stems: stems([['sunflower', '#f7cf46'], ['tulip', '#9cc8f2'], ['daisy', '#f8f0e8'], ['rose', '#f5a9c9'], ['lavender', '#9d6fd6']]), wrap: 'premium', wrapColor: '#bcd9f5' }),
  P('custom-own', 'Your Own Masterpiece', 'Customized Bouquets', 'Start from a loose mix and change every stem, colour and wrap.', ['#97d9bd', '#f7ad85', '#d23a55'],
    { arrangement: 'custom', stems: stems([['rose', '#d23a55'], ['custom', '#97d9bd'], ['tulip', '#f7ad85'], ['daisy', '#f8f0e8'], ['lavender', '#9d6fd6']]), wrap: 'transparent', wrapColor: '#fbf6ff', accents: true }),
  P('key-daisy', 'Daisy Charm', 'Fuzzy Flower Keychains', 'A pocket daisy on a ring, for bags and keys.', ['#f8f0e8', '#f5a9c9', '#b48be0'],
    { arrangement: 'single', stems: stems([['daisy', '#f8f0e8']]) }, 'keychain'),
  P('key-tulip', 'Tulip Charm', 'Fuzzy Flower Keychains', 'A tiny tulip that swings along wherever you go.', ['#b48be0', '#9cc8f2', '#f5a9c9'],
    { arrangement: 'single', stems: stems([['tulip', '#f5a9c9']]) }, 'keychain'),
  P('clip-bloom', 'Bloom Hair Clip', 'Other Handmade Accessories', 'A fuzzy blossom mounted on a simple clip.', ['#b48be0', '#f5a9c9', '#97d9bd'],
    { arrangement: 'single', stems: stems([['daisy', '#b48be0']]) }, 'hairclip'),
];

/** A product in one of its colour options (the flowers take the chosen colour). */
export const inColor = (p: Product, color?: string): Bouquet =>
  color ? { ...p.preset, stems: p.preset.stems.map((s) => ({ ...s, color })) } : p.preset;

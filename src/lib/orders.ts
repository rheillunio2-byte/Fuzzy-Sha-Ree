import { colorName, flowerName, arrangementOf, WRAPS, EXTRAS, PRODUCTS, bouquetPrice, type Bouquet, type Stem } from '../config/catalog';
import { money, SAMPLE_PRICES } from '../config/pricing';
import { BUSINESS } from '../config/business';

export interface CartItem { id: string; name: string; qty: number; productId?: string; bouquet?: Bouquet; color?: string }
export interface Customer { name: string; phone: string; facebook: string; method: 'delivery' | 'pickup'; address: string; date: string; notes: string }

export const customItem = (b: Bouquet, id: string, qty = 1): CartItem =>
  ({ id, qty, bouquet: b, name: `Custom ${arrangementOf(b.arrangement).name}` });

export function stemSummary(stems: Stem[]) {
  const m = new Map<string, number>();
  stems.forEach((s) => { const k = `${colorName(s.color)} ${flowerName(s.type)}`; m.set(k, (m.get(k) ?? 0) + 1); });
  return [...m].map(([k, n]) => `${n} × ${k}`).join(', ');
}

export function bouquetLines(b: Bouquet): [string, string][] {
  const extras = [b.bow && 'Ribbon bow', b.accents && 'Decorative accents', ...b.extras.map((e) => EXTRAS.find((x) => x.id === e)!.name)].filter(Boolean).join(', ');
  const rows: [string, string][] = [
    ['Arrangement', arrangementOf(b.arrangement).name],
    ['Flower quantity', String(b.stems.length)],
    ['Flowers and colours', stemSummary(b.stems)],
    ['Wrapping', `${WRAPS.find((w) => w.id === b.wrap)!.name}, ${WRAP_NAME[b.wrapColor] ?? b.wrapColor}`],
    ['Accessories', extras || 'None'],
  ];
  if (b.customFlower && b.stems.some((s) => s.type === 'custom')) rows.push(['Custom flower idea', b.customFlower]);
  if (b.recipient) rows.push(['Recipient', b.recipient]);
  if (b.message) rows.push(['Dedication', b.message]);
  if (b.palette) rows.push(['Colour combination', b.palette]);
  if (b.instructions) rows.push(['Instructions', b.instructions]);
  return rows;
}
export const WRAP_NAME: Record<string, string> = { '#c5a6e8': 'Lilac', '#8b5bbd': 'Plum', '#f7c6da': 'Blush', '#fbf6ff': 'White', '#bcd9f5': 'Sky', '#cfeede': 'Mint' };

/** Prices are never stored in the cart: they are worked out from the current configuration. */
export const unitPrice = (i: CartItem): number | null =>
  i.bouquet ? bouquetPrice(i.bouquet) : PRODUCTS.find((p) => p.id === i.productId)?.startingPrice ?? null;

export function totals(cart: CartItem[]) {
  return {
    total: cart.reduce((s, i) => s + (unitPrice(i) ?? 0) * i.qty, 0),
    unpriced: cart.some((i) => unitPrice(i) == null),
  };
}

export function orderText(ref: string, cart: CartItem[], c: Customer) {
  const { total, unpriced } = totals(cart);
  const items = cart.map((i, n) => {
    const price = unitPrice(i);
    const rows: [string, string][] = i.bouquet ? bouquetLines(i.bouquet) : i.color ? [['Colour', colorName(i.color)]] : [];
    const detail = rows.map(([k, v]) => `   - ${k}: ${v}`).join('\n');
    return `${n + 1}. ${i.name} × ${i.qty} (${price == null ? 'price on request' : money(price * i.qty)})${detail ? '\n' + detail : ''}`;
  }).join('\n');
  return [
    `Hello ${BUSINESS.name}! I would like to order.`,
    `Reference: ${ref}`, '', items, '',
    `Estimated total: ${money(total)}${unpriced ? ' + items priced on request' : ''}${SAMPLE_PRICES ? ' (sample pricing, please confirm)' : ''}`, '',
    `Name: ${c.name}`, `Contact number: ${c.phone}`,
    c.facebook ? `Facebook: ${c.facebook}` : null,
    c.method === 'delivery' ? `Deliver to: ${c.address}` : 'Pickup',
    `Preferred date: ${c.date}`,
    c.notes ? `Notes: ${c.notes}` : null,
  ].filter((x) => x !== null).join('\n');
}


/** Saves to Supabase when configured (see supabase/schema.sql). Never reports success otherwise. */
export async function saveOrder(ref: string, cart: CartItem[], customer: Customer): Promise<'saved' | 'not-configured' | 'failed'> {
  const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (!URL_ || !KEY) return 'not-configured';
  try {
    const res = await fetch(`${URL_}/rest/v1/orders`, {
      method: 'POST',
      signal: AbortSignal.timeout(10000),
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ reference: ref, customer, items: cart, estimated_total: totals(cart).total }),
    });
    return res.ok ? 'saved' : 'failed';
  } catch { return 'failed'; }
}

/** Validation for customer input and for anything read back from browser storage. */
import { ARRANGEMENTS, EXTRAS, FLOWERS, WRAPS, type Bouquet } from '../config/catalog';
import type { CartItem, Customer } from './orders';

const hex = (v: unknown) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const has = (list: readonly { id: string }[], id: unknown) => list.some((x) => x.id === id);

export function isBouquet(v: unknown): v is Bouquet {
  const b = v as Bouquet;
  if (!b || typeof b !== 'object') return false;
  const text = ['recipient', 'message', 'instructions', 'palette', 'customFlower'] as const;
  return has(ARRANGEMENTS, b.arrangement) && has(WRAPS, b.wrap) && hex(b.wrapColor)
    && Array.isArray(b.stems) && b.stems.length >= 1 && b.stems.length <= 30
    && b.stems.every((s) => !!s && has(FLOWERS, s.type) && hex(s.color))
    && Array.isArray(b.extras) && b.extras.every((e) => has(EXTRAS, e))
    && typeof b.bow === 'boolean' && typeof b.accents === 'boolean'
    && text.every((k) => typeof b[k] === 'string');
}

export function isCart(v: unknown): v is CartItem[] {
  return Array.isArray(v) && v.every((i) => !!i && typeof i.id === 'string' && typeof i.name === 'string'
    && Number.isInteger(i.qty) && i.qty >= 1 && i.qty <= 99
    && (i.color === undefined || hex(i.color))
    && (i.bouquet ? isBouquet(i.bouquet) : typeof i.productId === 'string'));
}

export const today = (now = new Date()) =>
  new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export type CustomerErrors = Partial<Record<keyof Customer, string>>;
export function validateCustomer(c: Customer, now = new Date()): CustomerErrors {
  const e: CustomerErrors = {};
  if (c.name.trim().length < 2) e.name = 'Enter your full name.';
  if (!/^(\+?63|0)9\d{9}$/.test(c.phone.replace(/[\s()-]/g, ''))) e.phone = 'Enter a mobile number such as 09XX XXX XXXX.';
  if (c.facebook.trim() && !/^(https?:\/\/)?([\w-]+\.)?(facebook\.com|fb\.com|fb\.me)\/\S+$/i.test(c.facebook.trim())) e.facebook = 'Paste a Facebook profile link, or leave this empty.';
  if (c.method === 'delivery' && c.address.trim().length < 8) e.address = 'Enter the full delivery address.';
  if (!c.date) e.date = 'Choose your preferred date.';
  else if (c.date < today(now)) e.date = 'Choose today or a later date.';
  return e;
}

export const emptyCustomer: Customer = { name: '', phone: '', facebook: '', method: 'delivery', address: '', date: '', notes: '' };

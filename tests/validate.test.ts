import { describe, expect, it } from 'vitest';
import { makeBouquet } from '../src/config/catalog';
import { emptyCustomer, isBouquet, isCart, today, validateCustomer } from '../src/lib/validate';

const now = new Date(2030, 0, 10, 12);
const good = { ...emptyCustomer, name: 'Test Customer', phone: '0917 123 4567', address: '123 Sample Street', date: '2030-01-11' };

describe('customer details', () => {
  it('accepts complete details', () => expect(validateCustomer(good, now)).toEqual({}));
  it('reports every missing field', () => expect(Object.keys(validateCustomer(emptyCustomer, now))).toEqual(['name', 'phone', 'address', 'date']));
  it('accepts +63 numbers', () => expect(validateCustomer({ ...good, phone: '+63 917 123 4567' }, now)).toEqual({}));
  it('rejects past dates and look-alike Facebook links', () => {
    const e = validateCustomer({ ...good, date: '2030-01-09', facebook: 'https://notfacebook.com/me' }, now);
    expect(e.date).toBeDefined();
    expect(e.facebook).toBeDefined();
  });
  it('needs no address for pickup', () => expect(validateCustomer({ ...good, method: 'pickup', address: '' }, now)).toEqual({}));
  it('uses the local calendar date', () => expect(today(now)).toBe('2030-01-10'));
});

describe('saved browser data', () => {
  it('accepts a normal bouquet', () => expect(isBouquet(makeBouquet())).toBe(true));
  it('rejects data that would crash the page', () => {
    expect(isBouquet({ ...makeBouquet(), stems: [{ type: 'orchid', color: '#ffffff' }] })).toBe(false);
    expect(isBouquet({ ...makeBouquet(), wrap: 'gold' })).toBe(false);
    expect(isBouquet({ ...makeBouquet(), extras: ['nothing'] })).toBe(false);
    expect(isBouquet(null)).toBe(false);
  });
  it('rejects impossible cart quantities', () => {
    expect(isCart([{ id: 'a', name: 'x', qty: 1, productId: 'solo-tulip' }])).toBe(true);
    expect(isCart([{ id: 'a', name: 'x', qty: -3, productId: 'solo-tulip' }])).toBe(false);
  });
});

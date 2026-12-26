import { afterEach, describe, expect, it, vi } from 'vitest';
import { bouquetPrice, makeBouquet } from '../src/config/catalog';
import { lru } from '../src/lib/lru';
import { customItem, orderText, saveOrder, totals, unitPrice } from '../src/lib/orders';
import { emptyCustomer } from '../src/lib/validate';

const b = makeBouquet();
const customer = { ...emptyCustomer, name: 'Test Customer', phone: '09171234567', method: 'pickup' as const, date: '2030-01-11' };

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe('cart', () => {
  it('prices custom bouquets from the current configuration, ignoring stored numbers', () => {
    const stale = { ...customItem(b, 'a', 2), unitPrice: 1 };
    expect(unitPrice(stale)).toBe(bouquetPrice(b));
    expect(totals([stale]).total).toBe(bouquetPrice(b) * 2);
  });
  it('flags products priced on request', () => {
    expect(totals([{ id: 'p', name: 'Lilac Whisper', qty: 1, productId: 'solo-tulip' }])).toEqual({ total: 0, unpriced: true });
  });
  it('puts the chosen colour in the order message', () => {
    const text = orderText('FSR-TEST', [{ id: 'p', name: 'Lilac Whisper', qty: 1, productId: 'solo-tulip', color: '#f5a9c9' }], customer);
    expect(text).toContain('Colour: Pastel Pink');
    expect(text).toContain('Pickup');
    expect(text).not.toContain('Facebook:');
  });
});

describe('saving an order', () => {
  it('never claims success without a configured database', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    expect(await saveOrder('r', [], customer)).toBe('not-configured');
  });
  it.each([[true, 'saved'], [false, 'failed']])('reports the server answer (ok=%s)', async (ok, result) => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.test');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'key');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok }));
    expect(await saveOrder('r', [], customer)).toBe(result);
  });
  it('reports a network error as failed', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.test');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'key');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    expect(await saveOrder('r', [], customer)).toBe('failed');
  });
});

describe('cache', () => {
  it('disposes the least recently used entry', () => {
    const gone: number[] = [];
    const c = lru<number>(2, (v) => gone.push(v));
    c.set('a', 1); c.set('b', 2); c.get('a'); c.set('c', 3);
    expect(gone).toEqual([2]);
    expect(c.size).toBe(2);
  });
});
